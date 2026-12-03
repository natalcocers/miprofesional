import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { ProviderCard } from "@/components/ui/ProviderCard";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { RoleSwitch } from "@/components/ui/RoleSwitch";
import { useAuth } from "@/context/AuthContext";
import { useNearbyProviders } from "@/hooks/useProviders";
import { getMockScheduledDates } from "@/lib/mockConversations";
import { categories } from "@/lib/catalog";
import lupaIcon from "@/assets/icons/lupa.png";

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
  const { profile } = useAuth();
  const { data: nearby, isLoading } = useNearbyProviders();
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

      <div className="px-6 pt-4">
        <Link
          to="/categoria/hogar"
          className="flex items-center gap-3 rounded-pill bg-gradient-to-r from-[#052c7c] to-[#052361] px-4 py-2"
        >
          <img src={lupaIcon} alt="" className="h-[50px] w-[50px] shrink-0" />
          <span className="font-tech text-base text-cream">¿Qué necesitás resolver hoy?</span>
        </Link>
      </div>

      <section className="px-6 pt-4">
        <p className="mb-1 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Categorías</p>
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

      <section className="px-6 pt-4">
        <p className="mb-1 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Calendario</p>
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
