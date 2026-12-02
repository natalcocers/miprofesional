// Disponibilidad de ejemplo por prestador (pedido de Natalia, pantalla de
// agenda en Contact.tsx): cada profesional tiene días y horarios propios,
// generados de forma determinística a partir de su profile_id y la fecha
// para que sean siempre los mismos entre renders — no hay todavía una
// tabla de horario semanal recurrente en Supabase (ver provider/Calendar.tsx).
const TIME_SLOTS = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00", "18:30"];

function seededRatio(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return (Math.abs(hash) % 1000) / 1000;
}

export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// Domingo cerrado para todos; el resto depende del prestador.
export function isDayAvailable(providerId: string, date: Date): boolean {
  if (date.getDay() === 0) return false;
  return seededRatio(`${providerId}-day-${dateKey(date)}`) > 0.3;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export function slotsForDay(providerId: string, date: Date): TimeSlot[] {
  if (!isDayAvailable(providerId, date)) return [];
  return TIME_SLOTS.map((time) => ({
    time,
    available: seededRatio(`${providerId}-slot-${dateKey(date)}-${time}`) > 0.35
  }));
}
