import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { GUEST_PROFILE_ID } from "@/context/AuthContext";
import { getMockServiceRequest } from "@/lib/mockConversations";
import {
  ensureSeedAssignedRequests,
  ensureSeedOpenRequests,
  getAssignedRequestsForProvider,
  getOpenRequest,
  getOpenRequestsForSpecialty,
  registerOpenRequest,
  setOpenRequestStatus
} from "@/lib/mockApplications";
import type { Notification, RequestMode, ServiceRequest } from "@/types/database";

// Especialidad asumida para el invitado en su rol de prestador — no tiene
// fila real en provider_details (ver AuthContext.tsx), así que no hay de
// dónde leer con qué especialidad matchear los pedidos abiertos. Mismo
// criterio que ya usaba GUEST_INCOMING_REQUESTS antes de este cambio.
const GUEST_PROVIDER_SPECIALTY = "plomeria";

// Centro de notificaciones (mapa de UX sección 6) — se dispara acá, en el
// mismo punto donde cambia el estado real, para no duplicar la lógica de
// "qué pasó" en cada pantalla que consume notifications.
function notify(input: Pick<Notification, "profile_id" | "type" | "title" | "body" | "urgency"> & { related_request_id?: string }) {
  return supabase.from("notifications").insert({
    profile_id: input.profile_id,
    type: input.type,
    title: input.title,
    body: input.body,
    urgency: input.urgency,
    related_request_id: input.related_request_id ?? null
  });
}

interface CreateRequestInput {
  clientId: string;
  specialty: string;
  reasonChips: string[];
  description?: string;
  locationLabel?: string;
  mode: RequestMode;
  scheduledFor?: string;
}

// Formulario de "pedir servicio" → publica el pedido abierto, sin
// profesional asignado (mapa de UX 2.5 — modelo de postulaciones): los
// profesionales que matcheen especialidad se postulan y el cliente elige
// con quién seguir en Searching.tsx (ver useApplications.ts), que también
// es responsable de crear la conversación en ese momento.
export function useCreateServiceRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateRequestInput): Promise<ServiceRequest> => {
      if (input.clientId === GUEST_PROFILE_ID) {
        const request: ServiceRequest = {
          id: `mock-open-${Date.now()}`,
          client_id: input.clientId,
          provider_id: null,
          specialty: input.specialty,
          reason_chips: input.reasonChips,
          description: input.description ?? null,
          photo_url: null,
          location_label: input.locationLabel ?? null,
          mode: input.mode,
          status: input.mode === "ahora" ? "buscando" : "pendiente",
          scheduled_for: input.scheduledFor ?? null,
          attempt_count: 0,
          max_attempts: 3,
          requested_at: new Date().toISOString(),
          responded_at: null,
          completed_at: null,
          closed_at: null,
          created_at: new Date().toISOString()
        };
        registerOpenRequest(request);
        return request;
      }

      const { data, error } = await supabase
        .from("service_requests")
        .insert({
          client_id: input.clientId,
          provider_id: null,
          specialty: input.specialty,
          reason_chips: input.reasonChips,
          description: input.description ?? null,
          location_label: input.locationLabel ?? null,
          mode: input.mode,
          scheduled_for: input.scheduledFor ?? null,
          status: input.mode === "ahora" ? "buscando" : "pendiente"
        })
        .select()
        .single();

      if (error) throw error;
      return data as ServiceRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-requests"] });
    }
  });
}

export function useServiceRequest(id: string | undefined, options?: { refetchInterval?: number }) {
  return useQuery({
    queryKey: ["service-request", id],
    enabled: !!id,
    refetchInterval: options?.refetchInterval,
    queryFn: async (): Promise<ServiceRequest> => {
      const mockRequest = id ? getMockServiceRequest(id) : undefined;
      if (mockRequest) return mockRequest;

      const openRequest = id ? getOpenRequest(id) : undefined;
      if (openRequest) return openRequest;

      const { data, error } = await supabase.from("service_requests").select("*").eq("id", id).single();
      if (error) throw error;
      return data as ServiceRequest;
    }
  });
}

// Pedidos abiertos (sin profesional asignado) que coinciden con la
// especialidad del prestador — "solicitudes nuevas" en provider/Home.tsx.
// Antes esto era "pedidos que me mandaron a mí"; con el modelo de
// postulaciones pasa a ser "pedidos a los que me puedo postular".
export function useIncomingRequests(providerId: string | undefined) {
  return useQuery({
    queryKey: ["service-requests", "incoming", providerId],
    enabled: !!providerId,
    refetchInterval: providerId === GUEST_PROFILE_ID ? 3000 : undefined,
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (providerId === GUEST_PROFILE_ID) {
        ensureSeedOpenRequests();
        return getOpenRequestsForSpecialty(GUEST_PROVIDER_SPECIALTY, providerId);
      }

      const { data, error } = await supabase
        .from("service_requests")
        .select("*")
        .is("provider_id", null)
        .in("status", ["buscando", "pendiente"])
        .order("requested_at", { ascending: false });

      if (error) throw error;
      return (data ?? []) as ServiceRequest[];
    }
  });
}

// Todas las solicitudes del prestador (mapa de UX sección 8) — el
// calendario necesita tanto los turnos agendados/aceptados como las
// solicitudes "ahora" pendientes (para el punto naranja del selector).
export function useProviderAgenda(providerId: string | undefined) {
  return useQuery({
    queryKey: ["service-requests", "agenda", providerId],
    enabled: !!providerId,
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (providerId === GUEST_PROFILE_ID) {
        ensureSeedAssignedRequests(providerId);
        return getAssignedRequestsForProvider(providerId);
      }

      const { data, error } = await supabase.from("service_requests").select("*").eq("provider_id", providerId);
      if (error) throw error;
      return (data ?? []) as ServiceRequest[];
    }
  });
}

// Cierre del servicio (mapa de UX 5.2): el prestador marca "terminado",
// el cliente confirma. Son dos pasos separados a propósito.
export function useMarkCompleted() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("service_requests")
        .update({ status: "completada", completed_at: new Date().toISOString() })
        .eq("id", id)
        .select("client_id, specialty, reason_chips")
        .single();
      if (error) throw error;

      await notify({
        profile_id: data.client_id,
        type: "trabajo_terminado",
        title: "El profesional marcó el trabajo como terminado",
        body: data.reason_chips?.[0] ?? data.specialty,
        urgency: "informativo",
        related_request_id: id
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["service-requests"] })
  });
}

// El cliente cancela la búsqueda mientras espera respuesta (mapa de UX
// 2.6) — "Cancelar búsqueda" siempre visible, nunca un callejón sin salida.
export function useCancelRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (getOpenRequest(id)) {
        setOpenRequestStatus(id, "expirada");
        return;
      }

      const { error } = await supabase.from("service_requests").update({ status: "expirada" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["service-requests"] })
  });
}

export function useConfirmClosed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("service_requests")
        .update({ status: "cerrada", closed_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["service-requests"] })
  });
}
