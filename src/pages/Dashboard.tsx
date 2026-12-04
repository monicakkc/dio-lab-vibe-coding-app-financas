import { useState } from "react";
import {
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  Lightbulb,
  MessageCircle,
  Plus,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";
import type { Page, Transaction } from "../types";
import { useStore } from "../lib/store";
import {
  buildInsights,
  monthlySeries,
  summarize,
  expensesByCategory,
  type Insight,
} from "../lib/insights";
import { currentMonthKey, formatBRL, monthLong, pct, shiftMonthKey } from "../lib/format";
import { MonthBars } from "../components/Charts";
import { CategoryIcon, EmptyState, Money, ProgressBar, Stat } from "../components/ui";
import { TransactionRow } from "../components/TransactionRow";
import { TransactionForm } from "../components/TransactionForm";
import type { Goal } from "../types";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

const TONE = {
  good: { wrap: "border-forest-200 bg-forest-50", icon: "bg-forest-100 text-forest-700", Icon: Sparkles },
  info: { wrap: "border-gold-100 bg-gold-50", icon: "bg-gold-100 text-gold-500", Icon: Lightbulb },
  warn: { wrap: "border-clay-100 bg-clay-50", icon: "bg-clay-100 text-clay-600", Icon: TriangleAlert },
} as const;

function InsightCard({ insight }: { insight: Insight }) {
  const t = TONE[insight.tone];
  return (
    <div className={`rounded-3xl border p-4 ${t.wrap}`}>
      <div className="flex items-start gap-3">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${t.icon}`}>
          <t.Icon size={16} />
        </span>
        <div>
          <p className="text-[13.5px] font-semibold leading-snug text-ink">{insight.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{insight.body}</p>
        </div>
      </div>
    </div>
  );
}

function GoalMini({ goal }: { goal: Goal }) {
  const progress = pct(goal.saved, goal.target);
  return (
    <div className="rounded-2xl border border-line p-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate text-sm font-semibold">{goal.name}</p>
        <span className="text-xs font-semibold text-forest-700">{progress}%</span>
      </div>
      <div className="mt-2">
        <ProgressBar value={goal.saved} max={goal.target} height={6} />
      </div>
      <p className="mt-1.5 text-[11px] text-muted">
        {formatBRL(goal.saved, { cents: false })} de {formatBRL(goal.target, { cents: false })}
      </p>
    </div>
  );
}

export function Dashboard({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const { state, deleteTransaction, clearDemoData } = useStore();
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const key = currentMonthKey();
  const prevKey = shiftMonthKey(key, -1);
  const now = summarize(state.transactions, key);
  const prev = summarize(state.transactions, prevKey);
  const series = monthlySeries(state.transactions, 6);
  const insights = state.settings.tipsEnabled
    ? buildInsights(state.transactions, state.goals)
    : [];
  const cats = expensesByCategory(state.transactions, key);
  const firstName = state.profile.name.trim().split(" ")[0] ?? "";
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt.localeCompare(a.createdAt)))
    .slice(0, 5);
  const hasData = state.transactions.length > 0;

  const expenseRatio = now.income > 0 ? Math.min(100, Math.round((now.expense / now.income) * 100)) : 0;
  const savingsRate = now.income > 0 ? Math.round((now.balance / now.income) * 100) : 0;

  function delta(current: number, previous: number): string | null {
    if (previous <= 0) return null;
    const d = Math.round(((current - previous) / previous) * 100);
    if (d === 0) return "igual ao mês passado";
    return `${Math.abs(d)}% ${d > 0 ? "acima" : "abaixo"} do mês passado`;
  }

  return (
    <div className="animate-rise space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
            {monthLong(key)}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-[34px]">
            {firstName ? `${greeting()}, ${firstName}` : greeting()}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {hasData
              ? "Aqui está o retrato do seu mês, sem planilhas."
              : "Vamos começar com uma conversa simples sobre o seu dinheiro."}
          </p>
        </div>
        <button className="btn-primary" onClick={() => onNavigate("chat")}>
          <MessageCircle size={16} /> Conversar com a Clara
        </button>
      </div>

      {state.demo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold-100 bg-gold-50 px-4 py-2.5">
          <p className="flex items-center gap-2 text-[11.5px] font-medium text-ink/80">
            <Sparkles size={14} className="shrink-0 text-gold-500" />
            Você está explorando dados de exemplo para conhecer os gráficos e as dicas.
          </p>
          <button
            className="text-[11px] font-bold text-gold-500 underline underline-offset-2 transition hover:text-forest-700"
            onClick={() => {
              if (window.confirm("Limpar os dados de exemplo e começar do zero? Seu perfil será mantido.")) {
                clearDemoData();
              }
            }}
          >
            Começar do zero
          </button>
        </div>
      )}

      {/* Saldo */}
      <section className="relative overflow-hidden rounded-3xl bg-forest-800 p-6 text-white shadow-lift sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-forest-600/50 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-gold-400/10 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative grid gap-6 sm:grid-cols-[1.2fr_1fr] sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-200">
              Saldo do mês
            </p>
            <p className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              <Money value={now.balance} signed={now.balance < 0} />
            </p>
            <p className="mt-2 text-sm text-forest-100/90">
              {formatBRL(now.income, { cents: false })} em receitas ·{" "}
              {formatBRL(now.expense, { cents: false })} em despesas
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-4 py-2.5 text-sm font-semibold text-forest-900 transition hover:bg-gold-300"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={16} /> Nova transação
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                onClick={() => onNavigate("relatorios")}
              >
                Ver relatórios <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs text-forest-100">
              <span>Despesas sobre receitas</span>
              <span className="font-semibold text-white">{now.income > 0 ? `${expenseRatio}%` : "—"}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-forest-900/50">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  expenseRatio > 90 ? "bg-clay-400" : "bg-gold-400"
                }`}
                style={{ width: `${expenseRatio}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-forest-100/90">
              {now.income <= 0
                ? "Registre uma receita para eu calcular quanto do mês já foi usado."
                : expenseRatio > 90
                  ? "Quase tudo o que entrou já saiu. Vale olhar as categorias com carinho, sem pressa."
                  : `Ainda restam ${Math.max(0, 100 - expenseRatio)}% das receitas neste mês.`}
            </p>
            {cats[0] && (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-forest-100/80">
                <CategoryIcon id={cats[0].id} size={12} /> Maior gasto: {cats[0].label} ({cats[0].share}%)
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Indicadores */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Receitas"
          tone="income"
          value={<Money value={now.income} cents={false} />}
          hint={delta(now.income, prev.income) ?? "Some suas entradas pelo chat"}
          icon={<ArrowUpRight size={16} />}
        />
        <Stat
          label="Despesas"
          tone="expense"
          value={<Money value={now.expense} cents={false} />}
          hint={delta(now.expense, prev.expense) ?? "Registre um gasto para começar"}
          icon={<ArrowDownRight size={16} />}
        />
        <Stat
          label="Taxa de poupança"
          value={now.income > 0 ? `${savingsRate}%` : "—"}
          hint={
            now.income > 0
              ? savingsRate >= 20
                ? "Bom ritmo: acima de 20% do que entrou"
                : "Pequenos passos também contam"
              : "Aparece quando houver receitas no mês"
          }
          icon={<Sparkles size={16} />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="card p-5 sm:p-6">
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold">Receitas x despesas</h2>
                <p className="text-xs text-muted">Últimos 6 meses, com o mês atual em destaque.</p>
              </div>
              <button className="btn-ghost px-2.5 py-1.5 text-xs" onClick={() => onNavigate("relatorios")}>
                Detalhes <ArrowRight size={13} />
              </button>
            </div>
            <MonthBars data={series} compact />
          </section>

          <section className="card p-5 sm:p-6">
            <div className="mb-1 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold">Últimos registros</h2>
                <p className="text-xs text-muted">O que você contou para a Clara recentemente.</p>
              </div>
              <button className="btn-ghost px-2.5 py-1.5 text-xs" onClick={() => onNavigate("transacoes")}>
                Ver todos <ArrowRight size={13} />
              </button>
            </div>
            {recent.length === 0 ? (
              <div className="py-4">
                <EmptyState
                  icon={<MessageCircle size={20} />}
                  title="Nada registrado ainda"
                  body="Comece contando um gasto do dia. A Clara cuida da categoria e você confirma."
                  action={
                    <button className="btn-primary" onClick={() => onNavigate("chat")}>
                      <MessageCircle size={16} /> Abrir conversa
                    </button>
                  }
                />
              </div>
            ) : (
              <div>
                {recent.map((tx) => (
                  <TransactionRow
                    key={tx.id}
                    tx={tx}
                    onEdit={(t) => {
                      setEditing(t);
                      setFormOpen(true);
                    }}
                    onDelete={(t) => {
                      if (window.confirm(`Excluir “${t.description}”?`)) deleteTransaction(t.id);
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                <Target size={17} className="text-forest-700" /> Metas
              </h2>
              <button className="btn-ghost px-2 py-1 text-xs" onClick={() => onNavigate("metas")}>
                Ver <ArrowRight size={13} />
              </button>
            </div>
            {state.goals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line p-4 text-center">
                <p className="text-sm text-muted">Nenhuma meta ainda.</p>
                <button className="btn-secondary mt-3 w-full" onClick={() => onNavigate("metas")}>
                  <Plus size={15} /> Criar primeira meta
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {state.goals.slice(0, 3).map((g) => (
                  <GoalMini key={g.id} goal={g} />
                ))}
              </div>
            )}
          </section>

          {state.settings.tipsEnabled && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Sparkles size={17} className="text-gold-500" /> Agente financeiro
                </h2>
                <button className="text-[11px] font-semibold text-muted hover:text-forest-700" onClick={() => onNavigate("relatorios")}>
                  Ver tudo
                </button>
              </div>
              {insights.slice(0, 2).map((i) => (
                <InsightCard key={i.id} insight={i} />
              ))}
            </section>
          )}
        </div>
      </div>

      <TransactionForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initial={editing}
      />
    </div>
  );
}
