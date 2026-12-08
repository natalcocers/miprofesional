import { useState } from "react";
import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { BackHeader } from "@/components/layout/BackHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { useOwnProviderDetails, useActivateProviderMode } from "@/hooks/useOwnProvider";
import { useSubscription } from "@/hooks/useSubscription";
import { useProviderGallery } from "@/hooks/useGallery";
import { supabase } from "@/lib/supabaseClient";

// Perfil profesional editable (mapa de UX 3.3, docs/promatch_perfil_prestador_editable_mockup.html).
// Separación clara entre lo editable y los estados de confianza de solo
// lectura. La edición inline de especialidades/zona/horarios queda para
// una próxima pasada — acá se activa el modo prestador y se muestra todo
// con datos reales; "Horarios habituales" no tiene tabla propia todavía
// (solo bio/zona en provider_details), así que se marca honestamente sin
// dato en vez de inventar un horario.
export default function ProviderProfile() {
  const { profile, refreshProfile, guest, activateGuestProviderMode } = useAuth();
  const { data: details } = useOwnProviderDetails(profile?.id);
  const { data: subscription } = useSubscription(profile?.id);
  const { data: gallery } = useProviderGallery(profile?.id);
  const activate = useActivateProviderMode();
  const [bio, setBio] = useState("");
  const [workZone, setWorkZone] = useState("");

  const isActive = profile?.is_provider_active;

  async function handleActivate() {
    if (!profile) return;
    // El invitado no tiene fila en Supabase para activar (ver
    // AuthContext.tsx) — pedido de Natalia: que se pueda ver la pantalla
    // de prestador activo sin pasar por el formulario ni el backend.
    if (guest) {
      activateGuestProviderMode();
      return;
    }
    await activate.mutateAsync({ profileId: profile.id, specialties: ["plomeria"], bio, workZone });
    await refreshProfile();
  }

  async function handleLogout() {
    if (window.confirm("¿Cerrar sesión?")) await supabase.auth.signOut();
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-24 pt-10">
      {/* Antes de activar es un sub-paso (se llega acá desde "Activar modo
          prestador" en el perfil de cliente), así que necesita flecha para
          volver — una vez activo pasa a ser una pestaña de nivel superior,
          como Mensajes o Mi perfil del lado cliente, que tampoco la tienen. */}
      {!isActive && <BackHeader label="Perfil" to="/perfil" />}
      <div className="mt-2 flex items-center justify-between">
        <h1 className="font-logo text-4xl font-normal text-[#070f33] dark:text-cream">Mi perfil profesional</h1>
        <button onClick={handleLogout} aria-label="Más opciones">
          <Icon name="dots" className="text-navy/50 dark:text-cream/50" />
        </button>
      </div>

      {!isActive ? (
        <div className="mt-6 rounded-2xl bg-[#052c7c] p-4">
          <h2 className="font-rounded font-bold text-cream">Activar modo prestador</h2>
          <p className="mt-1 font-tech text-sm text-cream/60">
            Especialidad: Plomería (categoría Hogar) — la única disponible en este MVP.
          </p>
          <p className="mt-2 flex items-center gap-1.5 font-tech text-xs text-green-functional">
            <Icon name="gift" className="text-sm" />
            Es gratis hasta que consigas tu primer trabajo por la app.
          </p>
          <textarea
            placeholder="Contanos tu experiencia"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="mt-3 w-full rounded-xl border-2 border-cream/20 bg-transparent px-4 py-3 font-tech text-sm text-cream placeholder:text-cream/40"
          />
          <input
            placeholder="Zona de trabajo"
            value={workZone}
            onChange={(e) => setWorkZone(e.target.value)}
            className="mt-3 w-full rounded-xl border-2 border-cream/20 bg-transparent px-4 py-3 font-tech text-sm text-cream placeholder:text-cream/40"
          />
          <Button className="mt-4 w-full" onClick={handleActivate} disabled={activate.isPending}>
            {activate.isPending ? "Activando..." : "Activar modo prestador"}
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#052c7c] p-4">
            <Avatar name={profile.full_name} src={profile.avatar_url} size="xl" />
            <div className="flex-1">
              <p className="font-caption text-sm font-bold text-cream">{profile.full_name}</p>
              <p className="font-tech text-xs text-cream/60">{details?.bio ? "Prestador activo" : "Completá tu perfil"}</p>
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-[#052c7c] px-3 py-1">
            <div className="flex items-center justify-between py-2">
              <span className="flex flex-col">
                <span className="flex items-center gap-1.5 font-caption text-base text-cream">
                  <Icon name="fingerprint" className="text-sm text-green-functional" />
                  Identidad verificada
                </span>
                <span className="ml-5 font-tech text-[10px] text-cream/50">Validado con RENAPER</span>
              </span>
              {profile.identity_verified ? (
                <Icon name="check" className="text-sm text-green-functional" />
              ) : (
                <Badge tone="warning">Pendiente</Badge>
              )}
            </div>
            <div className="h-px bg-cream/10" />
            <div className="flex items-center justify-between py-2">
              <span className="flex flex-col">
                <span className="flex items-center gap-1.5 font-caption text-base text-cream">
                  <Icon name="file-invoice" className="text-sm text-amber-700" />
                  Situación fiscal
                </span>
                <span className="ml-5 font-tech text-[10px] text-cream/50">Validado con ARCA</span>
              </span>
              {profile.fiscal_status === "aprobado" ? (
                <Icon name="check" className="text-sm text-green-functional" />
              ) : (
                <Badge tone="warning">{profile.fiscal_status === "en_revision" ? "En revisión" : "Pendiente"}</Badge>
              )}
            </div>
          </div>

          <p className="mb-1 mt-6 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Especialidades</p>
          <div className="flex flex-wrap gap-1.5">
            {details?.specialties?.map((s) => (
              <span key={s} className="rounded-pill bg-navy px-3 py-1.5 font-tech text-xs capitalize text-cream">
                {s}
              </span>
            ))}
          </div>

          <div className="mt-3 divide-y divide-cream/10 rounded-xl bg-[#052c7c]">
            <div className="flex items-center justify-between px-3 py-3">
              <span className="flex items-center gap-1.5 font-caption text-base text-cream">
                <Icon name="map-pin" className="text-cream" />
                Zona de trabajo
              </span>
              <span className="font-tech text-xs text-cream/60">{details?.work_zone || "No configurado"}</span>
            </div>

            <div className="flex items-center justify-between px-3 py-3">
              <span className="flex items-center gap-1.5 font-caption text-base text-cream">
                <Icon name="clock" className="text-cream" />
                Horarios habituales
              </span>
              <span className="font-tech text-xs text-cream/60">No configurado</span>
            </div>

            <Link to="/prestador/suscripcion" className="flex items-center justify-between px-3 py-3">
              <span className="flex items-center gap-1.5 font-caption text-base text-cream">
                <Icon name="credit-card" className="text-cream" />
                Suscripción
              </span>
              <span className="font-tech text-xs text-cream/60">
                {subscription ? (subscription.status === "activa" ? "Activa" : subscription.status.replace("_", " ")) : "Sin activar"}
              </span>
            </Link>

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
          </div>

          <p className="mb-1 mt-6 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Trabajos realizados</p>
          <div className="flex gap-2">
            {gallery?.map((item) => (
              <img key={item.id} src={item.image_url} alt="" className="h-[60px] w-[60px] rounded-lg object-cover" />
            ))}
            {!gallery?.length && (
              <p className="font-tech text-xs text-navy/40 dark:text-cream/40">Todavía no subiste fotos de trabajos.</p>
            )}
          </div>
        </>
      )}

      <TabBar mode="provider" />
    </div>
  );
}
