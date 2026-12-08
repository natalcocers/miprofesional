import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { BackHeader } from "@/components/layout/BackHeader";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { useOwnProviderDetails, useActivateProviderMode, useUpdateBio, useUpdateWorkZone } from "@/hooks/useOwnProvider";
import { useSubscription } from "@/hooks/useSubscription";
import { useProviderGallery } from "@/hooks/useGallery";
import { supabase } from "@/lib/supabaseClient";

// Las 3 zonas de lanzamiento (ver mockProviders.ts) — se eligen de una
// lista en vez de texto libre, para no permitir zonas fuera de cobertura.
const WORK_ZONES = ["Palermo, CABA", "Belgrano, CABA", "Caballito, CABA"];
// "Horarios habituales" todavía no tiene tabla propia (ver comentario más
// abajo) — se guarda en localStorage como preferencia liviana, no como
// dato real del backend. Días (mini calendario semanal) + bloques del día,
// cada uno con un rango horario de texto libre opcional.
const WEEK_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const HOUR_BLOCKS = ["Mañana", "Tarde", "Noche", "Fines de semana"];
const GUEST_WORK_ZONE_KEY = "pm_guest_work_zone";
const GUEST_BIO_KEY = "pm_guest_bio";
const USUAL_HOURS_KEY = "pm_usual_hours";

interface UsualHours {
  days: string[];
  blocks: string[];
  ranges: Record<string, string>;
}

const EMPTY_USUAL_HOURS: UsualHours = { days: [], blocks: [], ranges: {} };

function readUsualHours(): UsualHours {
  const raw = localStorage.getItem(USUAL_HOURS_KEY);
  if (!raw) return EMPTY_USUAL_HOURS;
  try {
    return { ...EMPTY_USUAL_HOURS, ...JSON.parse(raw) };
  } catch {
    return EMPTY_USUAL_HOURS;
  }
}

function usualHoursLabel(hours: UsualHours): string {
  const parts: string[] = [];
  if (hours.days.length) parts.push(hours.days.join(", "));
  if (hours.blocks.length) {
    parts.push(hours.blocks.map((b) => (hours.ranges[b] ? `${b} (${hours.ranges[b]})` : b)).join(", "));
  }
  return parts.length ? parts.join(" · ") : "No configurado";
}

