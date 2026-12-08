import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { GUEST_PROFILE_ID } from "@/context/AuthContext";
import {
  addMockMessage,
  getMockConversationWithParties,
  getMockMessages,
  isMockConversationId,
  registerMockConversation,
  subscribeMockMessages
} from "@/lib/mockConversations";
import { getOpenRequest, mockClientName } from "@/lib/mockApplications";
import { mockProviders } from "@/lib/mockProviders";
import type { Conversation, Message, ServiceRequest } from "@/types/database";

// Respuesta automática del cliente al arrancar el chat (ver
// useCreateConversation acá abajo) — sin un cliente real que conteste
// cuando el invitado se postula a un pedido, el chat arrancaba vacío pese
// a haber mandado un mensaje al postularse.
function buildAutoReply(request: ServiceRequest | undefined): string {
  if (!request) return "Perfecto, gracias por postularte.";
  if (request.mode === "ahora") return "Genial, te necesito lo antes posible. ¿Cuánto tardás en llegar?";
  if (request.scheduled_for) {
    const when = new Date(request.scheduled_for).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" });
    return `Perfecto, te espero el ${when}, ¡gracias!`;
  }
  return "Perfecto, coordinamos el horario por acá. ¡Gracias!";
}

// Busca (o crea) la conversación de un pedido. Un service_request tiene
// como mucho una conversación — se crea al aceptar la solicitud.
export function useConversationForRequest(serviceRequestId: string | undefined) {
  return useQuery({
    queryKey: ["conversation", serviceRequestId],
    enabled: !!serviceRequestId,
    queryFn: async (): Promise<Conversation | null> => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("service_request_id", serviceRequestId)
        .maybeSingle();
      if (error) throw error;
      return data as Conversation | null;
    }
  });
}

// Idempotente a propósito: tanto el cliente (al armar el pedido) como el
// prestador (al aceptar) llaman a esto para el mismo service_request — sin
// este chequeo previo terminan en dos conversaciones distintas para el
// mismo pedido, cada uno viendo solo la mitad del chat.
export function useCreateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { serviceRequestId: string; clientId: string; providerId: string; openingMessage?: string }) => {
      // No alcanza con mirar solo clientId === invitado: un prestador
      // invitado también se postula a pedidos seedeados cuyo client_id es
      // un mock ("mock-client-2", etc.), no el propio invitado — sin este
      // chequeo, esa conversación terminaba intentando crearse en Supabase
      // con un service_request_id que no es un uuid real.
      const isMock =
        input.clientId === GUEST_PROFILE_ID ||
        input.providerId === GUEST_PROFILE_ID ||
        input.serviceRequestId.startsWith("mock-");
      if (isMock) {
        const conversation: Conversation = {
          id: `mock-conversation-${input.serviceRequestId}`,
          service_request_id: input.serviceRequestId,
          client_id: input.clientId,
          provider_id: input.providerId,
          archived: false,
          created_at: new Date().toISOString()
        };
        const provider = mockProviders.find((p) => p.profile_id === input.providerId);
        const openRequest = getOpenRequest(input.serviceRequestId);
        registerMockConversation({
          conversation,
          serviceRequest: openRequest ?? {
            id: input.serviceRequestId,
            client_id: input.clientId,
            provider_id: input.providerId,
            specialty: provider?.specialties[0] ?? "",
            reason_chips: [],
            description: null,
            photo_url: null,
            location_label: null,
            mode: "ahora",
            status: "aceptada",
            scheduled_for: null,
            attempt_count: 0,
            max_attempts: 3,
            requested_at: conversation.created_at,
            responded_at: conversation.created_at,
            completed_at: null,
            closed_at: null,
            created_at: conversation.created_at
          },
          parties: {
            // "Vos" solo le cabe a la parte que es el propio invitado — con
            // el prestador invitado postulándose a pedidos seedeados, el
            // cliente es un mock ("mock-client-2") y no al revés.
            client: {
              id: input.clientId,
              full_name: input.clientId === GUEST_PROFILE_ID ? "Vos" : mockClientName(input.clientId),
              avatar_url: null
            },
            provider: {
              id: input.providerId,
              full_name:
                provider?.profile.full_name ?? (input.providerId === GUEST_PROFILE_ID ? "Vos" : "Profesional"),
              avatar_url: provider?.profile.avatar_url ?? null
            }
          },
          // Simula la primera interacción cuando quien se postuló es el
          // propio invitado (ver RequestDetail.tsx): su mensaje al
          // postularse arranca el chat, y el cliente responde algo acorde
          // al pedido (urgente/agendado) — sin esto, sin cliente real del
          // otro lado, el chat arrancaba vacío pese a haber escrito algo.
          initialMessages:
            input.providerId === GUEST_PROFILE_ID
              ? [
                  ...(input.openingMessage
                    ? [
                        {
                          id: `mock-message-${input.serviceRequestId}-apply`,
                          conversation_id: conversation.id,
                          sender_id: input.providerId,
                          body: input.openingMessage,
                          created_at: conversation.created_at
                        }
                      ]
                    : []),
                  {
                    id: `mock-message-${input.serviceRequestId}-auto-reply`,
                    conversation_id: conversation.id,
                    sender_id: input.clientId,
                    body: buildAutoReply(openRequest),
                    created_at: new Date(Date.parse(conversation.created_at) + 60 * 1000).toISOString()
                  }
                ]
              : []
        });
        return conversation;
      }

      const { data: existing, error: existingError } = await supabase
        .from("conversations")
        .select("*")
        .eq("service_request_id", input.serviceRequestId)
        .maybeSingle();
      if (existingError) throw existingError;
      if (existing) return existing as Conversation;

      const { data, error } = await supabase
        .from("conversations")
        .insert({
          service_request_id: input.serviceRequestId,
          client_id: input.clientId,
          provider_id: input.providerId
        })
        .select()
        .single();
      if (error) throw error;
      return data as Conversation;
    },
    onSuccess: (_data, vars) =>
      queryClient.invalidateQueries({ queryKey: ["conversation", vars.serviceRequestId] })
  });
}

