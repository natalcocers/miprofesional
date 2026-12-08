// Postulaciones mockeadas (Supabase sigue pausado, mismo criterio que
// mockConversations.ts): el cliente publica un pedido sin elegir
// profesional (provider_id null) y acá se simula que los profesionales
// que matchean la especialidad se van postulando solos, con una demora
// creciente — así la pantalla de comparar postulantes (Searching.tsx)
// tiene contenido real sin que el cliente tenga que simular nada.
import { mockProviders } from "@/lib/mockProviders";
import type { Application, ServiceRequest } from "@/types/database";

interface OpenRequestRecord {
  request: ServiceRequest;
  // Postulaciones hechas a mano (ej. un profesional invitado que se
  // postula desde provider/Home.tsx) — separadas de las simuladas, que se
  // calculan al vuelo según cuánto tiempo pasó (ver applicantsDueSoFar).
  manualApplications: Application[];
  registeredAt: number;
}

const store = new Map<string, OpenRequestRecord>();

const APPLICANT_DELAY_MS = 2500;
const MAX_SIMULATED_APPLICANTS = 3;

function buildApplication(requestId: string, providerId: string, message: string | null = null): Application {
  return {
    id: `mock-application-${requestId}-${providerId}`,
    service_request_id: requestId,
    provider_id: providerId,
    message,
    created_at: new Date().toISOString()
  };
}

function simulatedCandidates(specialty: string) {
  return mockProviders.filter((p) => p.specialties.includes(specialty)).slice(0, MAX_SIMULATED_APPLICANTS);
}

function applicantsDueSoFar(record: OpenRequestRecord): Application[] {
  const candidates = simulatedCandidates(record.request.specialty);
  const elapsed = Date.now() - record.registeredAt;
  const dueCount = Math.max(0, Math.min(candidates.length, Math.floor(elapsed / APPLICANT_DELAY_MS) + 1));
  return candidates.slice(0, dueCount).map((p) => buildApplication(record.request.id, p.profile_id));
}

// Pedido nuevo abierto a postulaciones — lo llama useCreateServiceRequest
// (Contact.tsx) y ensureSeedOpenRequests (acá abajo, para que provider/Home
// no esté vacío la primera vez que se entra).
export function registerOpenRequest(request: ServiceRequest) {
  if (store.has(request.id)) return;
  store.set(request.id, { request, manualApplications: [], registeredAt: Date.now() });
}

export function getOpenRequest(requestId: string): ServiceRequest | undefined {
  return store.get(requestId)?.request;
}

export function getApplications(requestId: string): Application[] {
  const record = store.get(requestId);
  if (!record) return [];
  const simulated = applicantsDueSoFar(record);
  const manual = record.manualApplications.filter((a) => !simulated.some((s) => s.provider_id === a.provider_id));
  return [...simulated, ...manual];
}

// Un profesional se postula a mano (provider/Home.tsx → "Postularme").
export function addApplication(requestId: string, providerId: string, message?: string) {
  const record = store.get(requestId);
  if (!record) return;
  if (getApplications(requestId).some((a) => a.provider_id === providerId)) return;
  record.manualApplications.push(buildApplication(requestId, providerId, message ?? null));
}

// El cliente elige un postulante (Searching.tsx → "Elegir"): el pedido
// queda asignado a ese profesional.
export function selectApplicant(requestId: string, providerId: string) {
  const record = store.get(requestId);
  if (!record) return;
  record.request = { ...record.request, provider_id: providerId, status: "aceptada", responded_at: new Date().toISOString() };
}

// Cancelación del pedido abierto (Searching.tsx → "Cancelar búsqueda").
export function setOpenRequestStatus(requestId: string, status: ServiceRequest["status"]) {
  const record = store.get(requestId);
  if (!record) return;
  record.request = { ...record.request, status };
}

// Pedidos abiertos (sin profesional asignado todavía) que coinciden con
// una especialidad — "solicitudes nuevas" en provider/Home.tsx. Se excluye
// al profesional dado si ya se postuló, para no mostrarle de nuevo algo a
// lo que ya respondió.
export function getOpenRequestsForSpecialty(specialty: string, excludeProviderId?: string): ServiceRequest[] {
  return [...store.values()]
    .map((record) => record.request)
    .filter((request) => request.specialty === specialty && request.provider_id === null)
    .filter((request) => !excludeProviderId || !getApplications(request.id).some((a) => a.provider_id === excludeProviderId))
    .sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime());
}

// Pedidos ya asignados a un prestador (agenda) — se guardan en el mismo
// store que los abiertos (registerOpenRequest no mira provider_id, solo
// evita duplicados), pero con provider_id seteado, así no aparecen en
// getOpenRequestsForSpecialty. Usado por "Resumen de actividad" y
// "Próximos agendados" en provider/Home.tsx.
export function getAssignedRequestsForProvider(providerId: string): ServiceRequest[] {
  return [...store.values()].map((record) => record.request).filter((request) => request.provider_id === providerId);
}

