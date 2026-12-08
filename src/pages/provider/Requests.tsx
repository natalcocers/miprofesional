import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/context/AuthContext";
import { useOwnProviderDetails } from "@/hooks/useOwnProvider";
import { useIncomingRequests } from "@/hooks/useServiceRequests";

// Pestaña "Solicitudes" del prestador (antes reusaba por error el mismo
// componente que Home — ver App.tsx). A diferencia de la tarjeta
// "Solicitudes nuevas" de Home (resumen, dentro del dashboard), acá se ve
// la lista completa de pedidos abiertos que coinciden con la especialidad
// y zona, con el mismo criterio de conexión (ver provider/Home.tsx).
export default function ProviderRequests() {
  const { profile, guest, guestAvailableNow } = useAuth();
  const { data: details } = useOwnProviderDetails(profile?.id);
  const availableNow = guest ? guestAvailableNow : details?.available_now;
  const { data: requests } = useIncomingRequests(availableNow ? profile?.id : undefined);

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-24 pt-10">
      <h1 className="mb-4 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">Solicitudes</h1>

      {!availableNow && (
        <p className="font-tech text-sm text-navy/50 dark:text-cream/50">
          Conectate desde el inicio para ver pedidos abiertos cerca tuyo.
        </p>
      )}
      {availableNow && !requests?.length && (
        <p className="font-tech text-sm text-navy/50 dark:text-cream/50">No hay pedidos abiertos para tu especialidad por ahora.</p>
      )}

      <div className="space-y-2">
        {requests?.map((r) => (
          <Link key={r.id} to={`/prestador/solicitudes/${r.id}`} className="block">
            <div className="flex items-center gap-3 rounded-xl bg-[#052c7c] p-3">
              <div className="flex-1">
                <p className="font-tech text-base font-medium text-cream capitalize">{r.specialty}</p>
                <p className="mt-0.5 font-tech text-xs text-cream/50">{r.reason_chips.join(", ")}</p>
                {r.location_label && <p className="mt-0.5 font-tech text-xs text-cream/50">{r.location_label}</p>}
              </div>
              <div className="flex flex-col items-end gap-1">
                {r.mode === "ahora" ? (
                  <Badge tone="urgent">
                    <Icon name="bolt" className="text-xs" />
                    Urgente
                  </Badge>
                ) : (
                  <span className="flex items-center gap-1 font-tech text-xs text-cream/50">
                    <Icon name="calendar" className="text-xs" />
                    {r.scheduled_for
                      ? new Date(r.scheduled_for).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })
                      : "A coordinar"}
                  </span>
                )}
                <span className="font-tech text-xs text-accent">Postularme →</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <TabBar mode="provider" />
    </div>
  );
}
