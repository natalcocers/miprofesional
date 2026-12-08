import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/context/AuthContext";
import { useCreateServiceRequest } from "@/hooks/useServiceRequests";
import { categoryLabel, getSpecialty, specialtyLabel } from "@/lib/catalog";
import { TIME_SLOTS } from "@/lib/mockAvailability";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

type Step = "formulario" | "modalidad" | "agenda";

// Formulario → ¿Ahora o agendado? → (agenda si es "Agendado") → esperando
// postulaciones (mapa de UX 2.5/2.6, reescrito para el modelo de
// postulaciones: el pedido se publica sin elegir profesional — provider_id
// null — y el cliente recién elige con quién seguir cuando compara a los
// que se postulan, en Searching.tsx). El orden sigue al informe del
// proyecto: primero el servicio/problema/ubicación, y recién al final la
// urgencia — antes era al revés. Por eso "agendado" ya no salta directo al
// chat: también espera postulantes, igual que "ahora".
export default function ClientContact() {
  const { specialtyId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);

  const reasonChips = getSpecialty(specialtyId)?.specialty.reasonChips ?? [];

  const [step, setStep] = useState<Step>("formulario");
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [otherSelected, setOtherSelected] = useState(false);
  const [otherReason, setOtherReason] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(() => profile?.location_label ?? "");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const createRequest = useCreateServiceRequest();

  const today = startOfDay(new Date());

  // Tira horizontal de los próximos 30 días (referencia visual de Natalia)
  // en vez de un calendario de mes completo — menos scroll vertical y el
  // día de hoy siempre visible al entrar.
  const upcomingDays = useMemo(
    () => Array.from({ length: 30 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)),
    [today]
  );

  function toggleChip(chip: string) {
    setSelectedChips((current) => (current.includes(chip) ? current.filter((c) => c !== chip) : [...current, chip]));
  }

  async function handleSubmit(submitMode: "ahora" | "agendado") {
    if (!profile || !specialtyId) return;

    const chips = otherSelected && otherReason ? [...selectedChips, otherReason] : selectedChips;
    const pad = (n: number) => String(n).padStart(2, "0");
    const scheduledFor =
      submitMode === "agendado" && selectedDate && selectedTime
        ? `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth() + 1)}-${pad(selectedDate.getDate())}T${selectedTime}:00`
        : undefined;

    const request = await createRequest.mutateAsync({
      clientId: profile.id,
      specialty: specialtyId,
      reasonChips: chips,
      description: description || undefined,
      locationLabel: location || undefined,
      mode: submitMode,
      scheduledFor
    });

    navigate(`/solicitud/${request.id}/buscando`);
  }

  if (step === "formulario") {
    return (
      <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pt-10 pb-10">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-navy dark:text-cream">
          <Icon name="chevron-left" className="text-base" />
          <span className="font-tech text-xs text-navy/60 dark:text-cream/60">
            {categoryLabel(specialtyId)} · {specialtyLabel(specialtyId)}
          </span>
        </button>
        <h1 className="mb-4 mt-1 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">¿Qué necesitás?</h1>

        <div className="flex flex-wrap gap-2">
          {reasonChips.map((chip) => {
            const selected = selectedChips.includes(chip);
            return (
              <button
                key={chip}
                onClick={() => toggleChip(chip)}
                className={`rounded-pill px-3.5 py-2 font-tech text-xs ${
                  selected ? "bg-navy text-cream" : "border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
                }`}
              >
                {chip}
              </button>
            );
          })}
          <button
            onClick={() => setOtherSelected((v) => !v)}
            className={`rounded-pill px-3.5 py-2 font-tech text-xs ${
              otherSelected ? "bg-navy text-cream" : "border-2 border-dashed border-navy/30 dark:border-cream/30 bg-cream dark:bg-navy-dark text-navy/60 dark:text-cream/60"
            }`}
          >
            Otro
          </button>
        </div>

        {otherSelected && (
          <input
            autoFocus
            placeholder="Contanos qué necesitás"
            value={otherReason}
            onChange={(e) => setOtherReason(e.target.value)}
            className="mt-3 w-full rounded-xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark px-4 py-3 font-tech text-sm text-navy dark:text-cream"
          />
        )}

        <p className="mb-2 mt-4 font-tech text-xs text-navy/50 dark:text-cream/50">Contanos algo más (opcional)</p>
        <textarea
          placeholder="Se rompió la canilla de la cocina y pierde agua sin parar..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark px-4 py-3 font-tech text-sm text-navy dark:text-cream placeholder:text-navy/30 dark:placeholder:text-cream/30"
        />

        <button
          onClick={() => fileInput.current?.click()}
          className="mt-4 flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed border-navy/30 dark:border-cream/30 bg-cream dark:bg-navy-dark py-3.5"
        >
          <Icon name="camera-plus" className="text-lg text-navy/60 dark:text-cream/60" />
          <span className="font-tech text-xs text-navy/60 dark:text-cream/60">{photoName ?? "Agregar foto (opcional)"}</span>
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => setPhotoName(e.target.files?.[0]?.name ?? null)}
        />

        <p className="mb-2 mt-4 font-tech text-xs text-navy/50 dark:text-cream/50">Tu ubicación</p>
        <input
          placeholder="Barrio o dirección"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full rounded-xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark px-4 py-3 font-tech text-sm text-navy dark:text-cream placeholder:text-navy/30 dark:placeholder:text-cream/30"
        />

        <Button
          className="mt-6 w-full"
          disabled={(selectedChips.length === 0 && !otherReason) || !location.trim()}
          onClick={() => setStep("modalidad")}
        >
          Continuar
        </Button>
      </div>
    );
  }

  if (step === "modalidad") {
    return (
      <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pt-10">
        <button onClick={() => setStep("formulario")} className="flex items-center gap-2 text-navy dark:text-cream">
          <Icon name="chevron-left" className="text-base" />
          <span className="font-tech text-xs text-navy/60 dark:text-cream/60">Volver al pedido</span>
        </button>
        <h1 className="mb-4 mt-2 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">¿Ahora o agendado?</h1>
        <div className="space-y-3">
          <button
            onClick={() => handleSubmit("ahora")}
            disabled={createRequest.isPending}
            className="w-full rounded-2xl bg-[#052c7c] p-5 text-left"
          >
            <p className="font-logo text-2xl font-normal text-cream">Ahora</p>
            <p className="font-tech text-sm text-cream/60">
              {createRequest.isPending ? "Enviando..." : "Necesito que alguien venga lo antes posible."}
            </p>
          </button>
          <button
            onClick={() => setStep("agenda")}
            className="w-full rounded-2xl bg-[#052c7c] p-5 text-left"
          >
            <p className="font-logo text-2xl font-normal text-cream">Agendado</p>
            <p className="font-tech text-sm text-cream/60">Puedo coordinar un día y horario.</p>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-10 pt-10">
      <button onClick={() => setStep("modalidad")} className="flex items-center gap-2 text-navy dark:text-cream">
        <Icon name="chevron-left" className="text-base" />
        <span className="font-tech text-xs text-navy/60 dark:text-cream/60">Volver</span>
      </button>

      <h1 className="mb-1 mt-2 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Selecciona el día</h1>
      <p className="font-tech text-xs text-navy/50 dark:text-cream/50">
        Elegí el día y horario que te queden cómodos — recién cuando elijas con quién seguir, ese profesional confirma.
      </p>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {upcomingDays.map((day) => {
          const available = day.getDay() !== 0;
          const isSelected = selectedDate && day.getTime() === selectedDate.getTime();
          const weekday = day.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", "");

          return (
            <button
              key={day.toISOString()}
              disabled={!available}
              onClick={() => {
                setSelectedDate(day);
                setSelectedTime(null);
              }}
              className={`flex w-14 shrink-0 flex-col items-center gap-0.5 rounded-2xl py-3 ${
                isSelected ? "bg-navy" : available ? "bg-navy/10 dark:bg-cream/10" : ""
              }`}
            >
              <span
                className={`font-rounded text-lg font-bold ${
                  isSelected
                    ? "text-cream"
                    : available
                      ? "text-navy dark:text-cream"
                      : "text-navy/25 line-through dark:text-cream/25"
                }`}
              >
                {day.getDate()}
              </span>
              <span
                className={`font-tech text-[10px] uppercase ${
                  isSelected ? "text-cream/70" : available ? "text-navy/50 dark:text-cream/50" : "text-navy/25 dark:text-cream/25"
                }`}
              >
                {weekday}
              </span>
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <>
          <p className="mb-2 mt-5 font-tech text-xs text-navy/50 dark:text-cream/50">
            Horarios el {selectedDate.getDate()} de{" "}
            {selectedDate.toLocaleDateString("es-AR", { month: "long" })}
          </p>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((time) => (
              <button
                key={time}
                onClick={() => setSelectedTime(time)}
                className={`rounded-pill px-3.5 py-2 font-tech text-xs ${
                  selectedTime === time
                    ? "bg-navy text-cream"
                    : "border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
                }`}
              >
                {time}
              </button>
            ))}
          </div>
        </>
      )}

      <Button
        className="mt-6 w-full"
        disabled={!selectedDate || !selectedTime || createRequest.isPending}
        onClick={() => handleSubmit("agendado")}
      >
        {createRequest.isPending ? "Enviando..." : "Confirmar pedido"}
      </Button>
    </div>
  );
}
