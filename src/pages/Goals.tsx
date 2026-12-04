import { useState } from "react";
import { CalendarDays, Check, Pencil, Plus, Target, Trash2, Trophy } from "lucide-react";
import type { Goal } from "../types";
import { useStore } from "../lib/store";
import { formatBRL, fromISO, pct, todayISO } from "../lib/format";
import { GoalForm, ContributeModal } from "../components/GoalForm";
import { EmptyState, ProgressBar } from "../components/ui";

function daysLeft(deadline?: string): number | null {
  if (!deadline) return null;
  const diff = fromISO(deadline).getTime() - fromISO(todayISO()).getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function Goals() {
  const { state, deleteGoal } = useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [contributing, setContributing] = useState<Goal | null>(null);

  const totalTarget = state.goals.reduce((acc, g) => acc + g.target, 0);
  const totalSaved = state.goals.reduce((acc, g) => acc + g.saved, 0);
  const completed = state.goals.filter((g) => g.saved >= g.target).length;

  return (
    <div className="animate-rise space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Um passo de cada vez</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Metas</h1>
          <p className="mt-1 text-sm text-muted">
            Dê um destino ao dinheiro que sobra. A Clara só acompanha — quem guarda é você.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus size={16} /> Nova meta
        </button>
      </div>

      {state.goals.length > 0 && (
        <section className="relative overflow-hidden rounded-3xl bg-forest-800 p-6 text-white shadow-lift">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-forest-600/50 blur-2xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-forest-200">
                Guardado no total
              </p>
              <p className="mt-1 font-display text-4xl font-semibold">
                {formatBRL(totalSaved, { cents: false })}
              </p>
              <p className="mt-1 text-sm text-forest-100/90">
                de {formatBRL(totalTarget, { cents: false })} em {state.goals.length}{" "}
                {state.goals.length === 1 ? "meta" : "metas"}
              </p>
            </div>
            <div className="w-full max-w-xs">
              <div className="mb-1.5 flex justify-between text-xs text-forest-100">
                <span>Progresso geral</span>
                <span className="font-semibold text-white">{pct(totalSaved, totalTarget)}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-forest-900/50">
                <div
                  className="h-full rounded-full bg-gold-400 transition-all duration-700"
                  style={{ width: `${pct(totalSaved, totalTarget)}%` }}
                />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-forest-100/80">
                <Trophy size={12} /> {completed} de {state.goals.length} concluída{completed === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </section>
      )}

      {state.goals.length === 0 ? (
        <EmptyState
          icon={<Target size={20} />}
          title="Sua primeira meta começa pequena"
          body="Pode ser uma reserva de emergência, um curso ou uma viagem. Defina um valor possível e acompanhe aos poucos."
          action={
            <button className="btn-primary" onClick={() => setFormOpen(true)}>
              <Plus size={16} /> Criar meta
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {state.goals.map((goal) => {
            const progress = pct(goal.saved, goal.target);
            const done = goal.saved >= goal.target;
            const missing = Math.max(0, goal.target - goal.saved);
            const left = daysLeft(goal.deadline);

            return (
              <article key={goal.id} className="card flex flex-col p-5">
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                      done ? "bg-gold-100 text-gold-500" : "bg-forest-50 text-forest-700"
                    }`}
                  >
                    {done ? <Trophy size={20} /> : <Target size={20} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="truncate font-display text-lg font-semibold leading-tight">{goal.name}</h2>
                      <div className="flex shrink-0 gap-0.5">
                        <button
                          className="icon-btn h-8 w-8"
                          onClick={() => {
                            setEditing(goal);
                            setFormOpen(true);
                          }}
                          aria-label={`Editar ${goal.name}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="icon-btn h-8 w-8 hover:bg-clay-50 hover:text-clay-600"
                          onClick={() => {
                            if (window.confirm(`Excluir a meta “${goal.name}”?`)) deleteGoal(goal.id);
                          }}
                          aria-label={`Excluir ${goal.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                      {goal.deadline ? (
                        <>
                          <CalendarDays size={11} />
                          {left !== null && left >= 0
                            ? `faltam ${left} dia${left === 1 ? "" : "s"}`
                            : "prazo encerrado"}
                        </>
                      ) : (
                        "sem prazo definido"
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <p className="text-sm">
                      <span className="font-semibold text-ink">{formatBRL(goal.saved, { cents: false })}</span>
                      <span className="text-muted"> de {formatBRL(goal.target, { cents: false })}</span>
                    </p>
                    <span className={`text-xs font-bold ${done ? "text-gold-500" : "text-forest-700"}`}>
                      {progress}%
                    </span>
                  </div>
                  <ProgressBar value={goal.saved} max={goal.target} color={done ? "#E8B44A" : "#1F6453"} />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  {done ? (
                    <span className="pill bg-gold-50 text-[11px] text-gold-500">
                      <Check size={12} /> Meta concluída
                    </span>
                  ) : (
                    <p className="text-[11px] text-muted">
                      Faltam {formatBRL(missing, { cents: false })}
                    </p>
                  )}
                  {!done && (
                    <button className="btn-secondary px-3.5 py-2 text-xs" onClick={() => setContributing(goal)}>
                      <Plus size={14} /> Guardar
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="rounded-2xl border border-line bg-white/70 px-4 py-3 text-xs leading-relaxed text-muted">
        A Clara não move dinheiro nem acessa suas contas. O progresso é atualizado por você, para
        manter o hábito de acompanhar — sem cobrança.
      </p>

      <GoalForm open={formOpen} onClose={() => setFormOpen(false)} initial={editing} />
      <ContributeModal goal={contributing} onClose={() => setContributing(null)} />
    </div>
  );
}
