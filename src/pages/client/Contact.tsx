import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/context/AuthContext";
import { useCreateServiceRequest } from "@/hooks/useServiceRequests";
import { useCreateConversation } from "@/hooks/useConversation";
import { useProvider } from "@/hooks/useProviders";
import { categoryLabel, getSpecialty, specialtyLabel } from "@/lib/catalog";
import { isDayAvailable, slotsForDay } from "@/lib/mockAvailability";

const dayLabels = ["D", "L", "M", "M", "J", "V", "S"];

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

type Step = "modalidad" | "formulario" | "agenda";

// Contacto → formulario → (agenda si es "Agendado") → chat/espera (mapa de
// UX 2.5). Al confirmar, crea el service_request y su conversación. En
// "Ahora" el cliente pasa primero por la pantalla de búsqueda (2.6); en
// "Agendado" va directo al chat con el pedido ya armado.
export default function ClientContact() {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { data: provider } = useProvider(providerId);
  const fileInput = useRef<HTMLInputElement>(null);

  const specialtyId = provider?.specialties[0];
  const reasonChips = getSpecialty(specialtyId)?.specialty.reasonChips ?? [];

  const [step, setStep] = useState<Step>("modalidad");
  const [mode, setMode] = useState<"ahora" | "agendado">("ahora");
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [otherSelected, setOtherSelected] = useState(false);
  const [otherReason, setOtherReason] = useState("");
  const [description, setDescription] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [viewDate, setViewDate] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const createRequest = useCreateServiceRequest();
  const createConversation = useCreateConversation();

  const today = startOfDay(new Date());

  const monthCells = useMemo(() => {
    const firstWeekday = viewDate.getDay();
    const totalDays = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
    const cells: (Date | null)[] = Array.from({ length: firstWeekday }, () => null);
    for (let d = 1; d <= totalDays; d++) cells.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), d));
    return cells;
  }, [viewDate]);

  const slots = selectedDate && providerId ? slotsForDay(providerId, selectedDate) : [];

  function toggleChip(chip: string) {
    setSelectedChips((current) => (current.includes(chip) ? current.filter((c) => c !== chip) : [...current, chip]));
  }

  async function handleSubmit() {
    if (!profile || !providerId) return;

    const chips = otherSelected && otherReason ? [...selectedChips, otherReason] : selectedChips;
    const pad = (n: number) => String(n).padStart(2, "0");
    const scheduledFor =
      mode === "agendado" && selectedDate && selectedTime
        ? `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth() + 1)}-${pad(selectedDate.getDate())}T${selectedTime}:00`
        : undefined;

    const request = await createRequest.mutateAsync({
      clientId: profile.id,
      providerId,
      specialty: specialtyId ?? "plomeria",
      reasonChips: chips,
      description: description || undefined,
      mode,
      scheduledFor
    });

    const conversation = await createConversation.mutateAsync({
      serviceRequestId: request.id,
      clientId: profile.id,
      providerId
    });

    if (mode === "ahora") {
      navigate(`/solicitud/${request.id}/buscando?conversation=${conversation.id}`);
    } else {
      navigate(`/chat/${conversation.id}?request=${request.id}`);
    }
  }

  if (step === "modalidad") {
    return (
      <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pt-10">
        <h1 className="font-logo text-4xl font-normal text-[#070f33] dark:text-cream">¿Ahora o agendado?</h1>
        <div className="mt-6 space-y-3">
          <button
            onClick={() => {
              setMode("ahora");
              setStep("formulario");
            }}
            className="w-full rounded-2xl bg-[#052c7c] p-5 text-left transition duration-150 active:scale-[0.98]"
          >
            <p className="font-logo text-2xl font-normal text-cream">Ahora</p>
            <p className="font-tech text-sm text-cream/60">Necesito que alguien venga lo antes posible.</p>
          </button>
          <button
            onClick={() => {
              setMode("agendado");
              setStep("formulario");
            }}
            className="w-full rounded-2xl bg-[#052c7c] p-5 text-left transition duration-150 active:scale-[0.98]"
          >
            <p className="font-logo text-2xl font-normal text-cream">Agendado</p>
            <p className="font-tech text-sm text-cream/60">Puedo coordinar un día y horario.</p>
          </button>
        </div>
      </div>
    );
  }

  if (step === "formulario") {
    return (
      <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pt-10 pb-10">
        <button onClick={() => setStep("modalidad")} className="flex items-center gap-2 text-navy dark:text-cream">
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
                className={`rounded-pill px-3.5 py-2 font-tech text-xs transition duration-150 active:scale-95 ${
                  selected ? "bg-navy text-cream" : "border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
                }`}
              >
                {chip}
              </button>
            );
          })}
          <button
            onClick={() => setOtherSelected((v) => !v)}
            className={`rounded-pill px-3.5 py-2 font-tech text-xs transition duration-150 active:scale-95 ${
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

        <Button
          className="mt-6 w-full"
          disabled={selectedChips.length === 0 && !otherReason}
          onClick={() => (mode === "agendado" ? setStep("agenda") : handleSubmit())}
        >
          {createRequest.isPending ? "Enviando..." : "Continuar"}
        </Button>
      </div>
    );
  }

  const monthLabel = viewDate.toLocaleDateString("es-AR", { month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-10 pt-10">
      <button onClick={() => setStep("formulario")} className="flex items-center gap-2 text-navy dark:text-cream">
        <Icon name="chevron-left" className="text-base" />
        <span className="font-tech text-xs text-navy/60 dark:text-cream/60">Volver al pedido</span>
      </button>

      <h1 className="mb-1 mt-2 font-logo text-2xl font-normal text-[#070f33] dark:text-cream">Selecciona el día</h1>
      <p className="font-tech text-xs text-navy/50 dark:text-cream/50">
        Disponibilidad horaria de {provider?.profile.full_name ?? "el profesional"}
      </p>

      <div className="mt-4 flex items-center justify-between">
        <button onClick={() => setViewDate((d) => addMonths(d, -1))} aria-label="Mes anterior">
          <Icon name="chevron-left" className="text-lg text-navy dark:text-cream" />
        </button>
        <p className="font-rounded text-sm font-bold text-navy dark:text-cream">
          {monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}
        </p>
        <button onClick={() => setViewDate((d) => addMonths(d, 1))} aria-label="Mes siguiente">
          <Icon name="chevron-right" className="text-lg text-navy dark:text-cream" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {dayLabels.map((label, i) => (
          <span key={i} className="text-center font-tech text-[10px] text-navy/40 dark:text-cream/40">
            {label}
          </span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1.5">
        {monthCells.map((day, i) => {
          if (!day) return <span key={i} />;

          const isPast = day < today;
          const available = !isPast && providerId && isDayAvailable(providerId, day);
          const isSelected = selectedDate && day.getTime() === selectedDate.getTime();

          return (
            <button
              key={day.toISOString()}
              disabled={!available}
              onClick={() => {
                setSelectedDate(day);
                setSelectedTime(null);
              }}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl transition duration-150 ${
                available ? "active:scale-90" : ""
              } ${isSelected ? "bg-navy" : available ? "bg-navy/10 dark:bg-cream/10" : ""}`}
            >
              <span
                className={`font-rounded text-sm font-bold ${
                  isSelected
                    ? "text-cream"
                    : available
                      ? "text-navy dark:text-cream"
                      : "text-navy/25 line-through dark:text-cream/25"
                }`}
              >
                {day.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <>
          <p className="mb-2 mt-5 font-tech text-xs text-navy/50 dark:text-cream/50">
            Horarios disponibles el {selectedDate.getDate()} de{" "}
            {selectedDate.toLocaleDateString("es-AR", { month: "long" })}
          </p>
          <div className="flex flex-wrap gap-2">
            {slots.map((slot, i) => (
              <button
                key={slot.time}
                disabled={!slot.available}
                onClick={() => setSelectedTime(slot.time)}
                style={{ animationDelay: `${i * 40}ms` }}
                className={`animate-[pm-pop_0.25s_ease-out_both] rounded-pill px-3.5 py-2 font-tech text-xs transition duration-150 ${
                  slot.available ? "active:scale-95" : ""
                } ${
                  selectedTime === slot.time
                    ? "bg-navy text-cream"
                    : slot.available
                      ? "border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark text-navy dark:text-cream"
                      : "border-2 border-navy/10 dark:border-cream/10 bg-cream dark:bg-navy-dark text-navy/30 line-through dark:text-cream/30"
                }`}
              >
                {slot.time}
              </button>
            ))}
          </div>
        </>
      )}

      <Button
        className="mt-6 w-full"
        disabled={!selectedDate || !selectedTime || createRequest.isPending}
        onClick={handleSubmit}
      >
        {createRequest.isPending ? "Enviando..." : "Confirmar pedido"}
      </Button>
    </div>
  );
}
