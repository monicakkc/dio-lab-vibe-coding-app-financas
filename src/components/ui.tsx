import { useEffect } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { TxType } from "../types";
import { getCategory } from "../lib/categories";
import { formatBRL } from "../lib/format";
import { useStore } from "../lib/store";
import {
  Car,
  CircleEllipsis,
  Coins,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  PawPrint,
  ReceiptText,
  ShoppingBag,
  Ticket,
  TrendingUp,
  Undo2,
  Utensils,
  Wallet,
} from "lucide-react";

const ICONS: Record<string, typeof Wallet> = {
  alimentacao: Utensils,
  transporte: Car,
  moradia: Home,
  saude: HeartPulse,
  lazer: Ticket,
  contas: ReceiptText,
  educacao: GraduationCap,
  compras: ShoppingBag,
  pets: PawPrint,
  outros: CircleEllipsis,
  salario: Wallet,
  freelance: Laptop,
  investimentos: TrendingUp,
  reembolso: Undo2,
  "outras-receitas": Coins,
};

export function CategoryIcon({ id, size = 16 }: { id: string; size?: number }) {
  const Icon = ICONS[id] ?? CircleEllipsis;
  return <Icon size={size} strokeWidth={2} />;
}

export function CategoryBadge({ id, small }: { id: string; small?: boolean }) {
  const cat = getCategory(id);
  return (
    <span
      className={`pill ${small ? "px-2.5 py-0.5 text-[11px]" : ""}`}
      style={{ backgroundColor: cat.soft, color: cat.color }}
    >
      <CategoryIcon id={id} size={small ? 12 : 14} />
      {cat.label}
    </span>
  );
}

export function Money({
  value,
  cents = true,
  className = "",
  signed = false,
}: {
  value: number;
  cents?: boolean;
  className?: string;
  signed?: boolean;
}) {
  const { state } = useStore();
  if (state.settings.hideAmounts) {
    return <span className={className}>R$ ••••</span>;
  }
  const text = formatBRL(Math.abs(value), { cents });
  if (!signed) return <span className={className}>{text}</span>;
  const sign = value < 0 ? "−" : "+";
  return (
    <span className={className}>
      {sign} {text}
    </span>
  );
}

export function ProgressBar({
  value,
  max,
  color = "#1F6453",
  track = "#EDEAE1",
  height = 8,
}: {
  value: number;
  max: number;
  color?: string;
  track?: string;
  height?: number;
}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div
      className="w-full overflow-hidden rounded-full"
      style={{ height, backgroundColor: track }}
      role="progressbar"
      aria-valuenow={Math.round(ratio * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${ratio * 100}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function Segmented({
  value,
  onChange,
}: {
  value: TxType;
  onChange: (v: TxType) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-full bg-paper p-1">
      <button
        type="button"
        onClick={() => onChange("expense")}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
          value === "expense" ? "bg-white text-clay-600 shadow-sm" : "text-muted hover:text-ink"
        }`}
      >
        Despesa
      </button>
      <button
        type="button"
        onClick={() => onChange("income")}
        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
          value === "income" ? "bg-white text-forest-700 shadow-sm" : "text-muted hover:text-ink"
        }`}
      >
        Receita
      </button>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 w-full ${width} animate-pop rounded-t-3xl border border-line bg-white p-6 shadow-lift sm:rounded-3xl`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
          </div>
          <button className="icon-btn shrink-0" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto thin-scrollbar">{children}</div>
        {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white/60 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
        {icon}
      </div>
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "neutral" | "income" | "expense";
  icon?: ReactNode;
}) {
  const color =
    tone === "income" ? "text-forest-700" : tone === "expense" ? "text-clay-600" : "text-ink";
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
        {icon && <span className="text-muted">{icon}</span>}
      </div>
      <p className={`mt-2 font-display text-[26px] font-semibold leading-tight ${color}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
