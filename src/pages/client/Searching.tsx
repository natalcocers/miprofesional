import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { useServiceRequest, useCancelRequest } from "@/hooks/useServiceRequests";
import { useApplicationsForRequest, useSelectApplicant } from "@/hooks/useApplications";
import { useProviders } from "@/hooks/useProviders";
import { specialtyLabel } from "@/lib/catalog";

// Comparar postulantes (mapa de UX 2.6, modelo de postulaciones): el
// cliente publicó el pedido sin elegir profesional, y a medida que los
// profesionales que matchean especialidad se postulan, van apareciendo
// acá para que el cliente compare y elija con quién seguir. Reemplaza la
// vieja pantalla de "esperando respuesta de un solo profesional".
export default function Searching() {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();

  const { data: request } = useServiceRequest(requestId, { refetchInterval: 3000 });
  const { data: applications } = useApplicationsForRequest(requestId, { refetchInterval: 2000 });
  const { data: candidates } = useProviders(request?.specialty ?? "");
  const cancelRequest = useCancelRequest();
  const selectApplicant = useSelectApplicant();

  useEffect(() => {
    if (request?.status === "aceptada" && request.provider_id) {
      navigate(`/chat/mock-conversation-${request.id}?request=${request.id}`, { replace: true });
    }
  }, [request?.status, request?.provider_id, request?.id, navigate]);

  if (!request) return <p className="p-6 font-tech text-sm text-navy/50 dark:text-cream/50">Cargando...</p>;

  const applicants = (applications ?? [])
    .map((a) => ({ application: a, provider: candidates?.find((p) => p.profile_id === a.provider_id) }))
    .filter((a) => !!a.provider);

  return (
    <div className="flex min-h-screen flex-col bg-cream dark:bg-navy-dark px-6 pt-10">
      <div className="flex items-center justify-between">
        <span className="font-rounded text-sm font-bold text-navy dark:text-cream">Tu solicitud</span>
        <span className="font-tech text-xs text-navy/50 dark:text-cream/50">{request.mode === "ahora" ? "Ahora" : "Agendado"}</span>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark px-3 py-2.5">
        <Icon name="tools" className="text-sm text-navy dark:text-cream" />
        <span className="font-tech text-xs text-navy dark:text-cream">
          {request.reason_chips[0] ?? specialtyLabel(request.specialty)}
        </span>
      </div>

      {applicants.length === 0 ? (
        <>
          <div className="my-10 flex justify-center">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <div className="pm-ring" />
              <div className="pm-ring d2" />
              <div className="pm-ring d3" />
              <div className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-navy">
                <Icon name="user-search" className="text-2xl text-cream" />
              </div>
            </div>
          </div>

          <p className="text-center font-rounded text-sm font-bold text-navy dark:text-cream">
            Buscando profesionales disponibles cerca tuyo
          </p>
          <p className="mt-1 text-center font-tech text-xs text-navy/50 dark:text-cream/50">
            Te avisamos en cuanto alguien se postule.
          </p>
        </>
      ) : (
        <div className="mt-6">
          <p className="mb-2 font-rounded text-sm font-bold text-navy dark:text-cream">
            {applicants.length} profesional{applicants.length > 1 ? "es" : ""} se {applicants.length > 1 ? "postularon" : "postuló"}
          </p>
          <div className="space-y-2.5">
            {applicants.map(({ application, provider }) => (
              <div
                key={application.id}
                className="flex items-center gap-3 rounded-2xl border-2 border-navy/15 dark:border-cream/15 bg-cream dark:bg-navy-dark p-3"
              >
                <Avatar name={provider!.profile.full_name} src={provider!.profile.avatar_url} size="lg" />
                <div className="flex-1">
                  <p className="font-caption text-sm font-bold text-navy dark:text-cream">{provider!.profile.full_name}</p>
                  {provider!.rating_avg !== null && (
                    <p className="font-tech text-xs text-navy/50 dark:text-cream/50">
                      {provider!.rating_avg.toFixed(1)} <Icon name="star-solid" /> ({provider!.rating_count ?? 0})
                    </p>
                  )}
                  {application.message && <p className="mt-0.5 font-tech text-xs text-navy/70 dark:text-cream/70">{application.message}</p>}
                </div>
                <button
                  onClick={() =>
                    profile &&
                    requestId &&
                    selectApplicant.mutate({ requestId, providerId: provider!.profile_id, clientId: profile.id })
                  }
                  className="rounded-pill bg-orange px-4 py-2 font-rounded text-xs font-bold text-navy dark:text-cream"
                >
                  Elegir
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => requestId && cancelRequest.mutate(requestId)}
        className="mt-auto mb-8 text-center font-tech text-xs text-navy/50 dark:text-cream/50 underline"
      >
        Cancelar búsqueda
      </button>
    </div>
  );
}
