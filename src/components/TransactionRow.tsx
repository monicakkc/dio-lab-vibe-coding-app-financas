import { Pencil, Trash2 } from "lucide-react";
import type { Transaction } from "../types";
import { getCategory } from "../lib/categories";
import { relativeDay } from "../lib/format";
import { CategoryIcon, Money } from "./ui";

export function TransactionRow({
  tx,
  onEdit,
  onDelete,
  showActions = true,
}: {
  tx: Transaction;
  onEdit?: (tx: Transaction) => void;
  onDelete?: (tx: Transaction) => void;
  showActions?: boolean;
}) {
  const cat = getCategory(tx.category);
  const actions = showActions && (onEdit || onDelete);

  return (
    <div className="group flex items-center gap-3 border-b border-line/70 py-3 last:border-0">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
        style={{ backgroundColor: cat.soft, color: cat.color }}
      >
        <CategoryIcon id={tx.category} size={18} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-medium leading-tight text-ink">{tx.description}</p>
        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
          <span>{relativeDay(tx.date)}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{cat.label}</span>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p
          className={`text-[14px] font-semibold tabular-nums ${
            tx.type === "income" ? "text-forest-700" : "text-ink"
          }`}
        >
          <Money value={tx.type === "income" ? tx.amount : -tx.amount} signed />
        </p>
      </div>

      {actions && (
        <div className="flex shrink-0 items-center gap-0.5 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          {onEdit && (
            <button className="icon-btn h-8 w-8" onClick={() => onEdit(tx)} aria-label={`Editar ${tx.description}`}>
              <Pencil size={14} />
            </button>
          )}
          {onDelete && (
            <button
              className="icon-btn h-8 w-8 hover:bg-clay-50 hover:text-clay-600"
              onClick={() => onDelete(tx)}
              aria-label={`Excluir ${tx.description}`}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
