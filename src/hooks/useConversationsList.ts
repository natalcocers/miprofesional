import { useQuery } from "@tanstack/react-query";
import { MOCK_CONVERSATION_ID, mockConversation, mockConversationParties } from "@/lib/mockConversations";

export interface ConversationListItem {
  id: string;
  service_request_id: string;
  other_name: string;
  other_avatar: string | null;
  archived: boolean;
  last_message: string | null;
}

// Lista de conversaciones del usuario actual. Reemplazada por un chat de
// ejemplo (pedido de Natalia — ver src/lib/mockConversations.ts) mientras
// Supabase está pausado/caído, mismo criterio que mockProviders.ts.
export function useConversationsList(profileId: string | undefined) {
  return useQuery({
    queryKey: ["conversations-list", profileId],
    enabled: !!profileId,
    queryFn: async (): Promise<ConversationListItem[]> => {
      return [
        {
          id: MOCK_CONVERSATION_ID,
          service_request_id: mockConversation.service_request_id,
          other_name: mockConversationParties.provider.full_name,
          other_avatar: mockConversationParties.provider.avatar_url,
          archived: mockConversation.archived,
          last_message: null
        }
      ];
    }
  });
}
