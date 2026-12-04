import { useEffect, useState } from "react";
import type { Transaction, TxType } from "../types";
import { categoriesFor } from "../lib/categories";
import { todayISO } from "../lib/format";
import { useStore } from "../lib/store";
import { Modal, Segmented } from "./ui";

function parseAmount(raw: string): number {
  let t = raw.replace(/[^\d.,]/g, "").trim();
  if (!t) return 0;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

export function TransactionForm({
  open,
  onClose,
  initial,
  defaultType = "expense",
}: {
  open: boolean;
  onClose: () => void;
  initial?: Transaction | null;
  defaultType?: TxType;
}) {
  const { addTransaction, updateTransaction } = useStore();
  const [type, setType] = useState<TxType>(defaultType);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categoriesFor(defaultType)[0].id);
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setType(initial.type);
      setAmount(String(initial.amount).replace(".", ","));
      setDescription(initial.description);
      setCategory(initial.category);
      setDate(initial.date);
    } else {
      setType(defaultType);
      setAmount("");
      setDescription("");
      setCategory(categoriesFor(defaultType)[0].id);
      setDate(todayISO());
    }
    setError("");
  }, [open, initial, defaultType]);

  function changeType(next: TxType) {
    setType(next);
    const options = categoriesFor(next);
    if (!options.some((c) => c.id === category)) setCategory(options[0].id);
  }

  function submit() {
    const value = parseAmount(amount);
    if (!value || value <= 0) {
      setError("Informe um valor maior que zero.");
      return;
    }
    const payload = {
      type,
      amount: value,
      description: description.trim() || categoriesFor(type).find((c) => c.id === category)?.label || "Transação",
      category,
      date,
      source: "manual" as const,
    };
    if (initial) {
      updateTransaction(initial.id, payload);
    } else {
      addTransaction(payload);
    }
    onClose();
  }

  const options = categoriesFor(type);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Editar transação" : "Nova transação"}
      subtitle="Você também pode registrar pelo chat, do jeito que preferir falar."
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary" onClick={submit}>
            {initial ? "Salvar alterações" : "Adicionar"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <Segmented value={type} onChange={changeType} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="tx-amount">
              Valor
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
                R$
              </span>
              <input
                id="tx-amount"
                inputMode="decimal"
                className="field pl-10"
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="tx-date">
              Data
            </label>
            <input
              id="tx-date"
              type="date"
              className="field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="tx-desc">
            Descrição
          </label>
          <input
            id="tx-desc"
            className="field"
            placeholder={type === "expense" ? "Ex.: almoço no restaurante" : "Ex.: salário do mês"}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={80}
          />
        </div>

        <div>
          <span className="label">Categoria</span>
          <div className="flex flex-wrap gap-2">
            {options.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${
                    active
                      ? "border-transparent text-white shadow-sm"
                      : "border-line bg-white text-muted hover:border-forest-300 hover:text-ink"
                  }`}
                  style={active ? { backgroundColor: c.color } : undefined}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && <p className="text-sm font-medium text-clay-600">{error}</p>}
      </div>
    </Modal>
  );
}
