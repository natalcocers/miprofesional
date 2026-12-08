import { useEffect, useState } from "react";
import { TabBar } from "@/components/layout/TabBar";
import { ProviderCard } from "@/components/ui/ProviderCard";
import { useSearchProviders } from "@/hooks/useProviders";
import lupaIcon from "@/assets/icons/lupa.png";

const TRUST_PHRASE = "Tu hogar en manos de profesionales de confianza.";

// Efecto de máquina de escribir para la frase de confianza — se revela
// letra por letra cada vez que se entra a esta pantalla (pedido de Natalia).
function useTypewriter(text: string, speedMs = 35) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    setShown("");
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speedMs);
    return () => clearInterval(id);
  }, [text, speedMs]);

  return shown;
}

// Tab "Buscar" del home cliente (ícono de lupa en la barra inferior,
// docs/promatch_home_cliente_mockup.html) — búsqueda libre por nombre de
// profesional entre los ya aprobados.
export default function Search() {
  const [query, setQuery] = useState("");
  const { data: results, isLoading } = useSearchProviders(query);
  const typedPhrase = useTypewriter(TRUST_PHRASE);

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-24 pt-10">
      <h1 className="font-logo text-4xl font-normal text-[#070f33] dark:text-cream">¿Ya conocés a un profesional?</h1>
      <p className="mb-4 mt-1 font-tech text-xs text-navy/50 dark:text-cream/50">Buscalo y mirá su perfil y reseñas.</p>
      <div className="flex items-center gap-3 rounded-pill bg-gradient-to-r from-[#052c7c] to-[#052361] px-4 py-2">
        <img src={lupaIcon} alt="" className="h-[50px] w-[50px] shrink-0" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre"
          className="flex-1 bg-transparent font-tech text-base text-cream placeholder:text-cream/60 focus:outline-none"
        />
      </div>

      <div className="mt-4 space-y-2">
        {query.trim().length <= 1 && (
          <p className="text-center font-tech text-sm text-navy/40 dark:text-cream/40">Escribí al menos 2 letras para buscar.</p>
        )}
        {isLoading && <p className="font-tech text-sm text-navy/40 dark:text-cream/40">Buscando...</p>}
        {!isLoading && query.trim().length > 1 && !results?.length && (
          <p className="text-center font-tech text-sm text-navy/40 dark:text-cream/40">No encontramos profesionales con ese nombre.</p>
        )}
        {!!results?.length && (
          <div className="grid grid-cols-2 gap-3">
            {results.map((p) => (
              <ProviderCard key={p.profile_id} provider={p} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 rounded-2xl bg-[#327af3] p-5">
        <p className="font-logo text-2xl font-normal leading-tight text-[#052c7c]">
          {typedPhrase}
          {typedPhrase.length < TRUST_PHRASE.length && <span className="animate-pulse">|</span>}
        </p>
      </div>

      <TabBar mode="client" />
    </div>
  );
}