let assignedSeeded = false;

// Un prestador invitado recién activado no tiene trabajos reales todavía
// — se siembran un par de "completada" (recientes, para que el resumen
// de la semana no arranque en cero) y uno "aceptada" a futuro (para que
// "Próximos agendados" tenga contenido), mismo criterio que
// ensureSeedOpenRequests.
export function ensureSeedAssignedRequests(providerId: string) {
  if (assignedSeeded) return;
  assignedSeeded = true;
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  registerOpenRequest({
    id: "mock-assigned-1",
    client_id: "mock-client-3",
    provider_id: providerId,
    specialty: "plomeria",
    reason_chips: ["Instalación de grifería"],
    description: null,
    photo_url: null,
    location_label: "Caballito, CABA",
    mode: "agendado",
    status: "aceptada",
    // Relativo al momento en que se entra al sitio (no una fecha fija), así
    // el ejemplo nunca queda "vencido" para quien prueba la demo más
    // adelante — se ve como un turno de hoy, no como algo pasado.
    scheduled_for: new Date(now + 60 * 60 * 1000).toISOString(),
    attempt_count: 0,
    max_attempts: 3,
    requested_at: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    responded_at: new Date(now - 60 * 60 * 1000).toISOString(),
    completed_at: null,
    closed_at: null,
    created_at: new Date(now - 2 * 60 * 60 * 1000).toISOString()
  });

  registerOpenRequest({
    id: "mock-assigned-2",
    client_id: "mock-client-4",
    provider_id: providerId,
    specialty: "plomeria",
    reason_chips: ["Arreglo de pérdida"],
    description: null,
    photo_url: null,
    location_label: "Palermo, CABA",
    mode: "ahora",
    status: "completada",
    scheduled_for: null,
    attempt_count: 1,
    max_attempts: 3,
    requested_at: new Date(now - 2 * day).toISOString(),
    responded_at: new Date(now - 2 * day).toISOString(),
    completed_at: new Date(now - 2 * day).toISOString(),
    closed_at: new Date(now - 2 * day).toISOString(),
    created_at: new Date(now - 2 * day - 60 * 60 * 1000).toISOString()
  });

  registerOpenRequest({
    id: "mock-assigned-3",
    client_id: "mock-client-5",
    provider_id: providerId,
    specialty: "plomeria",
    reason_chips: ["Destape de cañería"],
    description: null,
    photo_url: null,
    location_label: "Belgrano, CABA",
    mode: "ahora",
    status: "completada",
    scheduled_for: null,
    attempt_count: 1,
    max_attempts: 3,
    requested_at: new Date(now - 5 * day).toISOString(),
    responded_at: new Date(now - 5 * day).toISOString(),
    completed_at: new Date(now - 5 * day).toISOString(),
    closed_at: new Date(now - 5 * day).toISOString(),
    created_at: new Date(now - 5 * day - 60 * 60 * 1000).toISOString()
  });
}

let seeded = false;

// Un par de pedidos abiertos de ejemplo para que provider/Home.tsx tenga
// contenido real la primera vez que se entra, sin depender de que el
// mismo invitado haya pedido algo antes como cliente.
export function ensureSeedOpenRequests() {
  if (seeded) return;
  seeded = true;
  const now = Date.now();

  registerOpenRequest({
    id: "mock-open-1",
    client_id: "mock-client-1",
    provider_id: null,
    specialty: "plomeria",
    reason_chips: ["Destape de cañería"],
    description: "La pileta del baño no drena bien, el agua queda estancada.",
    photo_url: null,
    location_label: "Palermo, CABA",
    mode: "ahora",
    status: "buscando",
    scheduled_for: null,
    attempt_count: 0,
    max_attempts: 3,
    requested_at: new Date(now).toISOString(),
    responded_at: null,
    completed_at: null,
    closed_at: null,
    created_at: new Date(now).toISOString()
  });

  registerOpenRequest({
    id: "mock-open-2",
    client_id: "mock-client-2",
    provider_id: null,
    specialty: "plomeria",
    reason_chips: ["Reparación de canilla"],
    description: null,
    photo_url: null,
    location_label: "Belgrano, CABA",
    mode: "agendado",
    status: "pendiente",
    scheduled_for: new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString(),
    attempt_count: 0,
    max_attempts: 3,
    requested_at: new Date(now - 60 * 60 * 1000).toISOString(),
    responded_at: null,
    completed_at: null,
    closed_at: null,
    created_at: new Date(now - 60 * 60 * 1000).toISOString()
  });
}
