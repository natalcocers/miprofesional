import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { supabase } from "@/lib/supabaseClient";

// Preferencias sin respaldo en backend todavía (notificaciones, privacidad
// de ubicación) — se guardan localmente para que el toggle no se sienta
// roto mientras no haya columnas/API para esto. Modo oscuro es la única
// que sí es real (ver ThemeContext): controla la clase "dark" en <html>.
function useLocalToggle(key: string, initial: boolean) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored === null ? initial : stored === "true";
  });
  function set(next: boolean) {
    setValue(next);
    localStorage.setItem(key, String(next));
  }
  return [value, set] as const;
}

// Pantalla de cuenta del cliente — sin mockup propio todavía (mapa de UX
// sección 10 la lista como pendiente de diseñar). Se arma con lo mínimo
// para que la app sea navegable: datos de la cuenta, ubicación mostrada en
// el home, entrada a activar/ver el modo prestador, configuración y cerrar
// sesión.
export default function ClientProfile() {
  const { profile, guest, exitGuest, refreshProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [editingLocation, setEditingLocation] = useState(false);
  const [location, setLocation] = useState(profile?.location_label ?? "");
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useLocalToggle("promatch-pref-notifications", true);
  const [locationVisible, setLocationVisible] = useLocalToggle("promatch-pref-location-visible", true);

  async function handleLogout() {
    if (!window.confirm("¿Cerrar sesión?")) return;
    if (guest) exitGuest();
    else await supabase.auth.signOut();
    navigate("/bienvenida");
  }

  async function saveLocation() {
    if (!profile) return;
    setSaving(true);
    await supabase.from("profiles").update({ location_label: location || null }).eq("id", profile.id);
    await refreshProfile();
    setSaving(false);
    setEditingLocation(false);
  }

  function handleDeleteAccount() {
    if (window.confirm("¿Eliminar tu cuenta? Esta acción no se puede deshacer.")) {
      window.alert("Todavía no está disponible. Escribinos desde Ayuda y soporte y lo hacemos por vos.");
    }
  }

  return (
    <div className="min-h-screen bg-cream px-6 pb-36 pt-10 dark:bg-navy-dark">
      <h1 className="mb-4 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">Mi perfil</h1>

      <div className="flex items-center gap-3 rounded-2xl bg-[#052c7c] p-4">
        <div className="flex flex-col items-center gap-1">
          <Avatar name={profile?.full_name || "Invitado"} src={profile?.avatar_url} size="xl" />
          <button
            onClick={() => window.alert("Todavía no está disponible. Pronto vas a poder subir tu foto.")}
            className="font-tech text-[10px] text-[#bce1fc] underline"
          >
            Editar foto de perfil
          </button>
        </div>
        <div>
          <p className="font-caption text-sm font-bold text-cream">{profile?.full_name || "Invitado"}</p>
          <Badge tone={profile?.identity_verified ? "verified" : "neutral"} className="mt-1">
            {profile?.identity_verified ? "Identidad verificada" : "Identidad pendiente"}
          </Badge>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-[#052c7c] px-3 py-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-caption text-base text-cream">
            <Icon name="map-pin" className="text-cream" />
            Ubicación
          </span>
          {!editingLocation && (
            <button onClick={() => setEditingLocation(true)} className="font-tech text-xs text-[#bce1fc]">
              {profile?.location_label ? "Editar" : "Agregar"}
            </button>
          )}
        </div>
        {editingLocation ? (
          <div className="mt-2 flex gap-2">
            <input
              autoFocus
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej: Palermo, CABA"
              className="flex-1 rounded-lg border-2 border-cream/20 bg-transparent px-3 py-2 font-tech text-sm text-cream placeholder:text-cream/40"
            />
            <button
              onClick={saveLocation}
              disabled={saving}
              className="rounded-lg bg-orange px-3 font-rounded text-xs font-bold text-navy"
            >
              {saving ? "..." : "Guardar"}
            </button>
          </div>
        ) : (
          <p className="mt-1 font-tech text-xs text-cream/60">
            {profile?.location_label || "No configurada"}
          </p>
        )}
      </div>

      <Link to="/prestador/perfil">
        <div className="mt-3 flex items-center justify-between rounded-xl bg-[#052c7c] px-3 py-3">
          <span className="flex items-center gap-1.5 font-caption text-base text-cream">
            <Icon name="briefcase" className="text-cream" />
            {profile?.is_provider_active ? "Mi perfil profesional" : "Activar modo prestador"}
          </span>
          <Icon name="chevron-right" className="text-cream/40" />
        </div>
      </Link>

      <p className="mb-1 mt-6 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Configuración</p>
      <div className="divide-y divide-cream/10 rounded-xl bg-[#052c7c]">
        <div className="flex items-center justify-between px-3 py-3">
          <span className="flex items-center gap-1.5 font-caption text-base text-cream">
            <Icon name="moon" className="text-cream" />
            Modo oscuro
          </span>
          <Switch checked={theme === "dark"} onChange={toggleTheme} label="Modo oscuro" withCircleTransition />
        </div>

        <div className="flex items-center justify-between px-3 py-3">
          <span className="flex items-center gap-1.5 font-caption text-base text-cream">
            <Icon name="bell" className="text-cream" />
            Notificaciones
          </span>
          <Switch checked={notifications} onChange={setNotifications} label="Notificaciones" />
        </div>

        <div className="flex items-center justify-between px-3 py-3">
          <span className="flex items-center gap-1.5 font-caption text-base text-cream">
            <Icon name="map-pin" className="text-cream" />
            Ubicación visible para prestadores
          </span>
          <Switch checked={locationVisible} onChange={setLocationVisible} label="Ubicación visible para prestadores" />
        </div>

        <Link to="/ayuda" className="flex items-center justify-between px-3 py-3">
          <span className="flex items-center gap-1.5 font-caption text-base text-cream">
            <Icon name="help-circle" className="text-cream" />
            Ayuda y soporte
          </span>
          <Icon name="chevron-right" className="text-cream/40" />
        </Link>

        <Link to="/terminos" className="flex items-center justify-between px-3 py-3">
          <span className="flex items-center gap-1.5 font-caption text-base text-cream">
            <Icon name="file-text" className="text-cream" />
            Términos y política de privacidad
          </span>
          <Icon name="chevron-right" className="text-cream/40" />
        </Link>

        <button onClick={handleDeleteAccount} className="flex w-full items-center gap-1.5 px-3 py-3 text-left">
          <Icon name="trash" className="text-orange" />
          <span className="font-caption text-base text-orange">Eliminar cuenta</span>
        </button>
      </div>

      <button
        onClick={handleLogout}
        className="mt-6 w-full text-center font-tech text-sm text-navy/50 underline dark:text-cream/50"
      >
        Cerrar sesión
      </button>

      <TabBar mode="client" />
    </div>
  );
}
