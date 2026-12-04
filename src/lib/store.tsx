import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AppState, ChatMessage, Goal, Settings, Transaction } from "../types";
import { setHideMoney, toISO, uid } from "./format";
const STORAGE_KEY = "clara.state.v1";

function greeting(name?: string): ChatMessage {
  return {
    id: uid(),
    role: "assistant",
    at: new Date().toISOString(),
    text: name
      ? `Oi, ${name.split(" ")[0]}! Eu sou a Clara. Me conte o que aconteceu com seu dinheiro — por exemplo: “gastei 42 no almoço”. Eu organizo e você só confirma.`
      : "Oi! Eu sou a Clara. Me conte o que aconteceu com seu dinheiro — por exemplo: “gastei 42 no almoço”. Eu organizo e você só confirma.",
  };
}

function initialState(): AppState {
  return {
    profile: { name: "", onboarded: false },
    transactions: [],
    goals: [],
    settings: { tipsEnabled: true, notifications: true, hideAmounts: false },
    chat: [greeting()],
    demo: false,
  };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== "object") return initialState();
    return {
      profile: { name: parsed.profile?.name ?? "", onboarded: Boolean(parsed.profile?.onboarded) },
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      settings: {
        tipsEnabled: parsed.settings?.tipsEnabled ?? true,
        notifications: parsed.settings?.notifications ?? true,
        hideAmounts: parsed.settings?.hideAmounts ?? false,
      },
      chat: Array.isArray(parsed.chat) && parsed.chat.length > 0 ? parsed.chat : [greeting(parsed.profile?.name)],
      demo: Boolean(parsed.demo),
    };
  } catch {
    return initialState();
  }
}

/* ------------------------------------------------------------------ */
/* Dados de demonstração                                               */
/* ------------------------------------------------------------------ */

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

interface DemoSpec {
  day: number;
  amount: number;
  category: string;
  description: string;
  type: "income" | "expense";
  jitter?: number;
}

const DEMO_MONTH: DemoSpec[] = [
  { day: 1, amount: 4200, category: "salario", description: "Salário", type: "income" },
  { day: 2, amount: 138, category: "alimentacao", description: "Mercado do mês", type: "expense", jitter: 0.15 },
  { day: 3, amount: 24, category: "transporte", description: "Uber para o trabalho", type: "expense", jitter: 0.2 },
  { day: 4, amount: 36, category: "alimentacao", description: "Almoço no restaurante", type: "expense", jitter: 0.2 },
  { day: 5, amount: 1350, category: "moradia", description: "Aluguel", type: "expense" },
  { day: 6, amount: 98, category: "contas", description: "Internet", type: "expense" },
  { day: 7, amount: 189, category: "alimentacao", description: "Mercado da semana", type: "expense", jitter: 0.1 },
  { day: 8, amount: 22, category: "alimentacao", description: "Padaria", type: "expense", jitter: 0.3 },
  { day: 9, amount: 54, category: "lazer", description: "Cinema com amigos", type: "expense", jitter: 0.2 },
  { day: 10, amount: 31, category: "transporte", description: "Combustível", type: "expense", jitter: 0.2 },
  { day: 11, amount: 74, category: "saude", description: "Farmácia", type: "expense", jitter: 0.2 },
  { day: 12, amount: 39, category: "alimentacao", description: "Delivery de jantar", type: "expense", jitter: 0.25 },
  { day: 13, amount: 59, category: "contas", description: "Celular", type: "expense" },
  { day: 14, amount: 900, category: "freelance", description: "Projeto de design", type: "income", jitter: 0.2 },
  { day: 15, amount: 46, category: "lazer", description: "Assinaturas de streaming", type: "expense" },
  { day: 16, amount: 112, category: "alimentacao", description: "Mercado", type: "expense", jitter: 0.15 },
  { day: 17, amount: 28, category: "transporte", description: "Uber", type: "expense", jitter: 0.25 },
  { day: 18, amount: 210, category: "compras", description: "Tênis novo", type: "expense", jitter: 0.2 },
  { day: 19, amount: 32, category: "alimentacao", description: "Almoço", type: "expense", jitter: 0.2 },
  { day: 20, amount: 145, category: "contas", description: "Conta de luz", type: "expense", jitter: 0.15 },
  { day: 21, amount: 43, category: "lazer", description: "Bar com amigos", type: "expense", jitter: 0.25 },
  { day: 22, amount: 65, category: "pets", description: "Ração do gato", type: "expense", jitter: 0.1 },
  { day: 23, amount: 38, category: "alimentacao", description: "Feira", type: "expense", jitter: 0.2 },
  { day: 24, amount: 26, category: "transporte", description: "Ônibus", type: "expense", jitter: 0.2 },
  { day: 25, amount: 120, category: "educacao", description: "Curso online", type: "expense", jitter: 0.1 },
  { day: 26, amount: 47, category: "alimentacao", description: "Jantar fora", type: "expense", jitter: 0.25 },
  { day: 27, amount: 85, category: "saude", description: "Academia", type: "expense" },
];

