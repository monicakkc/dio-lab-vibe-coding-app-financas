import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Lightbulb, Sparkles, TriangleAlert } from "lucide-react";
import { useStore } from "../lib/store";
import {
  buildInsights,
  expensesByCategory,
  monthlySeries,
  summarize,
  type Insight,
} from "../lib/insights";
import {
  currentMonthKey,
  formatBRL,
  fromISO,
  monthKey,
  monthLong,
  monthShort,
  pct,
  shiftMonthKey,
} from "../lib/format";
import { Donut, MonthBars } from "../components/Charts";
import { Stat } from "../components/ui";

const TONE = {
  good: { wrap: "border-forest-200 bg-forest-50", icon: "bg-forest-100 text-forest-700", Icon: Sparkles },
  info: { wrap: "border-gold-100 bg-gold-50", icon: "bg-gold-100 text-gold-500", Icon: Lightbulb },
  warn: { wrap: "border-clay-100 bg-clay-50", icon: "bg-clay-100 text-clay-600", Icon: TriangleAlert },
} as const;

function InsightBlock({ insight }: { insight: Insight }) {
  const t = TONE[insight.tone];
  return (
    <div className={`rounded-2xl border p-4 ${t.wrap}`}>
      <div className="flex items-start gap-3">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${t.icon}`}>
          <t.Icon size={16} />
        </span>
        <div>
          <p className="text-[13.5px] font-semibold leading-snug">{insight.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{insight.body}</p>
        </div>
      </div>
    </div>
  );
}

export function Reports() {
  const { state } = useStore();
  const [month, setMonth] = useState(currentMonthKey());

  const months = useMemo(() => {
    const set = new Set(state.transactions.map((t) => monthKey(t.date)));
    set.add(currentMonthKey());
    return [...set].sort().reverse();
  }, [state.transactions]);

  const ref = fromISO(`${month}-01`);
  const summary = summarize(state.transactions, month);
  const prev = summarize(state.transactions, shiftMonthKey(month, -1));
  const series = monthlySeries(state.transactions, 6, ref);
  const cats = expensesByCategory(state.transactions, month);
  const insights = buildInsights(state.transactions, state.goals, ref);
  const hasData = summary.income > 0 || summary.expense > 0;

  const expenseChange =
    prev.expense > 0 ? Math.round(((summary.expense - prev.expense) / prev.expense) * 100) : null;
  const incomeChange =
    prev.income > 0 ? Math.round(((summary.income - prev.income) / prev.income) * 100) : null;

  return (
    <div className="animate-rise space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Entenda seu mês</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Relatórios</h1>
          <p className="mt-1 text-sm text-muted">
            Gráficos simples, explicações curtas e dicas só quando fazem sentido.
          </p>
        </div>
        <select
          className="field w-auto py-2.5 pr-8 text-sm"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          aria-label="Escolher mês do relatório"
        >
          {months.map((m) => (
            <option key={m} value={m}>
              {monthLong(m)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Receitas"
          tone="income"
          value={formatBRL(summary.income, { cents: false })}
          hint={
            incomeChange === null
              ? "Sem base de comparação"
              : `${Math.abs(incomeChange)}% ${incomeChange >= 0 ? "acima" : "abaixo"} do mês anterior`
          }
          icon={<ArrowUpRight size={16} />}
        />
        <Stat
          label="Despesas"
          tone="expense"
          value={formatBRL(summary.expense, { cents: false })}
          hint={
            expenseChange === null
              ? "Sem base de comparação"
              : `${Math.abs(expenseChange)}% ${expenseChange >= 0 ? "acima" : "abaixo"} do mês anterior`
          }
          icon={<ArrowDownRight size={16} />}
        />
        <Stat
          label="Saldo do mês"
          value={formatBRL(summary.balance, { cents: false })}
          hint={
            summary.income > 0
              ? `${pct(Math.max(0, summary.balance), summary.income)}% das receitas ficaram com você`
              : "Registre receitas para calcular"
          }
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold">Receitas x despesas</h2>
          <p className="mb-1 text-xs text-muted">Seis meses até {monthLong(month)}.</p>
          <MonthBars data={series} />
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-xl font-semibold">Para onde vai o dinheiro</h2>
          <p className="mb-4 text-xs text-muted">Despesas por categoria em {monthLong(month)}.</p>
          {hasData ? (
            <Donut data={cats} total={summary.expense} />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-line text-sm text-muted">
              Sem despesas registradas neste mês.
            </div>
          )}
        </section>
      </div>

      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles size={17} className="text-gold-500" />
          <h2 className="font-display text-xl font-semibold">Leitura do agente financeiro</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {insights.map((i) => (
            <InsightBlock key={i.id} insight={i} />
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          As sugestões são educativas e opcionais. Elas se baseiam apenas nas transações registradas
          aqui — não são recomendação de investimento.
        </p>
      </section>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-5 sm:px-6">
          <div>
            <h2 className="font-display text-xl font-semibold">Comparativo mês a mês</h2>
            <p className="text-xs text-muted">Saldo = receitas menos despesas.</p>
          </div>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-y border-line bg-paper/60 text-left text-[11px] uppercase tracking-wide text-muted">
                <th className="px-5 py-2.5 font-semibold sm:px-6">Mês</th>
                <th className="px-4 py-2.5 text-right font-semibold">Receitas</th>
                <th className="px-4 py-2.5 text-right font-semibold">Despesas</th>
                <th className="px-5 py-2.5 text-right font-semibold sm:px-6">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((row) => (
                <tr
                  key={row.key}
                  className={`border-b border-line/70 last:border-0 ${
                    row.key === month ? "bg-forest-50/50" : ""
                  }`}
                >
                  <td className="px-5 py-3 font-medium capitalize sm:px-6">
                    {monthShort(row.key)} <span className="text-muted">{row.key.slice(0, 4)}</span>
                    {row.key === month && (
                      <span className="ml-2 rounded-full bg-forest-100 px-2 py-0.5 text-[10px] font-bold text-forest-700">
                        atual
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-forest-700">
                    {formatBRL(row.income, { cents: false })}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-clay-600">
                    {formatBRL(row.expense, { cents: false })}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-semibold tabular-nums sm:px-6 ${
                      row.balance >= 0 ? "text-ink" : "text-clay-600"
                    }`}
                  >
                    {formatBRL(row.balance, { cents: false })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="rounded-2xl border border-line bg-white/70 px-4 py-3 text-xs leading-relaxed text-muted">
        Os relatórios refletem apenas o que foi registrado. Se um gasto ficou de fora, o retrato do
        mês também fica — e tudo bem: você pode adicionar depois.
      </p>
    </div>
  );
}
