import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import guestAvatar from "@/assets/avatars/guest.png";
import type { Profile } from "@/types/database";

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  guest: boolean;
  guestAvailableNow: boolean;
  enterAsGuest: () => void;
  exitGuest: () => void;
  activateGuestProviderMode: () => void;
  toggleGuestAvailability: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Modo invitado: entra sin pasar por Supabase (pedido de Natalia mientras
// el proyecto de Supabase está pausado/caído). No hay sesión real, pero sí
// un profile local mínimo (ver GUEST_PROFILE) para que "Activar modo
// prestador" y las pantallas de prestador funcionen sin backend — full_name
// vacío a propósito, así el saludo del home cae a "hola de nuevo" en vez
// de mostrar un nombre inventado; location_label sí lleva un valor de
// ejemplo para que el home y mi perfil no se vean vacíos.
const GUEST_KEY = "pm_guest";
const GUEST_PROVIDER_KEY = "pm_guest_provider_active";
const GUEST_AVAILABLE_KEY = "pm_guest_available_now";
export const GUEST_PROFILE_ID = "guest";

function buildGuestProfile(isProviderActive: boolean): Profile {
  return {
    id: GUEST_PROFILE_ID,
    full_name: "",
    avatar_url: guestAvatar,
    phone: null,
    location_label: "Palermo, CABA",
    identity_verified: true,
    is_provider_active: isProviderActive,
    fiscal_status: "aprobado",
    created_at: "",
    updated_at: ""
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [guest, setGuest] = useState(() => localStorage.getItem(GUEST_KEY) === "1");
  const [guestProviderActive, setGuestProviderActive] = useState(
    () => localStorage.getItem(GUEST_PROVIDER_KEY) === "1"
  );
  const [guestAvailableNow, setGuestAvailableNow] = useState(
    () => localStorage.getItem(GUEST_AVAILABLE_KEY) === "1"
  );

  function enterAsGuest() {
    localStorage.setItem(GUEST_KEY, "1");
    setGuest(true);
  }

  // "Cerrar sesión" en modo invitado no tiene sesión real que cerrar (ver
  // nota de más arriba) — sin esto, el invitado volvía a caer en la misma
  // pantalla en vez de volver a la de bienvenida para poder reingresar.
  function exitGuest() {
    localStorage.removeItem(GUEST_KEY);
    localStorage.removeItem(GUEST_PROVIDER_KEY);
    localStorage.removeItem(GUEST_AVAILABLE_KEY);
    setGuest(false);
    setGuestProviderActive(false);
    setGuestAvailableNow(false);
  }

  function activateGuestProviderMode() {
    localStorage.setItem(GUEST_PROVIDER_KEY, "1");
    setGuestProviderActive(true);
  }

  function toggleGuestAvailability() {
    const next = !guestAvailableNow;
    localStorage.setItem(GUEST_AVAILABLE_KEY, next ? "1" : "0");
    setGuestAvailableNow(next);
  }

  async function loadProfile(userId: string) {
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
    setProfile(data as Profile | null);
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) await loadProfile(data.session.user.id);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) loadProfile(newSession.user.id);
      else setProfile(null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function refreshProfile() {
    if (session) await loadProfile(session.user.id);
  }

  const effectiveProfile = guest ? buildGuestProfile(guestProviderActive) : profile;

  return (
    <AuthContext.Provider
      value={{
        session,
        profile: effectiveProfile,
        loading,
        guest,
        guestAvailableNow,
        enterAsGuest,
        exitGuest,
        activateGuestProviderMode,
        toggleGuestAvailability,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
