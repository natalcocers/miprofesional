import { useState } from "react";
import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { ProviderCard } from "@/components/ui/ProviderCard";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { RoleSwitch } from "@/components/ui/RoleSwitch";
import { useAuth } from "@/context/AuthContext";
import { useNearbyProviders } from "@/hooks/useProviders";
import { useOwnProviderDetails } from "@/hooks/useOwnProvider";
import { useIncomingRequests } from "@/hooks/useServiceRequests";
import { getMockScheduledDates } from "@/lib/mockConversations";
import { categories } from "@/lib/catalog";

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

// Semana actual (lunes a domingo) para la tira de calendario del home
// (pedido de Natalia con referencia visual: número + día abreviado, hoy
// resaltado).
function getCurrentWeek(): Date[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today);
  const offset = today.getDay() === 0 ? -6 : 1 - today.getDay();
  monday.setDate(today.getDate() + offset);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

export default function ClientHome() {
  const { profile, guest, guestAvailableNow } = useAuth();
  const { data: nearby, isLoading } = useNearbyProviders();
  // El numerito de la campana es solo del modo prestador (pedido de
  // Natalia) — en la vista cliente, en cambio, se avisa con un banner
  // descartable para no esconder que hay solicitudes nuevas esperando,
  // pero sin duplicar el numerito en las dos pantallas.
  const { data: providerDetails } = useOwnProviderDetails(profile?.is_provider_active ? profile.id : undefined);
  const providerAvailableNow = guest ? guestAvailableNow : providerDetails?.available_now;
  const { data: providerRequests } = useIncomingRequests(
    profile?.is_provider_active && providerAvailableNow ? profile.id : undefined
  );
  const [pendingBannerDismissed, setPendingBannerDismissed] = useState(false);
  const firstName = profile?.full_name?.split(" ")[0] ?? "";
  const greeting = firstName ? `Hola, ${firstName}` : "Hola de nuevo";
  // Única categoría (Hogar) — la tarjeta de categoría ya no tiene sentido
  // acá, se muestran directo sus oficios (pedido de Natalia).
  const [hogar] = categories;
  const oficios = hogar?.specialties ?? [];
  const weekDays = getCurrentWeek();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const scheduledKeys = new Set(getMockScheduledDates().map(dateKey));

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark pb-40">
      <header className="flex items-center justify-between px-4 pt-10">
        <Link to="/perfil" className="flex items-center gap-1">
          <Avatar name={profile?.full_name || "Invitado"} src={profile?.avatar_url} size="lg" />
          <span className="font-caption text-sm font-semibold text-navy dark:text-cream">
            {profile?.full_name || "Invitado"}
          </span>
        </Link>
        <div className="flex items-center gap-1">
          <NotificationBell />
          {profile?.is_provider_active && <RoleSwitch active="client" />}
        </div>
      </header>

      {!!providerRequests?.length && !pendingBannerDismissed && (
        <div className="mx-6 mt-4 flex items-center gap-2 rounded-2xl bg-orange/15 px-4 py-3">
          <Icon name="bolt" className="shrink-0 text-base text-orange" />
          <p className="flex-1 font-tech text-xs text-navy dark:text-cream">
            Tenés {providerRequests.length === 1 ? "una solicitud nueva" : `${providerRequests.length} solicitudes nuevas`} en
            modo prestador.
          </p>
          <button
            onClick={() => setPendingBannerDismissed(true)}
            aria-label="Cerrar aviso"
            className="shrink-0 text-navy/50 dark:text-cream/50"
          >
            <Icon name="x" className="text-sm" />
          </button>
        </div>
      )}

      <div className="px-6 pt-4">
        <p className="font-logo text-3xl font-normal text-[#070f33] dark:text-cream">{greeting}</p>
        {profile?.location_label ? (
          <p className="mt-0.5 flex items-center gap-1 font-tech text-xs text-navy/50 dark:text-cream/50">
            <Icon name="map-pin" className="text-xs" />
            {profile.location_label}
          </p>
        ) : (
          <Link to="/perfil" className="mt-0.5 block font-tech text-xs text-navy/50 dark:text-cream/50">
            Agregá tu ubicación
          </Link>
        )}
      </div>

      <section className="px-6 pt-4">
        <p className="mb-2 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Cómo funciona</p>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-navy/5 dark:bg-cream/5 p-3 text-center">
            <Icon name="message" className="text-xl text-navy dark:text-cream" />
            <p className="mt-1.5 font-tech text-xs text-navy dark:text-cream">Contás tu problema</p>
          </div>
          <div className="rounded-2xl bg-navy/5 dark:bg-cream/5 p-3 text-center">
            <Icon name="user-search" className="text-xl text-navy dark:text-cream" />
            <p className="mt-1.5 font-tech text-xs text-navy dark:text-cream">Profesionales se postulan</p>
          </div>
          <div className="rounded-2xl bg-navy/5 dark:bg-cream/5 p-3 text-center">
            <Icon name="circle-check" className="text-xl text-navy dark:text-cream" />
            <p className="mt-1.5 font-tech text-xs text-navy dark:text-cream">Elegís con quién seguir</p>
          </div>
        </div>
      </section>

      <section className="px-6 pt-4">
        <p className="mb-1 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">¿Qué necesitás resolver hoy?</p>
        <div className="grid grid-cols-2 gap-3">
          {oficios.map((sp) => (
            <Link key={sp.id} to={`/categoria/${hogar.id}/${sp.id}`}>
              <div className="flex h-[72px] items-center gap-2 rounded-2xl bg-navy px-3 hover:brightness-110">
                <Icon name={sp.icon} className="shrink-0 text-2xl text-[#bce1fc]" />
                <span className="truncate font-caption text-sm font-normal text-[#bce1fc]">{sp.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-6 pt-4">
        <p className="mb-1 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Cerca tuyo ahora</p>
        <div className="mb-2 flex items-center gap-3 rounded-2xl bg-[#2EB574] p-4">
          <Icon name="shield-check" className="text-2xl shrink-0 text-navy-dark" />
          <p className="font-tech text-xs leading-relaxed text-navy-dark">
            Profesionales verificados, con reseñas reales de otros usuarios. Por ahora, en Palermo, Belgrano y
            Caballito.
          </p>
        </div>

        {isLoading && <p className="font-tech text-sm text-navy/40 dark:text-cream/40">Buscando profesionales...</p>}
        {!isLoading && !nearby?.length && (
          <p className="font-tech text-sm text-navy/50 dark:text-cream/50">Todavía no hay profesionales aprobados.</p>
        )}

        <div className="grid grid-cols-2 gap-3">
          {nearby?.map((p) => (
            <ProviderCard key={p.profile_id} provider={p} />
          ))}
        </div>
      </section>

      {!profile?.is_provider_active && (
        <section className="px-6 pt-4">
          <Link
            to="/prestador/perfil"
            className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-navy/20 dark:border-cream/20 p-4"
          >
            <Icon name="briefcase" className="text-xl shrink-0 text-navy dark:text-cream" />
            <div>
              <p className="font-caption text-sm font-bold text-navy dark:text-cream">¿Sos profesional del hogar?</p>
              <p className="font-tech text-xs text-navy/60 dark:text-cream/60">Sumate y conectate cuando quieras recibir pedidos.</p>
            </div>
          </Link>
        </section>
      )}

      <section className="px-6 pt-4">
        <p className="mb-1 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Mi calendario</p>
        <div className="flex justify-between gap-1.5">
          {weekDays.map((day) => {
            const isToday = day.getTime() === today.getTime();
            const isAgendado = scheduledKeys.has(dateKey(day));
            const weekday = day.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", "");

            return (
              <div
                key={day.toISOString()}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-3 ${
                  isToday ? "bg-navy" : "bg-navy/10 dark:bg-cream/10"
                } ${isAgendado ? "border-2 border-[#5fc1ff]" : ""}`}
              >
                <span className={`font-rounded text-lg font-bold ${isToday ? "text-cream" : "text-navy dark:text-cream"}`}>
                  {day.getDate()}
                </span>
                <span
                  className={`font-tech text-[10px] uppercase ${
                    isToday ? "text-cream/70" : "text-navy/50 dark:text-cream/50"
                  }`}
                >
                  {weekday}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#5fc1ff]" />
          <span className="font-tech text-[10px] text-navy/50 dark:text-cream/50">Agendados</span>
        </div>
      </section>

      <TabBar mode="client" />
    </div>
  );
}
