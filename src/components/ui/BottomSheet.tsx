import type { ReactNode } from "react";

// Selector tipo "hoja inferior" (patrón estándar de apps mobile) para
// elegir entre opciones predefinidas — usado en Zona de trabajo y
// Horarios habituales del perfil del prestador.
export function BottomSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-dark/50" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-3xl bg-cream dark:bg-navy-dark p-6 pb-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-pill bg-navy/20 dark:bg-cream/20" />
        <p className="mb-4 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">{title}</p>
        {children}
      </div>
    </div>
  );
}
