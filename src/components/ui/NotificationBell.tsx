import { Link } from "react-router-dom";
import campanaIcon from "@/assets/icons/campana.png";

// Círculo dentro de círculo (pedido de Natalia): un aro exterior suave y
// adentro el círculo sólido con la campana — más presencia que un
// círculo plano, a juego con el tamaño del avatar del header.
export function NotificationBell() {
  return (
    <Link
      to="/notificaciones"
      aria-label="Notificaciones"
      className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-navy/10 dark:bg-cream/10"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent">
        <img src={campanaIcon} alt="" className="h-10 w-10" />
      </span>
    </Link>
  );
}
