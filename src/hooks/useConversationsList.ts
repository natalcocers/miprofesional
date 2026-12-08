import { useQuery } from "@tanstack/react-query";
import { getMockConversationListItems } from "@/lib/mockConversations";

export interface ConversationListItem {
  id: string;
  service_request_id: string;
  other_name: string;
  other_avatar: string | null;
  archived: boolean;
  last_message: string | null;
  last_message_at: string | null;
}

// Lista de conversaciones del usuario actual. Reemplazada por chats de
// ejemplo (pedido de Natalia — ver src/lib/mockConversations.ts) mientras
// Supabase está pausado/caído, mismo criterio que mockProviders.ts. Se
// filtra por rol para que Mensajes del lado cliente y del lado prestador
// no muestren la misma lista (antes ignoraba el rol por completo).
export function useConversationsList(profileId: string | undefined, role: "client" | "provider") {
  return useQuery({
    queryKey: ["conversations-list", profileId, role],
    enabled: !!profileId,
    queryFn: async (): Promise<ConversationListItem[]> => getMockConversationListItems(profileId as string, role)
  });
}
