// Chats falsos para que Mensajes no se vea vacío mientras Supabase está
// pausado/caído (mismo criterio que mockProviders.ts) — tres conversaciones
// de demo entre el invitado (cliente) y distintos profesionales, cada una
// con su solicitud ya aceptada para que la tarjeta pineada tenga contenido.
import juanperezAvatar from "@/assets/avatars/juanperez.png";
import mariagarciaAvatar from "@/assets/avatars/mariagarcia.png";
import pabloromeroAvatar from "@/assets/avatars/pabloromero.png";
import enchufeQuemadoPhoto from "@/assets/gallery/enchufe-quemado.webp";
import { GUEST_PROFILE_ID } from "@/context/AuthContext";
import type { Conversation, Message, ServiceRequest } from "@/types/database";

export interface MockParty {
  id: string;
  full_name: string;
  avatar_url: string | null;
}

export interface MockChat {
  conversation: Conversation;
  serviceRequest: ServiceRequest;
  parties: { client: MockParty; provider: MockParty };
  initialMessages: Message[];
}

const CLIENT: MockParty = { id: GUEST_PROFILE_ID, full_name: "Vos", avatar_url: null };

// Chat 1 — Juan Pérez (plomería), pedido "ahora" ya en curso.
const chat1: MockChat = {
  conversation: {
    id: "mock-conversation-1",
    service_request_id: "mock-request-1",
    client_id: GUEST_PROFILE_ID,
    provider_id: "mock-plomeria",
    archived: false,
    created_at: "2026-11-28T10:02:00.000Z"
  },
  serviceRequest: {
    id: "mock-request-1",
    client_id: GUEST_PROFILE_ID,
    provider_id: "mock-plomeria",
    specialty: "plomeria",
    reason_chips: ["Pérdida de agua"],
    description: "Tengo una pérdida debajo de la pileta de la cocina.",
    photo_url: null,
    location_label: "Palermo, CABA",
    mode: "ahora",
    status: "aceptada",
    scheduled_for: null,
    attempt_count: 1,
    max_attempts: 3,
    requested_at: "2026-11-28T10:00:00.000Z",
    responded_at: "2026-11-28T10:02:00.000Z",
    completed_at: null,
    closed_at: null,
    created_at: "2026-11-28T10:00:00.000Z"
  },
  parties: { client: CLIENT, provider: { id: "mock-plomeria", full_name: "Juan Pérez", avatar_url: juanperezAvatar } },
  initialMessages: [
    {
      id: "mock-message-1",
      conversation_id: "mock-conversation-1",
      sender_id: GUEST_PROFILE_ID,
      body: "Hola Juan, gracias por aceptar. Es una pérdida debajo de la pileta de la cocina.",
      created_at: "2026-11-28T10:03:00.000Z"
    },
    {
      id: "mock-message-2",
      conversation_id: "mock-conversation-1",
      sender_id: "mock-plomeria",
      body: "Hola! Dale, puedo pasar hoy a la tarde. ¿Hace mucho que pierde?",
      created_at: "2026-11-28T10:04:00.000Z"
    },
    {
      id: "mock-message-3",
      conversation_id: "mock-conversation-1",
      sender_id: GUEST_PROFILE_ID,
      body: "Desde ayer a la noche, es goteo lento pero no para.",
      created_at: "2026-11-28T10:05:00.000Z"
    },
    {
      id: "mock-message-4",
      conversation_id: "mock-conversation-1",
      sender_id: "mock-plomeria",
      body: "Perfecto, llevo lo necesario para revisar la conexión del sifón. Te aviso cuando salga.",
      created_at: "2026-11-28T10:06:00.000Z"
    }
  ]
};

