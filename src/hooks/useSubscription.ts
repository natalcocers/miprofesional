import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { GUEST_PROFILE_ID } from "@/context/AuthContext";
import type { Subscription } from "@/types/database";

// El invitado no tiene fila real en subscriptions (ver AuthContext.tsx) —
// mismo patrón de localStorage que GUEST_PROVIDER_KEY/GUEST_AVAILABLE_KEY,
// para que la pantalla de Suscripción no se quede cargando para siempre
// con el usuario invitado (quienes prueben la app desde el QR entran así).
const GUEST_SUBSCRIPTION_KEY = "pm_guest_subscription_status";

function readGuestSubscription(): Subscription | null {
  const status = localStorage.getItem(GUEST_SUBSCRIPTION_KEY) as Subscription["status"] | null;
  if (!status) return null;
  return {
    id: "guest-subscription",
    profile_id: GUEST_PROFILE_ID,
    plan: "Plan Profesional",
    amount_ars: 20000,
    status,
    renews_at: null
  };
}

// Suscripción del prestador (mapa de UX sección 9). Plan Profesional fijo,
// sin comisión por servicio — ver docs/promatch-brand-brief.md.
export function useSubscription(profileId: string | undefined) {
  return useQuery({
    queryKey: ["subscription", profileId],
    enabled: !!profileId,
    queryFn: async (): Promise<Subscription | null> => {
      if (profileId === GUEST_PROFILE_ID) return readGuestSubscription();
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("profile_id", profileId)
        .maybeSingle();
      if (error) throw error;
      return data as Subscription | null;
    }
  });
}

// Activa el Plan Profesional en estado "pago_pendiente" — el pago real
// (Mercado Pago) queda fuera de este MVP (ver README), esto solo crea el
// registro para que el resto de la UI tenga algo real que mostrar.
export function useStartSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profileId: string) => {
      if (profileId === GUEST_PROFILE_ID) {
        localStorage.setItem(GUEST_SUBSCRIPTION_KEY, "pago_pendiente");
        return;
      }
      const { error } = await supabase.from("subscriptions").insert({ profile_id: profileId });
      if (error) throw error;
    },
    onSuccess: (_data, profileId) => queryClient.invalidateQueries({ queryKey: ["subscription", profileId] })
  });
}

export function useSetSubscriptionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; profileId: string; status: Subscription["status"] }) => {
      if (input.profileId === GUEST_PROFILE_ID) {
        localStorage.setItem(GUEST_SUBSCRIPTION_KEY, input.status);
        return;
      }
      const { error } = await supabase.from("subscriptions").update({ status: input.status }).eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: (_data, vars) => queryClient.invalidateQueries({ queryKey: ["subscription", vars.profileId] })
  });
}
