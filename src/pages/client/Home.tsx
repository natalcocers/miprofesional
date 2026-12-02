import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { ProviderCard } from "@/components/ui/ProviderCard";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { RoleSwitch } from "@/components/ui/RoleSwitch";
import { useAuth } from "@/context/AuthContext";
import { useNearbyProviders } from "@/hooks/useProviders";
import { categories } from "@/lib/catalog";
import lupaIcon from "@/assets/icons/lupa.png";

export default function ClientHome() {
  const { profile } = useAuth();
  const { data: nearby, isLoading } = useNearbyProviders();
  const firstName = profile?.full_name?.split(" ")[0] ?? "";
  const greeting = firstName ? `Hola, ${firstName}` : "Hola de nuevo";
  // Única categoría (Hogar) — la tarjeta de categoría ya no tiene sentido
  // acá, se muestran directo sus oficios (pedido de Natalia).
  const [hogar] = categories;
  const oficios = hogar?.specialties ?? [];

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark pb-24">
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
              <div className="flex items-center gap-3 rounded-2xl bg-navy px-4 py-6 transition duration-150 hover:brightness-110 active:scale-[0.97]">
                <Icon name={sp.icon} className="text-4xl text-[#bce1fc]" />
                <span className="font-caption text-lg font-normal text-[#bce1fc]">{sp.label}</span>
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
          {nearby?.map((p, i) => (
            <ProviderCard key={p.profile_id} provider={p} index={i} />
          ))}
        </div>
      </section>

      <TabBar mode="client" />
    </div>
  );
}