// Chat 2 — María García (electricidad), pedido "agendado". Arranca con una
// foto del cliente contando qué pasó (pedido de Natalia).
const chat2: MockChat = {
  conversation: {
    id: "mock-conversation-2",
    service_request_id: "mock-request-2",
    client_id: GUEST_PROFILE_ID,
    provider_id: "mock-electricidad",
    archived: false,
    created_at: "2026-12-02T16:30:00.000Z"
  },
  serviceRequest: {
    id: "mock-request-2",
    client_id: GUEST_PROFILE_ID,
    provider_id: "mock-electricidad",
    specialty: "electricidad",
    reason_chips: ["Cortocircuito"],
    description: "Saltó la térmica y quedó un enchufe quemado.",
    photo_url: null,
    location_label: "Caballito, CABA",
    mode: "agendado",
    status: "aceptada",
    scheduled_for: "2026-12-03T14:00:00.000Z",
    attempt_count: 1,
    max_attempts: 3,
    requested_at: "2026-12-02T16:25:00.000Z",
    responded_at: "2026-12-02T16:30:00.000Z",
    completed_at: null,
    closed_at: null,
    created_at: "2026-12-02T16:25:00.000Z"
  },
  parties: { client: CLIENT, provider: { id: "mock-electricidad", full_name: "María García", avatar_url: mariagarciaAvatar } },
  initialMessages: [
    {
      id: "mock-message-5",
      conversation_id: "mock-conversation-2",
      sender_id: GUEST_PROFILE_ID,
      body: "Hola María, se quemó un enchufe de la cocina y saltó la térmica. Te mando una foto de cómo quedó.",
      image_url: enchufeQuemadoPhoto,
      image_caption: "Enchufe quemado después de saltar la térmica",
      created_at: "2026-12-02T16:26:00.000Z"
    },
    {
      id: "mock-message-6",
      conversation_id: "mock-conversation-2",
      sender_id: "mock-electricidad",
      body: "Uy, menos mal que cortó la térmica. ¿Puedo pasar mañana a la tarde a revisar la instalación?",
      created_at: "2026-12-02T16:32:00.000Z"
    },
    {
      id: "mock-message-7",
      conversation_id: "mock-conversation-2",
      sender_id: GUEST_PROFILE_ID,
      body: "Sí, perfecto. ¿A las 14:00 te queda bien?",
      created_at: "2026-12-02T16:33:00.000Z"
    },
    {
      id: "mock-message-8",
      conversation_id: "mock-conversation-2",
      sender_id: "mock-electricidad",
      body: "Dale, te confirmo la cita: agendada para mañana 14:00. El presupuesto para cambiar el enchufe y revisar el tablero es de $30.000, incluye repuesto.",
      created_at: "2026-12-02T16:34:00.000Z"
    }
  ]
};

// Chat 3 — Pablo Romero (reparaciones), pedido "agendado". Da un
// presupuesto cerrado y confirma horario (pedido de Natalia).
const chat3: MockChat = {
  conversation: {
    id: "mock-conversation-3",
    service_request_id: "mock-request-3",
    client_id: GUEST_PROFILE_ID,
    provider_id: "mock-tecnico",
    archived: false,
    created_at: "2026-12-02T09:10:00.000Z"
  },
  serviceRequest: {
    id: "mock-request-3",
    client_id: GUEST_PROFILE_ID,
    provider_id: "mock-tecnico",
    specialty: "tecnico",
    reason_chips: ["Reparación de electrodomésticos"],
    description: "El lavarropas no centrifuga.",
    photo_url: null,
    location_label: "Palermo, CABA",
    mode: "agendado",
    status: "aceptada",
    scheduled_for: "2026-12-02T16:00:00.000Z",
    attempt_count: 1,
    max_attempts: 3,
    requested_at: "2026-12-02T09:05:00.000Z",
    responded_at: "2026-12-02T09:10:00.000Z",
    completed_at: null,
    closed_at: null,
    created_at: "2026-12-02T09:05:00.000Z"
  },
  parties: { client: CLIENT, provider: { id: "mock-tecnico", full_name: "Pablo Romero", avatar_url: pabloromeroAvatar } },
  initialMessages: [
    {
      id: "mock-message-9",
      conversation_id: "mock-conversation-3",
      sender_id: GUEST_PROFILE_ID,
      body: "Hola Pablo, el lavarropas carga agua pero no centrifuga. ¿Lo podés ver?",
      created_at: "2026-12-02T09:06:00.000Z"
    },
    {
      id: "mock-message-10",
      conversation_id: "mock-conversation-3",
      sender_id: "mock-tecnico",
      body: "Sí, te lo confirmo. Seguramente es la escobilla del motor, pero tendría que revisarlo. Si es cambio de escobilla serían $40.000 con el repuesto, y si es algo diferente puede ser menos.",
      created_at: "2026-12-02T09:12:00.000Z"
    },
    {
      id: "mock-message-11",
      conversation_id: "mock-conversation-3",
      sender_id: "mock-tecnico",
      body: "¿Hace mucho que pierde agua?",
      created_at: "2026-12-02T09:13:00.000Z"
    },
    {
      id: "mock-message-12",
      conversation_id: "mock-conversation-3",
      sender_id: GUEST_PROFILE_ID,
      body: "Desde ayer a la noche.",
      created_at: "2026-12-02T09:14:00.000Z"
    },
    {
      id: "mock-message-13",
      conversation_id: "mock-conversation-3",
      sender_id: GUEST_PROFILE_ID,
      body: "¿Cuánto tiempo te va a llevar la reparación?",
      created_at: "2026-12-02T09:15:00.000Z"
    },
    {
      id: "mock-message-14",
      conversation_id: "mock-conversation-3",
      sender_id: "mock-tecnico",
      body: "Como una hora. Te confirmo el turno para hoy a las 16:00. Te aviso cuando esté saliendo.",
      created_at: "2026-12-02T09:16:00.000Z"
    }
  ]
};

