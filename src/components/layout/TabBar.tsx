import { NavLink } from "react-router-dom";
import clsx from "clsx";
import { Icon } from "@/components/ui/Icon";
import homeIcon from "@/assets/icons/home.png";
import lupaIcon from "@/assets/icons/lupa.png";
import corazonIcon from "@/assets/icons/corazon.png";
import chatsIcon from "@/assets/icons/chats.png";
import usuarioIcon from "@/assets/icons/usuario.png";

interface Tab {
  to: string;
  label: string;
  icon: string;
}

// Set de íconos redondeados que trajo Natalia (ver imgs/) para esta
// barra — reemplaza al de Tabler solo donde hay reemplazo (Solicitudes
// y Calendario, del lado prestador, siguen con el de Tabler). Importados
// como módulo (no como string suelto) para que Vite les aplique el
// "base" correcto — ver src/pages/client/Home.tsx para el porqué.
const TAB_IMAGES: Record<string, string> = {
  "home-2": homeIcon,
  search: lupaIcon,
  heart: corazonIcon,
  message: chatsIcon,
  user: usuarioIcon
};

// Íconos y orden tomados 1:1 de los mockups de home cliente/prestador
// (docs/promatch_home_*_mockup.html): tab bar sin texto, solo ícono,
// activo en cream, inactivo en gris. Píldora flotante #070d34 fija en
// los dos modos (pedido explícito de Natalia) — ya no sigue el fondo
// cream/navy-dark del toggle de modo oscuro.
const clientTabs: Tab[] = [
  { to: "/", label: "Inicio", icon: "home-2" },
  { to: "/buscar", label: "Buscar", icon: "search" },
  { to: "/favoritos", label: "Favoritos", icon: "heart" },
  { to: "/mensajes", label: "Mensajes", icon: "message" },
  { to: "/perfil", label: "Perfil", icon: "user" }
];

const providerTabs: Tab[] = [
  { to: "/prestador", label: "Inicio", icon: "home-2" },
  { to: "/prestador/solicitudes", label: "Solicitudes", icon: "list-details" },
  { to: "/prestador/calendario", label: "Calendario", icon: "calendar" },
  { to: "/prestador/mensajes", label: "Mensajes", icon: "message" },
  { to: "/prestador/perfil", label: "Perfil", icon: "user" }
];

export function TabBar({ mode }: { mode: "client" | "provider" }) {
  const tabs = mode === "client" ? clientTabs : providerTabs;

  return (
    <nav className="fixed inset-x-6 bottom-6 z-20 rounded-pill bg-[#070d34]">
      <ul className="mx-auto flex max-w-md items-center justify-around px-4 py-3">
        {tabs.map((tab) => (
          <li key={tab.to}>
            <NavLink
              to={tab.to}
              end
              aria-label={tab.label}
              className={({ isActive }) =>
                clsx(
                  "flex items-center justify-center p-2 text-4xl transition duration-150 active:scale-90",
                  isActive ? "text-cream" : "text-cream/30"
                )
              }
            >
              {({ isActive }) =>
                TAB_IMAGES[tab.icon] ? (
                  <img
                    src={TAB_IMAGES[tab.icon]}
                    alt=""
                    className={clsx("h-[50px] w-[50px] transition-opacity duration-150", !isActive && "opacity-30")}
                  />
                ) : (
                  <Icon name={tab.icon} />
                )
              }
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
