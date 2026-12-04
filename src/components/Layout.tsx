import type { ReactNode } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Home,
  MessageCircle,
  Plus,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";
import type { Page } from "../types";
import { useStore } from "../lib/store";
import { buildInsights } from "../lib/insights";

const NAV: { id: Page; label: string; icon: typeof Home }[] = [
  { id: "inicio", label: "Início", icon: Home },
  { id: "chat", label: "Conversar", icon: MessageCircle },
  { id: "transacoes", label: "Transações", icon: ArrowLeftRight },
  { id: "metas", label: "Metas", icon: Target },
  { id: "relatorios", label: "Relatórios", icon: BarChart3 },
];

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-forest-700 text-gold-400 shadow-sm">
        <Sparkles size={18} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[22px] font-semibold tracking-tight">clara</span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            finanças sem complicação
          </span>
        </span>
      )}
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-800">
      {initials || "C"}
    </span>
  );
}

export function Layout({
  page,
  onNavigate,
  children,
}: {
  page: Page;
  onNavigate: (p: Page) => void;
  children: ReactNode;
}) {
  const { state } = useStore();
  const insight = state.settings.tipsEnabled
    ? buildInsights(state.transactions, state.goals)[0]
    : null;

  return (
    <div className="min-h-screen">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-[#FBFAF6] px-4 py-6 lg:flex">
        <div className="px-2">
          <Logo />
        </div>

        <button
          onClick={() => onNavigate("chat")}
          className="mt-7 flex items-center justify-center gap-2 rounded-2xl bg-forest-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800"
        >
          <Plus size={16} /> Registrar conversando
        </button>

        <nav className="mt-6 space-y-1" aria-label="Navegação principal">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`nav-item w-full ${active ? "nav-item-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          {insight && (
            <button
              onClick={() => onNavigate("relatorios")}
              className="w-full rounded-2xl border border-gold-100 bg-gold-50 p-3.5 text-left transition hover:border-gold-300"
            >
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-gold-500">
                <Sparkles size={13} /> Agente financeiro
              </span>
              <span className="mt-1.5 block text-[13px] font-medium leading-snug text-ink">
                {insight.title}
              </span>
              <span className="mt-1 block text-[11px] text-muted">Ver detalhes →</span>
            </button>
          )}

          <div className="flex items-center gap-2 rounded-2xl px-1 py-1">
            <Avatar name={state.profile.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{state.profile.name || "Visitante"}</p>
              <button
                onClick={() => onNavigate("config")}
                className="text-[11px] text-muted transition hover:text-forest-700"
              >
                Configurações
              </button>
            </div>
            <button
              className="icon-btn"
              onClick={() => onNavigate("config")}
              aria-label="Configurações"
            >
              <Settings size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <div className="flex items-center gap-1">
          <button className="icon-btn" onClick={() => onNavigate("config")} aria-label="Configurações">
            <Settings size={18} />
          </button>
          <Avatar name={state.profile.name} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1120px] px-4 pb-28 pt-5 sm:px-6 lg:pb-12 lg:pl-[288px] lg:pr-8 lg:pt-8">
        {children}
      </main>

      {/* Bottom nav mobile */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
        aria-label="Navegação principal"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end px-2 py-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            if (item.id === "chat") {
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate("chat")}
                  className="-mt-6 flex flex-col items-center gap-1"
                  aria-current={active ? "page" : undefined}
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-full shadow-lift transition ${
                      active ? "bg-forest-800" : "bg-forest-700"
                    } text-white`}
                  >
                    <MessageCircle size={21} />
                  </span>
                  <span className="text-[10px] font-semibold text-muted">Conversar</span>
                </button>
              );
            }
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                  active ? "text-forest-700" : "text-muted"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={20} />
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
