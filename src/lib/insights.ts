import type { Goal, Transaction } from "../types";
import { getCategory, EXPENSE_CATEGORIES } from "./categories";
import { currentMonthKey, formatBRL, monthKey, monthLong, pct, shiftMonthKey } from "./format";

export interface MonthSummary {
  key: string;
  income: number;
  expense: number;
  balance: number;
}

export function summarize(transactions: Transaction[], key: string): MonthSummary {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (monthKey(t.date) !== key) continue;
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  }
  return { key, income, expense, balance: income - expense };
}

export function monthlySeries(transactions: Transaction[], months = 6, ref = new Date()): MonthSummary[] {
  const base = currentMonthKey(ref);
  const keys = Array.from({ length: months }, (_, i) => shiftMonthKey(base, -(months - 1 - i)));
  return keys.map((key) => summarize(transactions, key));
}

export interface CategorySlice {
  id: string;
  label: string;
  color: string;
  total: number;
  share: number;
}

export function expensesByCategory(transactions: Transaction[], key: string): CategorySlice[] {
  const map = new Map<string, number>();
  let total = 0;
  for (const t of transactions) {
    if (t.type !== "expense" || monthKey(t.date) !== key) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    total += t.amount;
  }
  return [...map.entries()]
    .map(([id, value]) => {
      const cat = getCategory(id);
      return { id, label: cat.label, color: cat.color, total: value, share: pct(value, total) };
    })
    .sort((a, b) => b.total - a.total);
}

export type InsightTone = "good" | "warn" | "info";

export interface Insight {
  id: string;
  tone: InsightTone;
  title: string;
  body: string;
}

export function buildInsights(
  transactions: Transaction[],
  goals: Goal[],
  ref = new Date(),
): Insight[] {
  const out: Insight[] = [];
  const key = currentMonthKey(ref);
  const prevKey = shiftMonthKey(key, -1);
  const now = summarize(transactions, key);
  const prev = summarize(transactions, prevKey);
  const monthName = monthLong(key);

  if (transactions.length === 0) {
    return [
      {
        id: "empty",
        tone: "info",
        title: "Seu primeiro passo é uma conversa",
        body: "Conte algo como “gastei 25 no almoço” no chat. Eu organizo a categoria e você confirma antes de salvar.",
      },
    ];
  }

  if (now.income > 0) {
    const rate = Math.round((now.balance / now.income) * 100);
    if (rate >= 20) {
      out.push({
        id: "savings-good",
        tone: "good",
        title: `Você manteve ${rate}% das receitas em ${monthName}`,
        body: `Sobraram ${formatBRL(now.balance)} neste mês. Se quiser, dá para transformar parte disso em uma meta e acompanhar o progresso.`,
      });
    } else if (now.balance < 0) {
      out.push({
        id: "savings-negative",
        tone: "warn",
        title: "As despesas passaram das receitas",
        body: `A diferença é de ${formatBRL(Math.abs(now.balance))}. Sem culpa: veja abaixo as categorias que mais pesaram e escolha uma para observar com calma.`,
      });
    } else {
      out.push({
        id: "savings-tight",
        tone: "info",
        title: "O mês está no positivo, mas apertado",
        body: `Sobraram ${formatBRL(now.balance)} (${rate}% das receitas). Uma meta pequena, de ${formatBRL(Math.max(50, Math.round(now.balance * 0.3)))} por mês, já ajuda a criar fôlego.`,
      });
    }
  }

  const cats = expensesByCategory(transactions, key);
  if (cats.length > 0 && now.expense > 0) {
    const top = cats[0];
    if (top.share >= 30) {
      out.push({
        id: "top-category",
        tone: "info",
        title: `${top.label} concentra ${top.share}% das despesas`,
        body: `Foram ${formatBRL(top.total)} em ${monthName}. Não é sobre cortar tudo: tente escolher um gasto pequeno dessa categoria para testar uma mudança.`,
      });
    }

    const prevCats = expensesByCategory(transactions, prevKey);
    const prevTop = prevCats.find((c) => c.id === top.id);
    if (prevTop && prevTop.total > 0 && top.total > prevTop.total) {
      const growth = Math.round(((top.total - prevTop.total) / prevTop.total) * 100);
      if (growth >= 20 && top.total - prevTop.total >= 30) {
        out.push({
          id: `spike-${top.id}`,
          tone: "warn",
          title: `${top.label} subiu ${growth}% em relação ao mês passado`,
          body: `Passou de ${formatBRL(prevTop.total)} para ${formatBRL(top.total)}. Vale olhar o que mudou — talvez seja algo pontual.`,
        });
      }
    }
  }

  if (prev.expense > 0 && now.expense > 0) {
    const diff = Math.round(((now.expense - prev.expense) / prev.expense) * 100);
    if (diff <= -10) {
      out.push({
        id: "spending-down",
        tone: "good",
        title: `Você gastou ${Math.abs(diff)}% menos que no mês passado`,
        body: `A economia foi de ${formatBRL(Math.max(0, prev.expense - now.expense))}. Que tal direcionar esse valor para uma meta?`,
      });
    }
  }

  const activeGoal = goals.find((g) => g.saved < g.target);
  if (activeGoal) {
    const progress = pct(activeGoal.saved, activeGoal.target);
    if (progress >= 75) {
      out.push({
        id: "goal-close",
        tone: "good",
        title: `Falta pouco para “${activeGoal.name}”`,
        body: `Você já completou ${progress}% da meta. Faltam ${formatBRL(activeGoal.target - activeGoal.saved)} para chegar lá.`,
      });
    } else {
      out.push({
        id: "goal-progress",
        tone: "info",
        title: `“${activeGoal.name}” está em ${progress}%`,
        body: `Faltam ${formatBRL(activeGoal.target - activeGoal.saved)}. Separar um pouquinho a cada semana costuma ser mais fácil do que guardar tudo de uma vez.`,
      });
    }
  } else if (goals.length === 0 && now.balance > 0) {
    out.push({
      id: "no-goal",
      tone: "info",
      title: "Uma meta pode dar destino ao que sobra",
      body: `Você tem ${formatBRL(now.balance)} de saldo positivo em ${monthName}. Crie uma meta simples, como uma reserva de emergência, e acompanhe aos poucos.`,
    });
  }

  if (out.length === 0) {
    out.push({
      id: "keep-going",
      tone: "info",
      title: "Seus registros estão atualizados",
      body: "Quanto mais conversas você registrar, mais preciso fica o retrato do seu mês. Nada de planilhas: só conte o que aconteceu.",
    });
  }

  return out.slice(0, 4);
}

export function topExpenseCategory(transactions: Transaction[], key: string): CategorySlice | null {
  const cats = expensesByCategory(transactions, key);
  return cats[0] ?? null;
}

export function categoryShareLabel(transactions: Transaction[], key: string): string {
  const cats = expensesByCategory(transactions, key);
  if (cats.length === 0) return "Ainda sem despesas neste mês";
  return `${cats[0].label} lidera com ${cats[0].share}%`;
}

export function categoryColor(id: string): string {
  return getCategory(id).color;
}

export function emptyExpenseCategories(): CategorySlice[] {
  return EXPENSE_CATEGORIES.map((c) => ({
    id: c.id,
    label: c.label,
    color: c.color,
    total: 0,
    share: 0,
  }));
}
