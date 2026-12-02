import { Link } from "react-router-dom";

// Círculo dentro de círculo (pedido de Natalia): un aro exterior suave y
// adentro el círculo sólido con la campana — más presencia que un
// círculo plano, a juego con el tamaño del avatar del header.
export function NotificationBell() {
  return (
    <Link
      to="/notificaciones"
      aria-label="Notificaciones"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy/10 dark:bg-cream/10"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent">
        <img src="/icons/campana.png" alt="" className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
