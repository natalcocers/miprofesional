// Reseñas de ejemplo para los profesionales de mockProviders.ts (pedido
// de Natalia — sin depender de Supabase, ver src/hooks/useReviews.ts).
// Se generan a partir de la lista de profesionales en vez de escribirse
// una por una: son 50 profesionales y "unas cuantas reseñas" cada uno,
// a mano serían cientos de objetos casi idénticos.
import { mockProviders } from "@/lib/mockProviders";
import juanperezReviewPhoto from "@/assets/reviews/juanperez-review.jpg";
import type { Review } from "@/types/database";

// Foto que un cliente adjuntó a su reseña (pedido de Natalia), por id de
// reseña generada más abajo.
const REVIEW_PHOTOS: Record<string, string> = {
  "mock-plomeria-r1": juanperezReviewPhoto
};

const TAGS = ["Puntual", "Prolijo", "Buena comunicación", "Precio justo"];

const COMMENT_BANK: Record<string, string[]> = {
  plomeria: [
    "Vino rápido y solucionó la pérdida en media hora.",
    "Buen trabajo y precio justo, volvería a llamarlo.",
    "Dejó todo limpio después de arreglar la cañería.",
    "Resolvió un problema que otros no habían podido."
  ],
  electricidad: [
    "Dejó todo prolijo y me explicó cada paso.",
    "Llegó en hora y resolvió el problema del tablero.",
    "Cambió la instalación vieja sin cortar la luz todo el día.",
    "Muy profesional, instaló todo rápido."
  ],
  gas: [
    "Detectó la pérdida que otros no encontraban.",
    "Certificó la instalación sin vueltas.",
    "Vino el mismo día que llamé.",
    "Trabajo prolijo y dentro del presupuesto."
  ],
  cerrajeria: [
    "Abrió la puerta en minutos, muy rápido.",
    "Me avisó todo por WhatsApp antes de llegar.",
    "Cambió la cerradura sin romper nada.",
    "Vino de madrugada sin problema."
  ],
  pintura: [
    "Pintó el living y quedó impecable.",
    "Buen precio para el trabajo que hizo.",
    "Prolijo con los bordes y los zócalos.",
    "Terminó en el tiempo que había dicho."
  ],
  carpinteria: [
    "Restauró una mesa antigua, trabajo espectacular.",
    "Muy atento/a a los detalles que le pedí.",
    "El mueble a medida quedó perfecto.",
    "Reparó la puerta que no cerraba bien."
  ],
  limpieza: [
    "Dejó el departamento impecable.",
    "Buen servicio y precio accesible.",
    "Limpieza profunda, mejor de lo esperado.",
    "Puntual y muy prolijo/a."
  ],
  jardinero: [
    "Podó todo el jardín en una mañana.",
    "Me asesoró sobre qué plantas poner.",
    "Dejó el patio irreconocible de prolijo.",
    "Buen trato y conocimiento de plantas."
  ],
  piletero: [
    "Dejó la pileta cristalina para el verano.",
    "Vino a la hora acordada y cobró lo justo.",
    "Resolvió un problema con la bomba rápido.",
    "Mantenimiento mensual sin complicaciones."
  ],
  tecnico: [
    "Reparó el lavarropas y me explicó qué había pasado.",
    "Precio justo y solucionó todo en una visita.",
    "Vino el mismo día, muy rápido.",
    "Arregló el aire acondicionado sin cambiar piezas caras."
  ]
};

// 2 reseñas por profesional, a partir del banco de comentarios de su
// oficio — rotando con el índice del profesional para que no se repitan
// siempre las mismas dos primeras.
export const mockReviews: Review[] = mockProviders.flatMap((p, i) => {
  const specialtyId = p.specialties[0];
  const bank = COMMENT_BANK[specialtyId] ?? COMMENT_BANK.tecnico;
  const baseRating = Math.round(p.rating_avg ?? 4.5);

  return [0, 1].map((n) => {
    const commentIdx = (i + n) % bank.length;
    const tagIdx = (i + n) % TAGS.length;
    const id = `${p.profile_id}-r${n + 1}`;
    return {
      id,
      service_request_id: `${p.profile_id}-sr${n + 1}`,
      reviewer_id: `${p.profile_id}-reviewer${n + 1}`,
      provider_id: p.profile_id,
      rating: n === 0 ? Math.min(5, baseRating) : Math.max(3, baseRating - 1),
      quick_tags: [TAGS[tagIdx], TAGS[(tagIdx + 1) % TAGS.length]],
      comment: bank[commentIdx],
      created_at: "",
      image_url: REVIEW_PHOTOS[id]
    } satisfies Review;
  });
});
