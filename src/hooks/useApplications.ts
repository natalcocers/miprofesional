import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCreateConversation } from "@/hooks/useConversation";
import { addApplication, getApplications, selectApplicant } from "@/lib/mockApplications";
import type { Application } from "@/types/database";

// Postulantes a un pedido abierto, en vivo mientras el cliente espera
// (Searching.tsx) — refetchInterval hace que se note cuando alguien se
// postula, mismo patrón que useServiceRequest.
export function useApplicationsForRequest(requestId: string | undefined, options?: { refetchInterval?: number }) {
  return useQuery({
    queryKey: ["applications", requestId],
    enabled: !!requestId,
    refetchInterval: options?.refetchInterval,
    queryFn: async (): Promise<Application[]> => (requestId ? getApplications(requestId) : [])
  });
}

// Un profesional se postula a un pedido abierto (provider/Home.tsx,
// provider/RequestDetail.tsx).
export function useApplyToRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { requestId: string; providerId: string; message?: string }) => {
      addApplication(input.requestId, input.providerId, input.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["service-requests", "incoming"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    }
  });
}

// El cliente elige con quién seguir (Searching.tsx → "Elegir"): el pedido
// queda asignado a ese profesional y se crea la conversación para arrancar
// el chat.
export function useSelectApplicant() {
  const createConversation = useCreateConversation();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { requestId: string; providerId: string; clientId: string }) => {
      selectApplicant(input.requestId, input.providerId);
      const openingMessage = getApplications(input.requestId).find((a) => a.provider_id === input.providerId)?.message;
      return createConversation.mutateAsync({
        serviceRequestId: input.requestId,
        clientId: input.clientId,
        providerId: input.providerId,
        openingMessage: openingMessage ?? undefined
      });
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["service-request", vars.requestId] });
    }
  });
}
