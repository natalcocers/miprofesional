import { Link } from "react-router-dom";
import { TabBar } from "@/components/layout/TabBar";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { useConversationsList } from "@/hooks/useConversationsList";

export default function Messages({ mode }: { mode: "client" | "provider" }) {
  const { profile } = useAuth();
  const { data: conversations, isLoading } = useConversationsList(profile?.id);

  return (
    <div className="min-h-screen bg-cream dark:bg-navy-dark px-6 pb-24 pt-10">
      <h1 className="mb-4 font-logo text-4xl font-normal text-[#070f33] dark:text-cream">mensajes</h1>

      <section className="space-y-2">
        {isLoading && <p className="font-tech text-sm text-navy/50 dark:text-cream/50">Cargando conversaciones...</p>}
        {!isLoading && !conversations?.length && (
          <p className="font-tech text-sm text-navy/50 dark:text-cream/50">Todavía no tenés conversaciones.</p>
        )}
        {conversations?.map((c) => (
          <Link key={c.id} to={`/chat/${c.id}?request=${c.service_request_id}`}>
            <div className="flex items-center gap-2.5 rounded-xl bg-[#052c7c] p-2.5">
              <Avatar name={c.other_name ?? "?"} src={c.other_avatar} size="sm" />
              <span className="flex-1 font-caption text-base font-bold text-cream">
                {c.other_name ?? "Conversación"}
              </span>
              {c.archived && <span className="font-tech text-xs text-cream/50">Finalizada</span>}
            </div>
          </Link>
        ))}
      </section>

      <TabBar mode={mode} />
    </div>
  );
}
