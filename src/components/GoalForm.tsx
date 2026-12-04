import { useEffect, useState } from "react";
import type { Goal } from "../types";
import { formatBRL, todayISO } from "../lib/format";
import { useStore } from "../lib/store";
import { Modal, ProgressBar } from "./ui";

function parseAmount(raw: string): number {
  let t = raw.replace(/[^\d.,]/g, "").trim();
  if (!t) return 0;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

export function GoalForm({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial?: Goal | null;
}) {
  const { addGoal, updateGoal } = useStore();
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setTarget(String(initial.target).replace(".", ","));
      setSaved(String(initial.saved).replace(".", ","));
      setDeadline(initial.deadline ?? "");
    } else {
      setName("");
      setTarget("");
      setSaved("");
      setDeadline("");
    }
    setError("");
  }, [open, initial]);

  function submit() {
    const goalTarget = parseAmount(target);
    const goalSaved = parseAmount(saved);
    if (!name.trim()) {
      setError("Dê um nome para a sua meta.");
      return;
    }
    if (goalTarget <= 0) {
      setError("O valor da meta precisa ser maior que zero.");
      return;
    }
    if (goalSaved > goalTarget) {
      setError("O valor já guardado não pode ser maior que a meta.");
      return;
    }
    const payload = {
      name: name.trim(),
      target: goalTarget,
      saved: goalSaved,
      deadline: deadline || undefined,
    };
    if (initial) updateGoal(initial.id, payload);
    else addGoal(payload);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar meta" : "Criar meta"}
      subtitle="Metas pequenas e possíveis costumam durar mais. Você pode ajustar depois."
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary" onClick={submit}>
            {initial ? "Salvar" : "Criar meta"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="goal-name">
            Nome da meta
          </label>
          <input
            id="goal-name"
            className="field"
            placeholder="Ex.: reserva de emergência"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="goal-target">
              Quanto quer juntar
            </label>
            <input
              id="goal-target"
              inputMode="decimal"
              className="field"
              placeholder="0,00"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="goal-saved">
              Já guardado (opcional)
            </label>
            <input
              id="goal-saved"
              inputMode="decimal"
              className="field"
              placeholder="0,00"
              value={saved}
              onChange={(e) => setSaved(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="goal-deadline">
            Prazo (opcional)
          </label>
          <input
            id="goal-deadline"
            type="date"
            className="field"
            min={todayISO()}
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>
        {error && <p className="text-sm font-medium text-clay-600">{error}</p>}
        <p className="rounded-2xl bg-paper px-4 py-3 text-xs leading-relaxed text-muted">
          A Clara não movimenta dinheiro. O valor guardado aqui serve para você acompanhar seu próprio
          progresso.
        </p>
      </div>
    </Modal>
  );
}

export function ContributeModal({
  goal,
  onClose,
}: {
  goal: Goal | null;
  onClose: () => void;
}) {
  const { contributeGoal } = useStore();
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (goal) setAmount("");
  }, [goal]);

  if (!goal) return null;
  const missing = Math.max(0, goal.target - goal.saved);

  function submit(value?: number) {
    const v = value ?? parseAmount(amount);
    if (v <= 0) return;
    contributeGoal(goal!.id, v);
    onClose();
  }

  return (
    <Modal
      open={Boolean(goal)}
      onClose={onClose}
      title="Guardar nesta meta"
      subtitle={`“${goal.name}” · faltam ${formatBRL(missing)}`}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary" onClick={() => submit()}>
            Guardar
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-paper p-4">
          <div className="mb-2 flex justify-between text-xs font-medium text-muted">
            <span>Progresso atual</span>
            <span>{Math.round((goal.saved / goal.target) * 100)}%</span>
          </div>
          <ProgressBar value={goal.saved} max={goal.target} />
          <p className="mt-2 text-xs text-muted">
            {formatBRL(goal.saved)} de {formatBRL(goal.target)}
          </p>
        </div>
        <div>
          <label className="label" htmlFor="contrib-amount">
            Quanto você quer guardar agora
          </label>
          <input
            id="contrib-amount"
            inputMode="decimal"
            className="field"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[50, 100, 200].map((v) => (
            <button
              key={v}
              className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-forest-300 hover:text-forest-700"
              onClick={() => setAmount(String(v))}
            >
              + {formatBRL(v, { cents: false })}
            </button>
          ))}
          <button
            className="rounded-full border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-700 transition hover:bg-forest-100"
            onClick={() => submit(missing)}
          >
            Completar meta
          </button>
        </div>
      </div>
    </Modal>
  );
}
