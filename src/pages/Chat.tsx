import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Lock,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { ChatMessage, Draft, TxType } from "../types";
import { useStore } from "../lib/store";
import { categoriesFor, getCategory } from "../lib/categories";
import {
  currentMonthKey,
  formatBRL,
  formatDate,
  monthLong,
  pct,
  uid,
} from "../lib/format";
import { detectIntent, parseTransaction } from "../lib/parser";
import {
  buildInsights,
  expensesByCategory,
  summarize,
} from "../lib/insights";
import { CategoryBadge, CategoryIcon, Money, Segmented } from "../components/ui";

const SUGGESTIONS = [
  "Gastei 32 no almoço",
  "Recebi 3.500 de salário",
  "Paguei 28 de uber ontem",
  "Quanto gastei este mês?",
  "Como estão minhas metas?",
  "Me dá uma dica",
];

function parseAmountInput(raw: string): number {
  let t = raw.replace(/[^\d.,]/g, "").trim();
  if (!t) return 0;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const n = parseFloat(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function DraftCard({
  message,
  onConfirm,
  onCancel,
}: {
  message: ChatMessage;
  onConfirm: (draft: Draft) => void;
  onCancel: () => void;
}) {
  const draft = message.draft!;
  const [type, setType] = useState<TxType>(draft.type);
  const [amount, setAmount] = useState(String(draft.amount).replace(".", ","));
  const [description, setDescription] = useState(draft.description);
  const [category, setCategory] = useState(draft.category);
  const [date, setDate] = useState(draft.date);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(draft.confidence < 0.65);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing) {
      cardRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
    }
  }, [editing]);

  if (draft.status === "confirmed") {
    return (
      <div className="mt-2 flex items-center gap-2 rounded-2xl border border-forest-200 bg-forest-50 px-3.5 py-2.5 text-xs font-medium text-forest-800">
        <Check size={14} /> Registrado: {draft.description} · {formatBRL(draft.amount)} ·{" "}
        {formatDate(draft.date)}
      </div>
    );
  }
  if (draft.status === "cancelled") {
    return (
      <div className="mt-2 flex items-center gap-2 rounded-2xl border border-line bg-paper px-3.5 py-2.5 text-xs text-muted">
        <X size={14} /> Registro cancelado — nada foi salvo.
      </div>
    );
  }

  const confidence =
    draft.confidence >= 0.85
      ? { label: "Alta confiança", cls: "bg-forest-50 text-forest-700" }
      : draft.confidence >= 0.65
        ? { label: "Confira os detalhes", cls: "bg-gold-50 text-gold-500" }
        : { label: "Revise com atenção", cls: "bg-clay-50 text-clay-600" };

  const cat = getCategory(category);

  if (!editing) {
    return (
      <div className="mt-2.5 rounded-2xl border border-line bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
            Confira antes de salvar
          </span>
          <span className={`pill text-[10px] ${confidence.cls}`}>{confidence.label}</span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
            style={{ backgroundColor: cat.soft, color: cat.color }}
          >
            <CategoryIcon id={category} size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{description}</p>
            <p className="mt-0.5 text-[11px] text-muted">
              {type === "income" ? "Receita" : "Despesa"} · {cat.label} · {formatDate(date)}
            </p>
          </div>
          <p className="shrink-0 font-display text-lg font-semibold">
            {formatBRL(parseAmountInput(amount))}
          </p>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            className="text-[11px] font-semibold text-muted underline underline-offset-2 transition hover:text-forest-700"
            onClick={() => setEditing(true)}
          >
            Ajustar detalhes
          </button>
          <div className="flex gap-2">
            <button className="btn-ghost px-3 py-2 text-xs" onClick={onCancel}>
              Cancelar
            </button>
            <button className="btn-primary px-4 py-2 text-xs" onClick={submit}>
              <Check size={14} /> Confirmar
            </button>
          </div>
        </div>
      </div>
    );
  }

  function submit() {
    const value = parseAmountInput(amount);
    if (value <= 0) {
      setError("Informe um valor maior que zero.");
      return;
    }
    onConfirm({
      ...draft,
      type,
      amount: value,
      description:
        description.trim() || categoriesFor(type).find((c) => c.id === category)?.label || "Transação",
      category,
      date,
    });
  }

  return (
    <div ref={cardRef} className="mt-2.5 rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
          Confira antes de salvar
        </span>
        <span className={`pill text-[10px] ${confidence.cls}`}>{confidence.label}</span>
      </div>

      <Segmented value={type} onChange={(t) => {
        setType(t);
        if (!categoriesFor(t).some((c) => c.id === category)) setCategory(categoriesFor(t)[0].id);
      }} />

      <div className="mt-3 grid gap-3 sm:grid-cols-[1.1fr_1fr]">
        <div>
          <label className="label" htmlFor={`amt-${message.id}`}>
            Valor
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
              R$
            </span>
            <input
              id={`amt-${message.id}`}
              className="field py-2.5 pl-9 font-semibold"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor={`date-${message.id}`}>
            Data
          </label>
          <input
            id={`date-${message.id}`}
            type="date"
            className="field py-2.5"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-3">
        <label className="label" htmlFor={`desc-${message.id}`}>
          Descrição
        </label>
        <input
          id={`desc-${message.id}`}
          className="field py-2.5"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={80}
        />
      </div>

      <div className="mt-3">
        <span className="label">Categoria sugerida</span>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {categoriesFor(type).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition ${
                category === c.id
                  ? "border-transparent text-white"
                  : "border-line text-muted hover:border-forest-300 hover:text-ink"
              }`}
              style={category === c.id ? { backgroundColor: c.color } : undefined}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-2 text-xs font-medium text-clay-600">{error}</p>}

      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          className="text-[11px] font-semibold text-muted underline underline-offset-2 transition hover:text-forest-700"
          onClick={() => setEditing(false)}
        >
          Voltar ao resumo
        </button>
        <div className="flex gap-2">
          <button className="btn-ghost px-3 py-2 text-xs" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn-primary px-4 py-2 text-xs" onClick={submit}>
            <Check size={14} /> Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}

export function Chat() {
  const { state, addChat, patchChat, addTransaction, resetChat } = useStore();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const key = currentMonthKey();
  const summary = summarize(state.transactions, key);
  const cats = expensesByCategory(state.transactions, key);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const last = state.chat[state.chat.length - 1];
    const node = last ? el.querySelector<HTMLElement>(`[data-msg="${last.id}"]`) : null;
    if (node && node.offsetHeight > el.clientHeight * 0.6) {
      el.scrollTop = node.offsetTop - 8;
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [state.chat.length, typing]);

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const firstName = state.profile.name.split(" ")[0] || "";

  function later(fn: () => void, delay = 550) {
    const id = window.setTimeout(fn, delay);
    timers.current.push(id);
  }

  const replies = useMemo(() => {
    const top = cats[0];
    return {
      greeting: firstName
        ? `Oi, ${firstName}! Tudo bem? Pode me contar um gasto ou uma receita do seu jeito. Eu organizo e você confirma.`
        : "Oi! Pode me contar um gasto ou uma receita do seu jeito. Eu organizo e você confirma.",
      summary:
        summary.income === 0 && summary.expense === 0
          ? `Ainda não tenho registros em ${monthLong(key)}. Comece com algo como “gastei 25 no almoço”.`
          : `Em ${monthLong(key)} você tem ${formatBRL(summary.income)} de receitas, ${formatBRL(summary.expense)} de despesas e saldo de ${formatBRL(summary.balance)}.` +
            (top ? ` A categoria que mais pesa é ${top.label}, com ${formatBRL(top.total)} (${top.share}% das despesas).` : ""),
      expenses:
        summary.expense === 0
          ? "Você ainda não registrou despesas neste mês. Me conte a primeira — por exemplo: “paguei 18 no café”."
          : `Neste mês você gastou ${formatBRL(summary.expense)}.` +
            (top
              ? ` A maior parte foi com ${top.label}: ${formatBRL(top.total)}, ou ${top.share}% do total. Quer olhar uma categoria específica?`
              : ""),
      goals:
        state.goals.length === 0
          ? "Você ainda não tem metas. Posso te ajudar a criar uma na aba Metas — uma reserva de emergência é um bom começo."
          : "Suas metas: " +
            state.goals
              .map(
                (g) =>
                  `${g.name} (${pct(g.saved, g.target)}%, faltam ${formatBRL(Math.max(0, g.target - g.saved))})`,
              )
              .join(" · ") +
            ".",
      tip:
        buildInsights(state.transactions, state.goals)[0]?.body ??
        "Registre alguns gastos e eu começo a encontrar padrões para te dar dicas.",
      help:
        "Você pode falar naturalmente: “gastei 42 no almoço”, “recebi 3.500 de salário” ou “paguei 28 de uber ontem”. Também pode perguntar “quanto gastei este mês?”, “como estão minhas metas?” ou pedir uma dica. Eu sempre mostro o registro antes de salvar.",
    };
  }, [summary, cats, state.goals, state.transactions, key, firstName]);

  function respond(text: string) {
    const intent = detectIntent(text);

    if (intent === "greeting") {
      addChat({ role: "assistant", text: replies.greeting });
      return;
    }
    if (intent === "summary") {
      addChat({ role: "assistant", text: replies.summary });
      return;
    }
    if (intent === "expenses") {
      addChat({ role: "assistant", text: replies.expenses });
      return;
    }
    if (intent === "goals") {
      addChat({ role: "assistant", text: replies.goals });
      return;
    }
    if (intent === "tip") {
      addChat({ role: "assistant", text: `💡 ${replies.tip}` });
      return;
    }
    if (intent === "help") {
      addChat({ role: "assistant", text: replies.help });
      return;
    }

    const parsed = parseTransaction(text);
    if (parsed.amount === null) {
      addChat({
        role: "assistant",
        text: "Entendi o contexto, mas não encontrei o valor. Me diga quanto foi — por exemplo: “gastei 25 no lanche”.",
      });
      return;
    }

    addChat({
      role: "assistant",
      text: "Entendi assim. Confere para mim?",
      draft: {
        id: uid(),
        type: parsed.type,
        amount: parsed.amount,
        description: parsed.description,
        category: parsed.category,
        date: parsed.date,
        confidence: parsed.confidence,
        status: "pending",
      },
    });
  }

  function send(text: string) {
    const value = text.trim();
    if (!value) return;
    addChat({ role: "user", text: value });
    setInput("");
    setTyping(true);
    later(() => {
      setTyping(false);
      respond(value);
    });
  }

  function confirmDraft(message: ChatMessage, draft: Draft) {
    addTransaction({
      type: draft.type,
      amount: draft.amount,
      description: draft.description,
      category: draft.category,
      date: draft.date,
      source: "chat",
    });
    patchChat(message.id, { draft: { ...draft, status: "confirmed" } });

    const delta = draft.type === "income" ? draft.amount : -draft.amount;
    const newBalance = summary.balance + delta;
    later(() => {
      addChat({
        role: "assistant",
        text: `Pronto! ${formatBRL(draft.amount)} em ${getCategory(draft.category).label} foi registrado. Seu saldo de ${monthLong(key)} agora é ${formatBRL(newBalance)}. Quer registrar mais alguma coisa?`,
      });
    }, 350);
  }

  function cancelDraft(message: ChatMessage) {
    if (!message.draft) return;
    patchChat(message.id, { draft: { ...message.draft, status: "cancelled" } });
    later(() => {
      addChat({
        role: "assistant",
        text: "Tudo bem, não salvei nada. Pode me contar de outro jeito que eu tento de novo.",
      });
    }, 300);
  }

  return (
    <div className="animate-rise">
      <div className="grid gap-4 xl:grid-cols-[1fr_280px]">
        <section className="card flex h-[calc(100dvh-10.5rem)] flex-col overflow-hidden lg:h-[calc(100vh-6rem)]">
          <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-700 text-gold-400">
              <Sparkles size={18} />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-forest-400" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-lg font-semibold leading-tight">Clara</h1>
              <p className="text-[11px] text-muted">Agente financeiro · responde na hora</p>
            </div>
            <button
              className="icon-btn"
              onClick={() => {
                if (window.confirm("Limpar a conversa? Seus registros continuam salvos.")) resetChat();
              }}
              aria-label="Limpar conversa"
              title="Limpar conversa"
            >
              <RotateCcw size={17} />
            </button>
          </header>

          <div ref={scrollRef} className="thin-scrollbar relative flex-1 space-y-4 overflow-y-auto bg-paper/60 px-4 py-5 sm:px-5">
            {state.chat.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} data-msg={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-forest-700 px-4 py-2.5 text-[14px] leading-relaxed text-white shadow-sm">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} data-msg={msg.id} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                    <Sparkles size={14} />
                  </span>
                  <div className="min-w-0 max-w-[88%]">
                    {msg.text && (
                      <div className="rounded-3xl rounded-bl-lg border border-line bg-white px-4 py-2.5 text-[14px] leading-relaxed text-ink shadow-sm">
                        {msg.text}
                      </div>
                    )}
                    {msg.draft && (
                      <DraftCard
                        message={msg}
                        onConfirm={(d) => confirmDraft(msg, d)}
                        onCancel={() => cancelDraft(msg)}
                      />
                    )}
                  </div>
                </div>
              ),
            )}

            {typing && (
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                  <Sparkles size={14} />
                </span>
                <div className="flex items-center gap-1 rounded-3xl rounded-bl-lg border border-line bg-white px-4 py-3">
                  {[0, 150, 300].map((d) => (
                    <span
                      key={d}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted/60"
                      style={{ animationDelay: `${d}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-line bg-white px-3 pb-3 pt-2.5 sm:px-4">
            <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[11.5px] font-medium text-muted transition hover:border-forest-300 hover:bg-forest-50 hover:text-forest-800"
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Conte um gasto, uma receita ou faça uma pergunta…"
                className="field max-h-32 min-h-[46px] flex-1 resize-none py-3"
                aria-label="Mensagem para a Clara"
              />
              <button
                className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-forest-700 text-white transition hover:bg-forest-800 disabled:opacity-40"
                onClick={() => send(input)}
                disabled={!input.trim()}
                aria-label="Enviar mensagem"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="mt-1.5 flex items-center justify-center gap-1 text-[10px] text-muted">
              <Lock size={10} /> Seus dados ficam salvos apenas neste dispositivo neste protótipo.
            </p>
          </div>
        </section>

        <aside className="hidden space-y-3 xl:block">
          <div className="card p-4">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold">
              <MessageCircle size={16} className="text-forest-700" /> O que você pode dizer
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted">
              {[
                "“Gastei 42 no almoço hoje”",
                "“Recebi 3.500 de salário”",
                "“Paguei 28 de uber ontem”",
                "“Quanto gastei este mês?”",
                "“Me dá uma dica de economia”",
              ].map((t) => (
                <li key={t} className="rounded-xl bg-paper px-3 py-2 text-ink/80">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-gold-100 bg-gold-50 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-gold-500">
              <Sparkles size={13} /> Como eu penso
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink/80">
              Eu leio sua mensagem, separo valor, data e categoria e mostro tudo antes de salvar.
              Se algo parecer incerto, eu peço para você conferir — nada entra na sua conta sem
              confirmação.
            </p>
          </div>

          <div className="rounded-3xl border border-line bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Saldo de {monthLong(key)}</p>
            <p className="mt-1 font-display text-2xl font-semibold">
              <Money value={summary.balance} signed={summary.balance < 0} />
            </p>
            {cats[0] && (
              <div className="mt-2">
                <CategoryBadge id={cats[0].id} small />
                <p className="mt-1 text-[11px] text-muted">maior categoria de gasto</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