const mockChats: Record<string, MockChat> = {
  [chat1.conversation.id]: chat1,
  [chat2.conversation.id]: chat2,
  [chat3.conversation.id]: chat3
};

export const MOCK_CONVERSATION_ID = chat1.conversation.id;

export function isMockConversationId(conversationId: string | undefined): boolean {
  return !!conversationId && conversationId in mockChats;
}

export function getMockChatIds(): string[] {
  return Object.keys(mockChats);
}

export function getMockServiceRequest(serviceRequestId: string): ServiceRequest | undefined {
  return Object.values(mockChats).find((c) => c.serviceRequest.id === serviceRequestId)?.serviceRequest;
}

// Días con turno agendado del invitado (pedido de Natalia: marcarlos en el
// calendario del home) — a partir de los pedidos "agendado" de sus chats.
export function getMockScheduledDates(): Date[] {
  return Object.values(mockChats)
    .filter((c) => c.serviceRequest.mode === "agendado" && c.serviceRequest.scheduled_for)
    .map((c) => new Date(c.serviceRequest.scheduled_for as string));
}

export function getMockConversationWithParties(conversationId: string) {
  const chat = mockChats[conversationId];
  if (!chat) return undefined;
  return { ...chat.conversation, ...chat.parties };
}

// Sin backend real, el "envío" de mensajes vive en memoria del lado del
// cliente: un store por conversación, compartido entre useMessages y
// useSendMessage (ver useConversation.ts), permite que un mensaje nuevo
// aparezca en el chat sin depender del canal realtime de Supabase.
const stores: Record<string, Message[]> = Object.fromEntries(
  Object.entries(mockChats).map(([id, chat]) => [id, [...chat.initialMessages]])
);
const listeners: Record<string, Set<() => void>> = Object.fromEntries(
  Object.keys(mockChats).map((id) => [id, new Set<() => void>()])
);

export function getMockMessages(conversationId: string): Message[] {
  return stores[conversationId] ?? [];
}

export function addMockMessage(conversationId: string, message: Message) {
  stores[conversationId] = [...(stores[conversationId] ?? []), message];
  listeners[conversationId]?.forEach((listener) => listener());
}

export function subscribeMockMessages(conversationId: string, listener: () => void) {
  listeners[conversationId]?.add(listener);
  return () => listeners[conversationId]?.delete(listener);
}

// El cliente eligió un postulante (useSelectApplicant) — recién ahí nace
// la conversación, con el profesional elegido como única parte y sin
// mensajes previos.
export function registerMockConversation(chat: MockChat) {
  if (mockChats[chat.conversation.id]) return;
  mockChats[chat.conversation.id] = chat;
  stores[chat.conversation.id] = [...chat.initialMessages];
  listeners[chat.conversation.id] = new Set();
}

// Filtra por rol: en "Mensajes" del lado cliente se ven los chats donde
// profileId es el cliente, y del lado prestador los chats donde profileId
// es el prestador — antes no filtraba nada y las dos pestañas mostraban
// exactamente la misma lista (pedido de Natalia, corregido acá).
export function getMockConversationListItems(profileId: string, role: "client" | "provider") {
  return Object.values(mockChats)
    .filter((chat) =>
      role === "client" ? chat.conversation.client_id === profileId : chat.conversation.provider_id === profileId
    )
    .map((chat) => {
      const messages = getMockMessages(chat.conversation.id);
      const lastMessage = messages[messages.length - 1];
      const other = role === "client" ? chat.parties.provider : chat.parties.client;
      return {
        id: chat.conversation.id,
        service_request_id: chat.serviceRequest.id,
        other_name: other.full_name,
        other_avatar: other.avatar_url,
        archived: chat.conversation.archived,
        last_message: lastMessage?.body ?? null,
        last_message_at: lastMessage?.created_at ?? null
      };
    });
}
