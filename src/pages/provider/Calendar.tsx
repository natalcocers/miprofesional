import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/context/AuthContext";
import { useProviderAgenda } from "@/hooks/useServiceRequests";

const dayLabels = ["D", "L", "M", "M", "J", "V", "S"];

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

// Calendario del prestador (mapa de UX sección 8, docs/promatch_calendario_prestador_mockup.html).
// Vista mensual (pedido de Natalia) en vez de la tira semanal original —
// muestra los turnos confirmados reales (service_requests agendados y
// aceptados) del día elegido. Sin franjas de "disponibilidad base"
// dibujadas todavía: ese dato viviría en un horario semanal recurrente que
// este MVP no modela (solo hay bio/zona de trabajo en provider_details) —
// se agrega cuando exista esa tabla, en vez de fabricar bloques sin datos.
export default function ProviderCalendar() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [selected, setSelected] = useState(() => new Date());
  const [viewDate, setViewDate] = useState(() => startOfMonth(new Date()));

  const monthCells = useMemo(() => {
    const firstWeekday = viewDate.getDay();
    const totalDays = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
    const cells: (Date | null)[] = Array.from({ length: firstWeekday }, () => null);
    for (let d = 1; d <= totalDays; d++) cells.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), d));
    return cells;
  }, [viewDate]);

  const { data: agenda } = useProviderAgenda(profile?.id);

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  const today = new Date();
  const monthLabel = viewDate.toLocaleDateString("es-AR", { month: "long", year: "numeric" });

  const dayAppointments = (agenda ?? [])
    .filter((r) => r.scheduled_for && sameDay(new Date(r.scheduled_for), selected))
    .sort((a, b) => new Date(a.scheduled_for!).getTime() - new Date(b.scheduled_for!).getTime());

  const urgentDays = new Set(
    (agenda ?? [])
      .filter((r) => r.mode === "ahora" && ["buscando", "pendiente"].includes(r.status))
      .map((r) => new Date(r.requested_at).toDateString())
  );

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-24 pt-10">
      <h1 className="mb-4 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">mi calendario</h1>

      <div className="flex items-center justify-between">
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
        {monthCells.map((day, i) =>
          day ? (
            <button
              key={day.toISOString()}
              onClick={() => setSelected(day)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl ${
                sameDay(day, selected) ? "bg-navy" : sameDay(day, today) ? "bg-navy/10 dark:bg-cream/10" : ""
              }`}
            >
              <span
                className={`font-rounded text-sm font-bold ${
                  sameDay(day, selected)
                    ? "text-cream"
                    : day < new Date(today.getFullYear(), today.getMonth(), today.getDate())
                      ? "text-navy/30 dark:text-cream/30"
                      : "text-navy dark:text-cream"
                }`}
              >
                {day.getDate()}
              </span>
              {urgentDays.has(day.toDateString()) && (
                <span className="absolute bottom-1 h-[3px] w-[3px] rounded-full bg-orange" />
              )}
            </button>
          ) : (
            <span key={i} />
          )
        )}
      </div>

      <div className="mt-4 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-sm bg-accent" />
        <span className="font-tech text-[10px] text-navy/50 dark:text-cream/50">Turno confirmado</span>
      </div>

      <div className="mt-3 space-y-2 border-t border-navy/10 dark:border-cream/10 pt-3">
        {!dayAppointments.length && (
          <p className="py-4 text-center font-tech text-sm text-navy/40 dark:text-cream/40">No tenés turnos confirmados este día.</p>
        )}
        {dayAppointments.map((r) => (
          <button
            key={r.id}
            onClick={() => navigate(`/prestador/solicitudes/${r.id}`)}
            className="block w-full rounded-lg bg-accent px-3 py-2 text-left"
          >
            <p className="font-rounded text-xs font-semibold text-cream capitalize">
              {r.reason_chips[0] ?? r.specialty}
            </p>
            <p className="mt-0.5 font-tech text-[10px] text-cream/80">
              {new Date(r.scheduled_for!).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </button>
        ))}
      </div>

      <TabBar mode="provider" />
    </div>
  );
}
