import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import { useCircleTransition, CIRCLE_TRANSITION_DURATION_MS } from "@/context/CircleTransitionContext";

// Switch de rol cliente/prestador (mapa de UX, arquitectura general y
// mockup de home prestador): solo tiene sentido para quien ya activó el
// modo prestador — se muestra en el header de ambos homes en ese caso,
// aparte de la campana (ver NotificationBell), no fusionado con ella.
// La píldora interna (el relleno accent) se desliza entre los dos
// tramos según cuál está seleccionado, en vez de prender/apagar cada
// botón por separado — pedido explícito de Natalia.
const SEGMENT_WIDTH = 68;

export function RoleSwitch({ active }: { active: "client" | "provider" }) {
  const navigate = useNavigate();
  const { trigger } = useCircleTransition();

  function switchTo(role: "client" | "provider", e: MouseEvent) {
    if (role === active) return;
    const to = role === "client" ? "/" : "/prestador";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      navigate(to);
      return;
    }

    trigger(e.clientX, e.clientY);
    // Navega recién cuando el círculo tapa toda la pantalla (mitad de la
    // animación, ver pm-circle-reveal en index.css) — el cambio de ruta
    // queda oculto detrás.
    setTimeout(() => navigate(to), CIRCLE_TRANSITION_DURATION_MS / 2);
  }

  return (
    <div className="relative flex h-10 items-center rounded-pill bg-navy p-1" style={{ width: SEGMENT_WIDTH * 2 + 8 }}>
      <div
        className="absolute inset-y-1 left-1 rounded-pill bg-accent transition-transform duration-200 ease-out"
        style={{ width: SEGMENT_WIDTH, transform: active === "provider" ? `translateX(${SEGMENT_WIDTH}px)` : "translateX(0)" }}
      />
      <button
        onClick={(e) => switchTo("client", e)}
        style={{ width: SEGMENT_WIDTH }}
        className={clsx("relative z-10 font-rounded text-[11px] font-bold", active === "client" ? "text-cream" : "text-accent/60")}
      >
        Cliente
      </button>
      <button
        onClick={(e) => switchTo("provider", e)}
        style={{ width: SEGMENT_WIDTH }}
        className={clsx(
          "relative z-10 font-rounded text-[11px] font-bold",
          active === "provider" ? "text-cream" : "text-accent/60"
        )}
      >
        Prestador
      </button>
    </div>
  );
}