export interface ConversationWithParties extends Conversation {
  client: { id: string; full_name: string; avatar_url: string | null };
  provider: { id: string; full_name: string; avatar_url: string | null };
}

// Trae la conversación con nombre/avatar de ambas partes, para el header
// del chat (mapa de UX 5.1) — "Martín Pérez" en vez de "Conversación".
export function useConversationDetails(conversationId: string | undefined) {
  return useQuery({
    queryKey: ["conversation-details", conversationId],
    enabled: !!conversationId,
    queryFn: async (): Promise<ConversationWithParties> => {
      if (isMockConversationId(conversationId)) {
        return getMockConversationWithParties(conversationId!) as ConversationWithParties;
      }

      const { data, error } = await supabase
        .from("conversations")
        .select(
          "*, client:profiles!conversations_client_id_fkey(id, full_name, avatar_url), provider:profiles!conversations_provider_id_fkey(id, full_name, avatar_url)"
        )
        .eq("id", conversationId)
        .single();
      if (error) throw error;
      return data as unknown as ConversationWithParties;
    }
  });
}

// Mensajes con Realtime: carga el historial y se suscribe a inserts
// nuevos sobre la misma conversación (chat, mapa de UX 5.1).
export function useMessages(conversationId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId) return;

    if (isMockConversationId(conversationId)) {
      setMessages(getMockMessages(conversationId));
      setLoading(false);
      return subscribeMockMessages(conversationId, () => setMessages(getMockMessages(conversationId)));
    }

    let active = true;
    setLoading(true);

    supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (active) {
          setMessages((data ?? []) as Message[]);
          setLoading(false);
        }
      });

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          setMessages((current) => [...current, payload.new as Message]);
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  return { messages, loading };
}

export function useSendMessage() {
  return useMutation({
    mutationFn: async (input: { conversationId: string; senderId: string; body: string }) => {
      if (isMockConversationId(input.conversationId)) {
        addMockMessage(input.conversationId, {
          id: `mock-message-${Date.now()}`,
          conversation_id: input.conversationId,
          sender_id: input.senderId,
          body: input.body,
          created_at: new Date().toISOString()
        });
        return;
      }

      const { error } = await supabase.from("messages").insert({
        conversation_id: input.conversationId,
        sender_id: input.senderId,
        body: input.body
      });
      if (error) throw error;
    }
  });
}
