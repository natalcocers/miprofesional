import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { BackHeader } from "@/components/layout/BackHeader";
import { useServiceRequest } from "@/hooks/useServiceRequests";
import { useApplyToRequest, useSelectApplicant } from "@/hooks/useApplications";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { mockClientName } from "@/lib/mockApplications";
import type { Profile } from "@/types/database";
import { categoryLabel, specialtyLabel } from "@/lib/catalog";

// Detalle de pedido abierto (mapa de UX 3.2, modelo de postulaciones): ya
// no hay Aceptar/Rechazar — el profesional se postula (con un mensaje
// opcional, ej. un presupuesto estimado) y espera a que el cliente elija
// con quién seguir en Searching.tsx. Si el pedido ya tiene este
// profesional asignado (lo eligieron), se muestra de solo lectura.
export default function ProviderRequestDetail() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { data: request } = useServiceRequest(requestId, { refetchInterval: 3000 });
  const [client, setClient] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");
  const applyToRequest = useApplyToRequest();
  const selectApplicant = useSelectApplicant();

  useEffect(() => {
    if (!request?.client_id || request.client_id.startsWith("mock-")) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", request.client_id)
      .single()
      .then(({ data }) => setClient(data as Profile));
  }, [request?.client_id]);

  if (!request) return <p className="p-6 font-tech text-sm text-navy/50 dark:text-cream/50">Cargando...</p>;

  const isOpen = request.provider_id === null;
  const isMine = request.provider_id === profile?.id;

  // Sin un cliente real esperando del otro lado (ver mockApplications.ts),
  // postularse implica directamente que te eligieron — si no, el pedido
  // quedaba en el limbo: afuera de "Solicitudes nuevas" (ya te postulaste)
  // pero nunca entraba a "Próximos agendados" porque nadie lo aceptaba.
  async function handleApply() {
    if (!request || !profile) return;
    await applyToRequest.mutateAsync({ requestId: request.id, providerId: profile.id, message: message || undefined });
    await selectApplicant.mutateAsync({ requestId: request.id, providerId: profile.id, clientId: request.client_id });
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pt-6 pb-10">
      <BackHeader label="Solicitud" to="/prestador" />

      <div className="mt-4 flex items-center gap-2.5">
        <Avatar
          name={client?.full_name ?? (request.client_id.startsWith("mock-") ? mockClientName(request.client_id) : "Cliente")}
          src={client?.avatar_url}
          size="md"
        />
        <div className="flex-1">
          <p className="font-caption text-sm font-semibold text-navy dark:text-cream">
            {client?.full_name ?? (request.client_id.startsWith("mock-") ? mockClientName(request.client_id) : "Cliente")}
          </p>
          {request.mode === "agendado" && request.scheduled_for && (
            <p className="font-tech text-xs text-navy/50 dark:text-cream/50">
              {new Date(request.scheduled_for).toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" })}
            </p>
          )}
        </div>
      </div>

      {request.mode === "ahora" && (
        <div className="mt-4 flex items-center gap-1.5 rounded-xl bg-orange px-3 py-2.5">
          <Icon name="bolt" />
          <span className="font-rounded text-xs font-bold text-navy dark:text-cream">Ahora · urgente</span>
        </div>
      )}

      <div className="mt-4 rounded-xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark p-3">
        <p className="mb-2 font-rounded text-sm font-bold text-navy dark:text-cream">
          {categoryLabel(request.specialty) || "Categoría"} · {specialtyLabel(request.specialty)}
        </p>
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {request.reason_chips.map((chip) => (
            <span key={chip} className="rounded-pill bg-navy/5 dark:bg-cream/5 px-2.5 py-1 text-[10px] text-navy/70 dark:text-cream/70">
              {chip}
            </span>
          ))}
        </div>
        {request.description && <p className="font-tech text-sm leading-relaxed text-navy/70 dark:text-cream/70">{request.description}</p>}
        {request.location_label && (
          <p className="mt-2 flex items-center gap-1 font-tech text-xs text-navy/50 dark:text-cream/50">
            <Icon name="map-pin" />
            {request.location_label}
          </p>
        )}
      </div>

      {isOpen && (
        <div className="mt-6">
          <p className="mb-2 font-tech text-xs text-navy/50 dark:text-cream/50">
            Mensaje para el cliente (opcional, ej. un presupuesto estimado)
          </p>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder="Puedo pasar hoy a la tarde, el presupuesto estimado es de..."
            className="w-full rounded-xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark px-4 py-3 font-tech text-sm text-navy dark:text-cream placeholder:text-navy/30 dark:placeholder:text-cream/30"
          />
          <Button
            className="mt-4 w-full"
            onClick={handleApply}
            disabled={applyToRequest.isPending || selectApplicant.isPending || selectApplicant.isSuccess}
          >
            {selectApplicant.isSuccess
              ? "Postulación enviada"
              : applyToRequest.isPending || selectApplicant.isPending
                ? "Enviando..."
                : "Postularme"}
          </Button>
        </div>
      )}

      {!isOpen && isMine && (
        <div className="mt-6">
          <p className="font-rounded text-sm font-bold text-navy dark:text-cream">El cliente te eligió para este pedido.</p>
          <Button className="mt-4 w-full" onClick={() => navigate(`/chat/mock-conversation-${request.id}?request=${request.id}`)}>
            Ir al chat
          </Button>
        </div>
      )}

      {!isOpen && !isMine && (
        <p className="mt-6 font-rounded text-sm font-bold text-navy/50 dark:text-cream/50">El cliente ya eligió a otro profesional.</p>
      )}
    </div>
  );
}
