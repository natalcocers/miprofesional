import { Link } from "react-router-dom";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { specialtyLabel } from "@/lib/catalog";
import type { ProviderListItem } from "@/types/database";

// Tarjeta cuadrada de profesional (pedido de Natalia: foto grande arriba,
// nombre abajo, en grilla de 2 columnas) — reemplaza a la tarjeta
// horizontal anterior en las 4 pantallas donde aparecen profesionales
// (Home, Listing, Search, Favorites).
// `index` es opcional: cuando el llamador lo pasa (mapeando una lista),
// cada tarjeta aparece con un pequeño delay escalonado (mismo patrón que
// las solicitudes nuevas del prestador, ver provider/Home.tsx) en vez de
// que la grilla entera aparezca de golpe.
export function ProviderCard({ provider, index = 0 }: { provider: ProviderListItem; index?: number }) {
  return (
    <Link
      to={`/profesional/${provider.profile_id}`}
      className="block animate-[pm-pop_0.3s_ease-out_both]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-accent px-4 py-7 transition duration-150 active:scale-[0.97]">
        <Avatar name={provider.profile.full_name} src={provider.profile.avatar_url} size="xl" />
        <div className="text-center">
          <p className="font-caption text-lg font-normal text-cream">{provider.profile.full_name}</p>
          <p className="mt-1 font-caption text-sm text-cream">{specialtyLabel(provider.specialties[0])}</p>
          {provider.rating_avg !== null && (
            <p className="mt-1.5 flex items-center justify-center gap-0.5 font-tech text-sm text-[#bce1fc]">
              {provider.rating_avg.toFixed(1)} <Icon name="star-solid" /> ({provider.rating_count ?? 0})
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
