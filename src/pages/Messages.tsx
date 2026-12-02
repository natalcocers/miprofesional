import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { useConversationsList } from "@/hooks/useConversationsList";

// "Hace cuánto" del último mensaje (al lado del nombre, pedido de
// Natalia) — en días para no quedar desactualizado con el tiempo.
function lastMessageLabel(lastMessageAt: string | null): string | null {
  if (!lastMessageAt) return null;
  const days = Math.floor((Date.now() - new Date(lastMessageAt).getTime()) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "Hoy";
  if (days === 1) return "Ayer";
  return `${days} días`;
}

export default function Messages({ mode }: { mode: "client" | "provider" }) {
  const { profile } = useAuth();
  const { data: conversations, isLoading } = useConversationsList(profile?.id);

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-24 pt-10">
      <h1 className="mb-4 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">Mensajes</h1>

      <section className="space-y-2">
        {isLoading && <p className="font-tech text-sm text-navy/50 dark:text-cream/50">Cargando conversaciones...</p>}
        {!isLoading && !conversations?.length && (
          <p className="font-tech text-sm text-navy/50 dark:text-cream/50">Todavía no tenés conversaciones.</p>
        )}
        {conversations?.map((c, i) => (
          <Link
            key={c.id}
            to={`/chat/${c.id}?request=${c.service_request_id}`}
            className="block animate-[pm-pop_0.3s_ease-out_both]"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center gap-2.5 rounded-xl bg-[#052c7c] p-2.5 transition duration-150 active:scale-[0.98]">
              <Avatar name={c.other_name ?? "?"} src={c.other_avatar} size="sm" />
              <span className="flex-1 font-caption text-base font-bold text-cream">
                {c.other_name ?? "Conversación"}
              </span>
              <div className="flex flex-col items-end gap-0.5">
                {lastMessageLabel(c.last_message_at) && (
                  <span className="font-tech text-xs text-cream/50">{lastMessageLabel(c.last_message_at)}</span>
                )}
                {c.archived && <span className="font-tech text-xs text-cream/50">Finalizada</span>}
              </div>
            </div>
          </Link>
        ))}
      </section>

      <TabBar mode={mode} />
    </div>
  );
}
