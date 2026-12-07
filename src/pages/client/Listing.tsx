import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { BackHeader } from "@/components/layout/BackHeader";
import { ProviderCard } from "@/components/ui/ProviderCard";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { useProviders } from "@/hooks/useProviders";
import { useProviderRatings } from "@/hooks/useReviews";
import { getSpecialty, specialtyLabel } from "@/lib/catalog";
import { ProvidersMap } from "@/components/ui/ProvidersMap";

const filters = ["Disponible ahora", "Mejor calificado", "Más cerca"] as const;

// Listado filtrado (mapa de UX 2.3). El check de verificado va como ícono
// junto al nombre, no como chip — el badge verde queda reservado para
// "Disponible ahora".
export default function ClientListing() {
  const { specialtyId } = useParams();
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [view, setView] = useState<"lista" | "mapa">("lista");
  const { data: providers, isLoading, error } = useProviders(specialtyId ?? "");
  const { data: ratings } = useProviderRatings((providers ?? []).map((p) => p.profile_id));

  function toggleFilter(f: string) {
    setActiveFilters((current) => (current.includes(f) ? current.filter((x) => x !== f) : [...current, f]));
  }

  function ratingOf(profileId: string, providerRatingAvg: number | null) {
    return providerRatingAvg ?? ratings?.[profileId]?.avg ?? 0;
  }

  let visible = providers ?? [];
  if (activeFilters.includes("Disponible ahora")) visible = visible.filter((p) => p.available_now);
  if (activeFilters.includes("Mejor calificado")) {
    visible = [...visible].sort(
      (a, b) => ratingOf(b.profile_id, b.rating_avg) - ratingOf(a.profile_id, a.rating_avg)
    );
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-32 pt-6">
      <BackHeader label="Categorías" to="/" />
      <h1 className="mb-1 mt-2 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">{specialtyLabel(specialtyId)}</h1>
      <Link to={`/categoria/${getSpecialty(specialtyId)?.category.id}/${specialtyId}/pedir`}>
        <Button className="mb-3 w-full">Pedir {specialtyLabel(specialtyId).toLowerCase()}</Button>
      </Link>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((f) => {
          const selected = activeFilters.includes(f);
          return (
            <button
              key={f}
              onClick={() => toggleFilter(f)}
              className={`shrink-0 rounded-pill border-2 px-3.5 py-2 font-tech text-base ${
                selected
                  ? "border-navy bg-navy text-cream dark:border-cream dark:bg-cream dark:text-navy"
                  : "border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex justify-end gap-2">
          <button
            onClick={() => setView("lista")}
            aria-pressed={view === "lista"}
            aria-label="Ver como lista"
            className={`flex h-[50px] w-[50px] items-center justify-center rounded-full text-2xl ${
              view === "lista" ? "bg-navy text-cream" : "bg-navy/10 text-navy/60 dark:bg-cream/10 dark:text-cream/60"
            }`}
          >
            <Icon name="list" />
          </button>
          <button
            onClick={() => setView("mapa")}
            aria-pressed={view === "mapa"}
            aria-label="Ver como mapa"
            className={`flex h-[50px] w-[50px] items-center justify-center rounded-full text-2xl ${
              view === "mapa" ? "bg-navy text-cream" : "bg-navy/10 text-navy/60 dark:bg-cream/10 dark:text-cream/60"
            }`}
          >
            <Icon name="map-2" />
          </button>
      </div>

      <section className="mt-4 space-y-2.5">
        {isLoading && <p className="font-tech text-sm text-navy/50 dark:text-cream/50">Buscando profesionales cerca tuyo...</p>}

        {!isLoading && view === "mapa" && visible.length > 0 && <ProvidersMap providers={visible} />}

        {error && (
          <p className="font-tech text-sm text-orange">
            No pudimos conectar con el backend todavía. Revisá tu .env de Supabase.
          </p>
        )}

        {providers?.length === 0 && (
          <div className="rounded-2xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark p-4 text-center">
            <p className="font-rounded font-bold text-navy dark:text-cream">No hay profesionales disponibles ahora</p>
            <p className="mt-1 font-tech text-sm text-navy/60 dark:text-cream/60">
              Probá agendar para más tarde o ampliar el radio de búsqueda.
            </p>
            <Button variant="neutral" className="mt-4">
              Agendar para más tarde
            </Button>
          </div>
        )}

        {view === "lista" && (
          <div className="grid grid-cols-2 gap-3">
            {visible.map((p) => (
              <ProviderCard key={p.profile_id} provider={p} />
            ))}
          </div>
        )}
      </section>

      <TabBar mode="client" />
    </div>
  );
}