export function demoData(): { transactions: Transaction[]; goals: Goal[] } {
  const rnd = seeded(20261204);
  const today = new Date();
  const transactions: Transaction[] = [];

  for (let offset = 5; offset >= 0; offset--) {
    const base = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const isCurrent = offset === 0;
    const lastDay = isCurrent
      ? Math.min(28, Math.max(today.getDate(), 27))
      : new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();

    const monthFactor = [1.0, 1.12, 0.94, 1.06, 1.0][offset] ?? 1;

    for (const spec of DEMO_MONTH) {
      if (isCurrent && spec.day > lastDay) continue;
      if (spec.category === "freelance" && offset % 2 === 1) continue;
      const day = Math.min(spec.day, lastDay);
      const variation = spec.jitter ? 1 + (rnd() * 2 - 1) * spec.jitter : 1;
      const baseAmount = spec.type === "expense" ? spec.amount * monthFactor : spec.amount;
      const amount = Math.round(baseAmount * variation * 100) / 100;
      const date = new Date(base.getFullYear(), base.getMonth(), day);
      transactions.push({
        id: uid(),
        type: spec.type,
        amount,
        description: spec.description,
        category: spec.category,
        date: toISO(date),
        createdAt: date.toISOString(),
        source: "manual",
      });
    }
  }

  const goals: Goal[] = [
    {
      id: uid(),
      name: "Reserva de emergência",
      target: 6000,
      saved: 2350,
      createdAt: new Date(today.getFullYear(), today.getMonth() - 2, 10).toISOString(),
    },
    {
      id: uid(),
      name: "Viagem de fim de ano",
      target: 3000,
      saved: 900,
      deadline: toISO(new Date(today.getFullYear(), 11, 20)),
      createdAt: new Date(today.getFullYear(), today.getMonth() - 1, 3).toISOString(),
    },
  ];

  return { transactions, goals };
}

/* ------------------------------------------------------------------ */
/* Contexto                                                            */
/* ------------------------------------------------------------------ */

interface StoreValue {
  state: AppState;
  completeOnboarding: (name: string, withDemo: boolean) => void;
  updateProfile: (patch: Partial<AppState["profile"]>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  addTransaction: (tx: Omit<Transaction, "id" | "createdAt">) => Transaction;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addGoal: (goal: Omit<Goal, "id" | "createdAt" | "saved"> & { saved?: number }) => Goal;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  contributeGoal: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;
  addChat: (msg: Omit<ChatMessage, "id" | "at"> & { id?: string; at?: string }) => ChatMessage;
  patchChat: (id: string, patch: Partial<ChatMessage>) => void;
  resetChat: () => void;
  loadDemo: () => void;
  clearDemoData: () => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);

  setHideMoney(state.settings.hideAmounts);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* armazenamento indisponível: segue em memória */
    }
  }, [state]);

  const completeOnboarding = useCallback((name: string, withDemo: boolean) => {
    setState((prev) => {
      const demo = withDemo ? demoData() : { transactions: [], goals: [] };
      const cleanName = name.trim();
      return {
        ...prev,
        profile: { name: cleanName, onboarded: true },
        transactions: withDemo ? demo.transactions : prev.transactions,
        goals: withDemo ? demo.goals : prev.goals,
        chat: [greeting(cleanName)],
        demo: withDemo,
      };
    });
  }, []);

  const updateProfile = useCallback((patch: Partial<AppState["profile"]>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const addTransaction = useCallback((tx: Omit<Transaction, "id" | "createdAt">) => {
    const full: Transaction = { ...tx, id: uid(), createdAt: new Date().toISOString() };
    setState((prev) => ({ ...prev, transactions: [full, ...prev.transactions] }));
    return full;
  }, []);

  const updateTransaction = useCallback((id: string, patch: Partial<Transaction>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({ ...prev, transactions: prev.transactions.filter((t) => t.id !== id) }));
  }, []);

  const addGoal = useCallback(
    (goal: Omit<Goal, "id" | "createdAt" | "saved"> & { saved?: number }) => {
      const full: Goal = {
        ...goal,
        saved: goal.saved ?? 0,
        id: uid(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, goals: [full, ...prev.goals] }));
      return full;
    },
    [],
  );

  const updateGoal = useCallback((id: string, patch: Partial<Goal>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  }, []);

  const contributeGoal = useCallback((id: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === id ? { ...g, saved: Math.max(0, Math.min(g.target, g.saved + amount)) } : g,
      ),
    }));
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setState((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
  }, []);

  const addChat = useCallback((msg: Omit<ChatMessage, "id" | "at"> & { id?: string; at?: string }) => {
    const full: ChatMessage = {
      ...msg,
      id: msg.id ?? uid(),
      at: msg.at ?? new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, chat: [...prev.chat, full] }));
    return full;
  }, []);

  const patchChat = useCallback((id: string, patch: Partial<ChatMessage>) => {
    setState((prev) => ({
      ...prev,
      chat: prev.chat.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  }, []);

  const resetChat = useCallback(() => {
    setState((prev) => ({ ...prev, chat: [greeting(prev.profile.name)] }));
  }, []);

  const loadDemo = useCallback(() => {
    const demo = demoData();
    setState((prev) => ({ ...prev, transactions: demo.transactions, goals: demo.goals, demo: true }));
  }, []);

  const clearDemoData = useCallback(() => {
    setState((prev) => ({ ...prev, transactions: [], goals: [], demo: false }));
  }, []);

  const resetAll = useCallback(() => {
    setState(initialState());
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      completeOnboarding,
      updateProfile,
      updateSettings,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addGoal,
      updateGoal,
      contributeGoal,
      deleteGoal,
      addChat,
      patchChat,
      resetChat,
      loadDemo,
      clearDemoData,
      resetAll,
    }),
    [
      state, completeOnboarding, updateProfile, updateSettings, addTransaction, updateTransaction,
      deleteTransaction, addGoal, updateGoal, contributeGoal, deleteGoal, addChat, patchChat,
      resetChat, loadDemo, clearDemoData, resetAll,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore precisa estar dentro de StoreProvider");
  return ctx;
}
