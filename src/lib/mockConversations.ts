// Chat falso para que Mensajes no se vea vacío mientras Supabase está
// pausado/caído (mismo criterio que mockProviders.ts) — una sola
// conversación de demo entre el invitado (cliente) y Juan Pérez
// (mock-plomeria, ver mockProviders.ts), con una solicitud ya aceptada
// para que la tarjeta pineada del chat tenga contenido.
import juanperezAvatar from "@/assets/avatars/juanperez.webp";
import { GUEST_PROFILE_ID } from "@/context/AuthContext";
import type { Conversation, Message, ServiceRequest } from "@/types/database";

export const MOCK_CONVERSATION_ID = "mock-conversation-1";
const MOCK_SERVICE_REQUEST_ID = "mock-request-1";
const MOCK_PROVIDER_ID = "mock-plomeria";

export const mockServiceRequest: ServiceRequest = {
  id: MOCK_SERVICE_REQUEST_ID,
  client_id: GUEST_PROFILE_ID,
  provider_id: MOCK_PROVIDER_ID,
  specialty: "plomeria",
  reason_chips: ["Pérdida de agua"],
  description: "Tengo una pérdida debajo de la pileta de la cocina.",
  photo_url: null,
  mode: "ahora",
  status: "aceptada",
  scheduled_for: null,
  attempt_count: 1,
  max_attempts: 3,
  requested_at: "2026-12-02T10:00:00.000Z",
  responded_at: "2026-12-02T10:02:00.000Z",
  completed_at: null,
  closed_at: null,
  created_at: "2026-12-02T10:00:00.000Z"
};

export const mockConversation: Conversation = {
  id: MOCK_CONVERSATION_ID,
  service_request_id: MOCK_SERVICE_REQUEST_ID,
  client_id: GUEST_PROFILE_ID,
  provider_id: MOCK_PROVIDER_ID,
  archived: false,
  created_at: "2026-12-02T10:02:00.000Z"
};

export const mockConversationParties = {
  client: { id: GUEST_PROFILE_ID, full_name: "Vos", avatar_url: null as string | null },
  provider: { id: MOCK_PROVIDER_ID, full_name: "Juan Pérez", avatar_url: juanperezAvatar as string | null }
};

const initialMockMessages: Message[] = [
  {
    id: "mock-message-1",
    conversation_id: MOCK_CONVERSATION_ID,
    sender_id: GUEST_PROFILE_ID,
    body: "Hola Juan, gracias por aceptar. Es una pérdida debajo de la pileta de la cocina.",
    created_at: "2026-12-02T10:03:00.000Z"
  },
  {
    id: "mock-message-2",
    conversation_id: MOCK_CONVERSATION_ID,
    sender_id: MOCK_PROVIDER_ID,
    body: "Hola! Dale, puedo pasar hoy a la tarde. ¿Hace mucho que pierde?",
    created_at: "2026-12-02T10:04:00.000Z"
  },
  {
    id: "mock-message-3",
    conversation_id: MOCK_CONVERSATION_ID,
    sender_id: GUEST_PROFILE_ID,
    body: "Desde ayer a la noche, es goteo lento pero no para.",
    created_at: "2026-12-02T10:05:00.000Z"
  },
  {
    id: "mock-message-4",
    conversation_id: MOCK_CONVERSATION_ID,
    sender_id: MOCK_PROVIDER_ID,
    body: "Perfecto, llevo lo necesario para revisar la conexión del sifón. Te aviso cuando salga.",
    created_at: "2026-12-02T10:06:00.000Z"
  }
];

// Sin backend real, el "envío" de mensajes vive en memoria del lado del
// cliente: este store compartido entre useMessages y useSendMessage
// (ver useConversation.ts) permite que un mensaje nuevo aparezca en el
// chat sin depender del canal realtime de Supabase.
let store: Message[] = [...initialMockMessages];
const listeners = new Set<() => void>();

export function getMockMessages(): Message[] {
  return store;
}

export function addMockMessage(message: Message) {
  store = [...store, message];
  listeners.forEach((listener) => listener());
}

export function subscribeMockMessages(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
