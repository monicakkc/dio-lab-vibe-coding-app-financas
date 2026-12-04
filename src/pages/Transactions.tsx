import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Inbox, Plus, Search } from "lucide-react";
import type { Transaction, TxType } from "../types";
import { useStore } from "../lib/store";
import { ALL_CATEGORIES, getCategory } from "../lib/categories";
import { currentMonthKey, formatBRL, monthKey, monthLong, relativeDay } from "../lib/format";
import { TransactionForm } from "../components/TransactionForm";
import { TransactionRow } from "../components/TransactionRow";
import { EmptyState } from "../components/ui";

type Filter = "all" | TxType;

export function Transactions() {
  const { state, deleteTransaction } = useStore();
  const [month, setMonth] = useState<string>(currentMonthKey());
  const [type, setType] = useState<Filter>("all");
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const months = useMemo(() => {
    const set = new Set(state.transactions.map((t) => monthKey(t.date)));
    set.add(currentMonthKey());
    return [...set].sort().reverse();
  }, [state.transactions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.transactions
      .filter((t) => (month === "all" ? true : monthKey(t.date) === month))
      .filter((t) => (type === "all" ? true : t.type === type))
      .filter((t) => (category === "all" ? true : t.category === category))
      .filter((t) =>
        q
          ? t.description.toLowerCase().includes(q) ||
            getCategory(t.category).label.toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt.localeCompare(a.createdAt)));
  }, [state.transactions, month, type, category, query]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filtered) {
      if (t.type === "income") income += t.amount;
      else expense += t.amount;
    }
    return { income, expense, balance: income - expense };
  }, [filtered]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of filtered) {
      const list = map.get(t.date) ?? [];
      list.push(t);
      map.set(t.date, list);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="animate-rise space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Seus registros</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Transações</h1>
          <p className="mt-1 text-sm text-muted">
            Tudo o que você contou para a Clara, organizado e fácil de revisar.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus size={16} /> Nova transação
        </button>
      </div>

      <section className="card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex rounded-full bg-paper p-1">
            {(
              [
                { id: "all", label: "Todas" },
                { id: "income", label: "Receitas" },
                { id: "expense", label: "Despesas" },
              ] as { id: Filter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setType(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  type === f.id ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="field py-2.5 pl-9"
              placeholder="Buscar por descrição ou categoria"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Buscar transações"
            />
          </div>

          <div className="flex gap-2">
            <select
              className="field w-auto py-2.5 pr-8 text-sm"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              aria-label="Filtrar por mês"
            >
              <option value="all">Todos os meses</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLong(m)}
                </option>
              ))}
            </select>
            <select
              className="field w-auto max-w-[160px] py-2.5 pr-8 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filtrar por categoria"
            >
              <option value="all">Categorias</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-line pt-3 text-xs text-muted">
          <span>
            <strong className="font-semibold text-ink">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "registro" : "registros"}
          </span>
          <span className="inline-flex items-center gap-1 text-forest-700">
            <ArrowUpRight size={13} /> {formatBRL(totals.income)}
          </span>
          <span className="inline-flex items-center gap-1 text-clay-600">
            <ArrowDownRight size={13} /> {formatBRL(totals.expense)}
          </span>
          <span>
            Saldo:{" "}
            <strong className={totals.balance >= 0 ? "text-forest-700" : "text-clay-600"}>
              {formatBRL(totals.balance)}
            </strong>
          </span>
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Inbox size={20} />}
          title="Nenhum registro por aqui"
          body={
            state.transactions.length === 0
              ? "Comece contando um gasto no chat ou adicionando uma transação manualmente."
              : "Tente ajustar os filtros ou buscar por outro termo."
          }
          action={
            state.transactions.length === 0 ? (
              <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true); }}>
                <Plus size={16} /> Adicionar transação
              </button>
            ) : (
              <button
                className="btn-secondary"
                onClick={() => {
                  setMonth("all");
                  setType("all");
                  setCategory("all");
                  setQuery("");
                }}
              >
                Limpar filtros
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {grouped.map(([date, txs]) => (
            <section key={date} className="card p-4 sm:p-5">
              <div className="mb-1 flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wide text-muted">{relativeDay(date)}</h2>
                <span className="text-[11px] text-muted">
                  {formatBRL(
                    txs.reduce((acc, t) => acc + (t.type === "income" ? t.amount : -t.amount), 0),
                  )}
                </span>
              </div>
              {txs.map((tx) => (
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
            </section>
          ))}
        </div>
      )}

      <TransactionForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initial={editing}
      />
    </div>
  );
}
