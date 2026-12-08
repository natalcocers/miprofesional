import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { RoleSwitch } from "@/components/ui/RoleSwitch";
import { useAuth } from "@/context/AuthContext";
import { useOwnProviderDetails, useToggleAvailability } from "@/hooks/useOwnProvider";
import { useIncomingRequests } from "@/hooks/useServiceRequests";

// Home prestador (mapa de UX 3.1 y docs/promatch_home_prestador_mockup.html).
// El toggle de disponibilidad es el elemento hero, en verde funcional — es
// el único lugar donde ese verde se usa como "acción" (la acción en sí es
// "estoy disponible").
export default function ProviderHome() {
  const { profile, guest, guestAvailableNow, toggleGuestAvailability } = useAuth();
  const { data: details } = useOwnProviderDetails(profile?.id);
  const toggleAvailability = useToggleAvailability();
  const firstName = profile?.full_name?.split(" ")[0] ?? "";
  const greeting = firstName ? `Hola, ${firstName}` : "Hola de nuevo";
  // El invitado no tiene fila en provider_details (ver AuthContext.tsx), así
  // que useOwnProviderDetails siempre devuelve null para él — sin este
  // corte, el toggle quedaba pegado en "No estás disponible" y el click
  // intentaba actualizar un prestador que no existe en Supabase.
  const availableNow = guest ? guestAvailableNow : details?.available_now;
  // Con el modelo de postulaciones, un profesional desconectado no debe
  // ver (ni poder postularse a) pedidos abiertos — se corta directamente
  // en el fetch, no solo en la UI.
  const { data: requests } = useIncomingRequests(availableNow ? profile?.id : undefined);

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark pb-24">
      <header className="flex items-center justify-between px-4 pt-10">
        <Link to="/prestador/perfil" className="flex items-center gap-1">
          <Avatar name={profile?.full_name || "Invitado"} src={profile?.avatar_url} size="lg" />
          <span className="font-caption text-sm font-semibold text-navy dark:text-cream">
            {profile?.full_name || "Invitado"}
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <NotificationBell count={requests?.length} />
          <RoleSwitch active="provider" />
        </div>
      </header>

      <div className="px-6">
        <p className="mt-4 font-logo text-3xl font-normal text-[#070f33] dark:text-cream">{greeting}</p>

        <button
          onClick={() => {
            if (guest) {
              toggleGuestAvailability();
              return;
            }
            profile &&
              toggleAvailability.mutate({ profileId: profile.id, availableNow: !details?.available_now });
          }}
          className={`mt-4 flex w-full items-center justify-between rounded-2xl px-5 py-4 text-left ${
            availableNow ? "bg-green-functional" : "bg-navy/5 dark:bg-cream/5"
          }`}
        >
          <div>
            <p className={`font-tech text-base font-medium ${availableNow ? "text-[#173404]" : "text-navy dark:text-cream"}`}>
              {availableNow ? "Estás disponible ahora" : "No estás disponible"}
            </p>
            <p className={`mt-0.5 font-tech text-xs ${availableNow ? "text-[#27500a]" : "text-navy/50 dark:text-cream/50"}`}>
              {availableNow
                ? "Los clientes cercanos te ven en sus búsquedas"
                : "Tocá para empezar a recibir solicitudes"}
            </p>
          </div>
          <span
            className={`relative h-5 w-9 shrink-0 rounded-pill ${availableNow ? "bg-[#173404]" : "bg-navy/20 dark:bg-cream/20"}`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-cream transition-all ${
                availableNow ? "right-0.5" : "left-0.5"
              }`}
            />
          </span>
        </button>

        <div className="mt-4 rounded-2xl bg-[#052c7c] p-4">
          <p className="mb-2 font-logo text-2xl font-normal text-cream">Solicitudes nuevas</p>

          {!availableNow && (
            <p className="font-tech text-sm text-cream/60">Conectate para ver pedidos abiertos cerca tuyo.</p>
          )}
          {availableNow && !requests?.length && (
            <p className="font-tech text-sm text-cream/60">No hay pedidos abiertos para tu especialidad por ahora.</p>
          )}

          <div className="space-y-4">
            {requests?.map((r, i) => (
              <Link key={r.id} to={`/prestador/solicitudes/${r.id}`} className="block">
                <div
                  className="flex items-center gap-3 rounded-xl bg-cream p-3 shadow-sm animate-[pm-pop_0.3s_ease-out_both]"
                  style={{ animationDelay: `${i * 120}ms` }}
                >
                  <div className="flex-1">
                    <p className="font-tech text-base font-medium text-navy capitalize">{r.specialty}</p>
                    <p className="mt-0.5 font-tech text-xs text-navy/70">{r.reason_chips.join(", ")}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {r.mode === "ahora" ? (
                      <Badge tone="urgent">
                        <Icon name="bolt" className="text-xs" />
                        Urgente
                      </Badge>
                    ) : (
                      <span className="flex items-center gap-1 font-tech text-xs text-navy/70">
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
        </div>
      </div>

      <TabBar mode="provider" />
    </div>
  );
}
