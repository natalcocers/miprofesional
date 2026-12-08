import { Link } from "react-router-dom";
import campanaIcon from "@/assets/icons/campana.png";

// Círculo dentro de círculo (pedido de Natalia): un aro exterior suave y
// adentro el círculo sólido con la campana — más presencia que un
// círculo plano, a juego con el tamaño del avatar del header. El numerito
// naranja (pedido de Natalia, ej. solicitudes nuevas del prestador) sigue
// la convención estándar de notificaciones: círculo arriba a la derecha,
// "9+" si hay demasiadas para no romper el layout.
export function NotificationBell({ count }: { count?: number }) {
  return (
    <Link
      to="/notificaciones"
      aria-label="Notificaciones"
      className="relative flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-navy/10 dark:bg-cream/10"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent">
        <img src={campanaIcon} alt="" className="h-10 w-10" />
      </span>
      {!!count && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange px-1 font-tech text-[11px] font-bold text-navy">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
