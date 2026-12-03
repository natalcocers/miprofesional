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
// Supabase está pausado/caído, mismo criterio que mockProviders.ts.
export function useConversationsList(profileId: string | undefined) {
  return useQuery({
    queryKey: ["conversations-list", profileId],
    enabled: !!profileId,
    queryFn: async (): Promise<ConversationListItem[]> => getMockConversationListItems()
  });
}
