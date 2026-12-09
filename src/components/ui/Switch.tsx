import type { MouseEvent } from "react";
import { useCircleTransition, CIRCLE_TRANSITION_DURATION_MS } from "@/context/CircleTransitionContext";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  // Modo oscuro (Profile.tsx) pide el mismo iris wipe que el cambio
  // cliente/prestador, para que el cambio de paleta quede tapado por el
  // círculo en vez de verse de golpe. El resto de los switches (Notificaciones,
  // Ubicación visible) no lo usan — no tiene sentido para un toggle que no
  // cambia nada visualmente en el resto de la pantalla.
  withCircleTransition?: boolean;
}

// Mismo patrón de track+knob que el toggle "Disponible ahora" del home
// prestador (src/pages/provider/Home.tsx) — reusado acá para Configuración.
// Vive siempre sobre la caja navy de Configuración (ver Profile.tsx), así
// que el track en estado apagado lleva un borde claro: sin él, un track
// navy sobre esa misma caja navy se vuelve invisible y el switch parece
// solo el circulito prendido flotando.
export function Switch({ checked, onChange, label, withCircleTransition }: SwitchProps) {
  const { trigger } = useCircleTransition();

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    if (!withCircleTransition) {
      onChange(!checked);
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      onChange(!checked);
      return;
    }
    trigger(e.clientX, e.clientY);
    setTimeout(() => onChange(!checked), CIRCLE_TRANSITION_DURATION_MS / 2);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={handleClick}
      className={`relative h-5 w-9 shrink-0 rounded-pill border transition-colors ${
        checked ? "border-accent bg-accent" : "border-cream/40 bg-cream/10"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-cream transition-all ${checked ? "right-0.5" : "left-0.5"}`}
      />
    </button>
  );
}