// Perfil profesional editable (mapa de UX 3.3, docs/promatch_perfil_prestador_editable_mockup.html).
// Separación clara entre lo editable y los estados de confianza de solo
// lectura. La edición inline de especialidades queda para una próxima
// pasada — acá se activa el modo prestador y se muestra todo con datos
// reales; "Horarios habituales" no tiene tabla propia todavía (solo
// bio/zona en provider_details), así que se guarda solo como preferencia
// local en vez de inventar una columna.
export default function ProviderProfile() {
  const { profile, refreshProfile, guest, exitGuest, activateGuestProviderMode } = useAuth();
  const navigate = useNavigate();
  const { data: details } = useOwnProviderDetails(profile?.id);
  const { data: subscription } = useSubscription(profile?.id);
  const { data: gallery } = useProviderGallery(profile?.id);
  const activate = useActivateProviderMode();
  const updateWorkZone = useUpdateWorkZone();
  const updateBio = useUpdateBio();
  const [bio, setBio] = useState("");
  const [workZone, setWorkZone] = useState("");

  const [guestWorkZone, setGuestWorkZone] = useState(() => localStorage.getItem(GUEST_WORK_ZONE_KEY) ?? "");
  const [guestBio, setGuestBio] = useState(() => localStorage.getItem(GUEST_BIO_KEY) ?? "");
  const [usualHours, setUsualHours] = useState<UsualHours>(readUsualHours);
  const [sheet, setSheet] = useState<"zona" | "horarios" | null>(null);
  const [draftZone, setDraftZone] = useState("");
  const [draftDays, setDraftDays] = useState<string[]>([]);
  const [draftBlocks, setDraftBlocks] = useState<string[]>([]);
  const [draftRanges, setDraftRanges] = useState<Record<string, string>>({});

  const isActive = profile?.is_provider_active;
  const currentWorkZone = guest ? guestWorkZone : details?.work_zone ?? "";
  const currentBio = guest ? guestBio : details?.bio ?? "";

  // Textarea editable de "Biografía" (sección propia, separada del resto
  // del perfil) — se resincroniza cuando cambia el valor guardado (ej. al
  // cargar provider_details), no solo al montar.
  const [bioDraft, setBioDraft] = useState(currentBio);
  useEffect(() => setBioDraft(currentBio), [currentBio]);

  function saveBio() {
    if (guest) {
      localStorage.setItem(GUEST_BIO_KEY, bioDraft);
      setGuestBio(bioDraft);
      return;
    }
    profile && updateBio.mutate({ profileId: profile.id, bio: bioDraft });
  }

  function openZonaSheet() {
    setDraftZone(currentWorkZone || WORK_ZONES[0]);
    setSheet("zona");
  }

  function openHorariosSheet() {
    setDraftDays(usualHours.days);
    setDraftBlocks(usualHours.blocks);
    setDraftRanges(usualHours.ranges);
    setSheet("horarios");
  }

  function toggleDraftDay(day: string) {
    setDraftDays((current) => (current.includes(day) ? current.filter((d) => d !== day) : [...current, day]));
  }

  function toggleDraftBlock(block: string) {
    setDraftBlocks((current) => (current.includes(block) ? current.filter((b) => b !== block) : [...current, block]));
  }

  async function saveZona() {
    if (guest) {
      localStorage.setItem(GUEST_WORK_ZONE_KEY, draftZone);
      setGuestWorkZone(draftZone);
    } else if (profile) {
      await updateWorkZone.mutateAsync({ profileId: profile.id, workZone: draftZone });
    }
    setSheet(null);
  }

  function saveHorarios() {
    const next: UsualHours = {
      days: draftDays,
      blocks: draftBlocks,
      ranges: Object.fromEntries(draftBlocks.map((b) => [b, draftRanges[b] ?? ""]))
    };
    localStorage.setItem(USUAL_HOURS_KEY, JSON.stringify(next));
    setUsualHours(next);
    setSheet(null);
  }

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
    if (!window.confirm("¿Cerrar sesión?")) return;
    if (guest) exitGuest();
    else await supabase.auth.signOut();
    navigate("/bienvenida");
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
            <div className="flex flex-col items-center gap-1">
              <Avatar name={profile.full_name} src={profile.avatar_url} size="xl" />
              <button
                onClick={() => window.alert("Todavía no está disponible. Pronto vas a poder subir tu foto.")}
                className="font-tech text-[10px] text-[#bce1fc] underline"
              >
                Editar foto de perfil
              </button>
            </div>
            <div className="flex-1">
              <p className="font-caption text-sm font-bold text-cream">{profile.full_name || "Invitado"}</p>
            </div>
          </div>

          <p className="mb-1 mt-6 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Biografía</p>
          <div className="rounded-xl bg-[#052c7c] p-3">
            <textarea
              placeholder="Contanos tu experiencia, para que los clientes te conozcan."
              value={bioDraft}
              onChange={(e) => setBioDraft(e.target.value)}
              rows={3}
              className="w-full rounded-xl border-2 border-cream/20 bg-transparent px-3 py-2 font-tech text-sm text-cream placeholder:text-cream/40"
            />
            {bioDraft !== currentBio && (
              <Button className="mt-2 w-full" onClick={saveBio} disabled={updateBio.isPending}>
                {updateBio.isPending ? "Guardando..." : "Guardar"}
              </Button>
            )}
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
            <button onClick={openZonaSheet} className="flex w-full items-center justify-between px-3 py-3">
              <span className="flex items-center gap-1.5 font-caption text-base text-cream">
                <Icon name="map-pin" className="text-cream" />
                Zona de trabajo
              </span>
              <span className="flex items-center gap-1 font-tech text-xs text-cream/60">
                {currentWorkZone || "No configurado"}
                <Icon name="chevron-right" className="text-cream/40" />
              </span>
            </button>

            <button onClick={openHorariosSheet} className="flex w-full items-center justify-between px-3 py-3">
              <span className="flex items-center gap-1.5 font-caption text-base text-cream">
                <Icon name="clock" className="text-cream" />
                Horarios habituales
              </span>
              <span className="flex items-center gap-1 font-tech text-xs text-cream/60">
                {usualHoursLabel(usualHours)}
                <Icon name="chevron-right" className="text-cream/40" />
              </span>
            </button>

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
          <button
            onClick={() => window.alert("Todavía no está disponible. Pronto vas a poder subir fotos de tus trabajos.")}
            className="mt-2 flex items-center gap-1.5 font-tech text-xs text-accent underline"
          >
            <Icon name="camera-plus" className="text-sm" />
            Adjuntá fotos de tus mejores trabajos
          </button>
        </>
      )}

      {sheet === "zona" && (
        <BottomSheet title="Zona de trabajo" onClose={() => setSheet(null)}>
          <div className="flex flex-wrap gap-2">
            {WORK_ZONES.map((zone) => (
              <button
                key={zone}
                onClick={() => setDraftZone(zone)}
                className={`rounded-pill px-3.5 py-2 font-tech text-xs ${
                  draftZone === zone
                    ? "bg-navy text-cream"
                    : "border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
                }`}
              >
                {zone}
              </button>
            ))}
          </div>
          <Button className="mt-6 w-full" onClick={saveZona} disabled={updateWorkZone.isPending}>
            {updateWorkZone.isPending ? "Guardando..." : "Guardar"}
          </Button>
        </BottomSheet>
      )}

      {sheet === "horarios" && (
        <BottomSheet title="Horarios habituales" onClose={() => setSheet(null)}>
          <p className="mb-2 font-tech text-xs text-navy/50 dark:text-cream/50">Días</p>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEK_DAYS.map((day) => {
              const selected = draftDays.includes(day);
              return (
                <button
                  key={day}
                  onClick={() => toggleDraftDay(day)}
                  className={`flex h-10 items-center justify-center rounded-full font-tech text-xs ${
                    selected
                      ? "bg-navy text-cream"
                      : "border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <p className="mb-2 mt-5 font-tech text-xs text-navy/50 dark:text-cream/50">Horarios</p>
          <div className="flex flex-wrap gap-2">
            {HOUR_BLOCKS.map((block) => {
              const selected = draftBlocks.includes(block);
              return (
                <button
                  key={block}
                  onClick={() => toggleDraftBlock(block)}
                  className={`rounded-pill px-3.5 py-2 font-tech text-xs ${
                    selected
                      ? "bg-navy text-cream"
                      : "border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
                  }`}
                >
                  {block}
                </button>
              );
            })}
          </div>

          {draftBlocks.length > 0 && (
            <div className="mt-3 space-y-2">
              {draftBlocks.map((block) => (
                <div key={block} className="flex items-center gap-2">
                  <span className="w-28 shrink-0 font-tech text-xs text-navy/60 dark:text-cream/60">{block}</span>
                  <input
                    value={draftRanges[block] ?? ""}
                    onChange={(e) => setDraftRanges((current) => ({ ...current, [block]: e.target.value }))}
                    placeholder="Ej: 9:00 a 13:00"
                    className="flex-1 rounded-xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark px-3 py-2 font-tech text-xs text-navy dark:text-cream placeholder:text-navy/30 dark:placeholder:text-cream/30"
                  />
                </div>
              ))}
            </div>
          )}

          <Button className="mt-6 w-full" onClick={saveHorarios}>
            Guardar
          </Button>
        </BottomSheet>
      )}

      <TabBar mode="provider" />
    </div>
  );
}
