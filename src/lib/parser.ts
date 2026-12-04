import type { TxType } from "../types";
import {
  CATEGORY_KEYWORDS,
  EXPENSE_WORDS,
  INCOME_WORDS,
  getCategory,
} from "./categories";
import { toISO } from "./format";

export function deaccent(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasWord(haystack: string, needle: string): boolean {
  const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(needle)}([^a-z0-9]|$)`, "i");
  return re.test(haystack);
}

function toNumber(raw: string): number {
  let t = raw.replace(/\s/g, "");
  if (t.includes(",")) {
    t = t.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, "");
  }
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : 0;
}

const AMOUNT_PATTERNS: RegExp[] = [
  /r\$\s*(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/i,
  /(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)\s*(?:reais|real|contos?|pila)\b/i,
  /(\d+(?:[.,]\d{1,2})?)\s*(mil|k)\b/i,
];

export function extractAmount(text: string): { value: number; raw: string } | null {
  for (let i = 0; i < AMOUNT_PATTERNS.length; i++) {
    const m = text.match(AMOUNT_PATTERNS[i]);
    if (m) {
      let value = toNumber(m[1]);
      if (i === 2) value *= 1000;
      if (value > 0) return { value, raw: m[0] };
    }
  }

  // Último recurso: pega números soltos (evita datas e horários) e escolhe o maior.
  const fallback = /(?<![\d/:.,-])(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)(?![\d/:h])/g;
  let best: { value: number; raw: string } | null = null;
  let match: RegExpExecArray | null;
  while ((match = fallback.exec(text)) !== null) {
    const value = toNumber(match[1]);
    if (value > 0 && (!best || value > best.value)) {
      best = { value, raw: match[0] };
    }
  }
  return best;
}

const MONTHS: Record<string, number> = {
  janeiro: 0, fevereiro: 1, marco: 2, abril: 3, maio: 4, junho: 5,
  julho: 6, agosto: 7, setembro: 8, outubro: 9, novembro: 10, dezembro: 11,
};

const WEEKDAYS: Record<string, number> = {
  domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6,
};

export function parseDateText(text: string, ref = new Date()): { iso: string; found: boolean } {
  const n = deaccent(text.toLowerCase());

  if (hasWord(n, "hoje")) return { iso: toISO(ref), found: true };

  if (hasWord(n, "anteontem")) {
    const d = new Date(ref);
    d.setDate(d.getDate() - 2);
    return { iso: toISO(d), found: true };
  }
  if (hasWord(n, "ontem")) {
    const d = new Date(ref);
    d.setDate(d.getDate() - 1);
    return { iso: toISO(d), found: true };
  }
  if (hasWord(n, "amanha")) {
    const d = new Date(ref);
    d.setDate(d.getDate() + 1);
    return { iso: toISO(d), found: true };
  }

  const dm = n.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/);
  if (dm) {
    const day = Number(dm[1]);
    const month = Number(dm[2]) - 1;
    let year = dm[3] ? Number(dm[3]) : ref.getFullYear();
    if (year < 100) year += 2000;
    if (!dm[3]) {
      const candidate = new Date(year, month, day);
      const limit = new Date(ref);
      limit.setDate(limit.getDate() + 1);
      if (candidate > limit) candidate.setFullYear(year - 1);
      if (!Number.isNaN(candidate.getTime())) return { iso: toISO(candidate), found: true };
    }
    const candidate = new Date(year, month, day);
    if (!Number.isNaN(candidate.getTime())) return { iso: toISO(candidate), found: true };
  }

  const dayMonth = n.match(/\b(\d{1,2})\s+de\s+([a-z]+)\b/);
  if (dayMonth && MONTHS[dayMonth[2]] !== undefined) {
    const d = new Date(ref.getFullYear(), MONTHS[dayMonth[2]], Number(dayMonth[1]));
    return { iso: toISO(d), found: true };
  }

  const dayOnly = n.match(/\bdia\s+(\d{1,2})\b/);
  if (dayOnly) {
    const d = new Date(ref.getFullYear(), ref.getMonth(), Number(dayOnly[1]));
    return { iso: toISO(d), found: true };
  }

  for (const [name, weekday] of Object.entries(WEEKDAYS)) {
    if (hasWord(n, name)) {
      const d = new Date(ref);
      const diff = (d.getDay() - weekday + 7) % 7;
      d.setDate(d.getDate() - diff);
      return { iso: toISO(d), found: true };
    }
  }

  return { iso: toISO(ref), found: false };
}

export function detectCategory(text: string, type: TxType): { id: string; score: number } {
  const n = deaccent(text.toLowerCase());
  let best = { id: type === "income" ? "outras-receitas" : "outros", score: 0 };

  for (const [id, words] of Object.entries(CATEGORY_KEYWORDS)) {
    const cat = getCategory(id);
    if (cat.type !== type) continue;
    for (const word of words) {
      const w = deaccent(word.toLowerCase());
      if (hasWord(n, w) && w.length > best.score) {
        best = { id, score: w.length };
      }
    }
  }
  return best;
}

export function detectType(text: string): { type: TxType; explicit: boolean } {
  const n = deaccent(text.toLowerCase());
  const incomeHit = INCOME_WORDS.some((w) => hasWord(n, deaccent(w)));
  const expenseHit = EXPENSE_WORDS.some((w) => hasWord(n, deaccent(w)));

  if (incomeHit && !expenseHit) return { type: "income", explicit: true };
  if (expenseHit && !incomeHit) return { type: "expense", explicit: true };

  const incomeCat = detectCategory(text, "income");
  const expenseCat = detectCategory(text, "expense");

  if (incomeHit && expenseHit) {
    return incomeCat.score > expenseCat.score
      ? { type: "income", explicit: true }
      : { type: "expense", explicit: true };
  }

  if (incomeCat.score > 0 && incomeCat.score >= expenseCat.score) {
    return { type: "income", explicit: false };
  }
  return { type: "expense", explicit: false };
}

const VERBS = [
  "gastei", "gastamos", "paguei", "pagamos", "comprei", "compramos", "recebi",
  "recebemos", "ganhei", "ganhamos", "foi", "foram", "dei", "tive", "entrou",
  "entraram", "saiu", "sairam", "almocei", "jantei", "torrei", "custou", "custaram",
];

export function cleanDescription(text: string, amountRaw: string | null): string {
  let s = ` ${text} `;

  s = s.replace(/r\$\s*[\d.,]+/gi, " ");
  if (amountRaw) s = s.replace(amountRaw, " ");
  s = s.replace(/\b\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?\s*(?:reais|real|contos?|pila|mil|k)\b/gi, " ");
  s = s.replace(/\b(hoje|ontem|anteontem|amanha|amanhã)\b/gi, " ");
  s = s.replace(/\b(?:dia\s+)?\d{1,2}\s+de\s+[a-zà-ú]+\b/gi, " ");
  s = s.replace(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g, " ");
  s = s.replace(/\b(?:segunda|terca|terça|quarta|quinta|sexta|sabado|sábado|domingo)(?:-feira)?\b/gi, " ");

  s = s.replace(/\s{2,}/g, " ").trim();
  s = s.replace(/^[\s,.;:!-]+/, "");

  const verbRe = new RegExp(`^(?:${VERBS.join("|")})\\b`, "i");
  s = s.replace(verbRe, " ");

  s = s.replace(/^[\s,.;:!-]+|[\s,.;:!-]+$/g, "");
  s = s.replace(/^(?:no|na|nos|nas|de|do|da|dos|das|com|em|por|para|um|uma|o|a|os|as)\s+/i, "");
  s = s.replace(/\s{2,}/g, " ").trim();
  s = s.replace(/[.!,;:]+$/g, "").trim();

  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export interface ParseResult {
  type: TxType;
  amount: number | null;
  description: string;
  category: string;
  date: string;
  confidence: number;
  dateFound: boolean;
  explicitType: boolean;
}

export function parseTransaction(text: string, ref = new Date()): ParseResult {
  const { type, explicit } = detectType(text);
  const amountHit = extractAmount(text);
  const dateHit = parseDateText(text, ref);
  const cat = detectCategory(text, type);

  let description = cleanDescription(text, amountHit?.raw ?? null);
  if (!description) {
    description = cat.score > 0 ? getCategory(cat.id).label : type === "income" ? "Receita" : "Despesa";
  }

  let confidence = 0.35;
  if (amountHit) confidence += 0.35;
  if (cat.score > 0) confidence += 0.2;
  if (dateHit.found) confidence += 0.05;
  if (explicit) confidence += 0.05;
  confidence = Math.min(0.98, confidence);

  return {
    type,
    amount: amountHit ? Math.round(amountHit.value * 100) / 100 : null,
    description,
    category: cat.id,
    date: dateHit.iso,
    confidence,
    dateFound: dateHit.found,
    explicitType: explicit,
  };
}

export type Intent =
  | "greeting"
  | "summary"
  | "expenses"
  | "goals"
  | "tip"
  | "help"
  | "transaction";

export function detectIntent(text: string): Intent {
  const n = deaccent(text.toLowerCase().trim());

  if (/^(oi|ola|opa|bom dia|boa tarde|boa noite|e ai|eae|hey|hello)\b/.test(n)) return "greeting";
  if (/\b(ajuda|como funciona|o que voce faz|o que você faz|me ensina|comandos)\b/.test(n)) return "help";
  if (/\b(quanto|quanto eu)\b.*\b(gastei|gasto|gastando|saiu)\b/.test(n) || /gastei esse mes|gastos do mes/.test(n)) {
    return "expenses";
  }
  if (/\b(resumo|saldo|como estou|como to|balanco|balanço|situacao|situação)\b/.test(n)) return "summary";
  if (/\b(meta|metas|objetivo|objetivos)\b/.test(n)) return "goals";
  if (/\b(dica|dicas|economizar|economia|poupar|poupanca|poupança|guardar dinheiro)\b/.test(n)) return "tip";
  if (/\b(quanto)\b/.test(n) && extractAmount(text) === null) return "summary";

  return "transaction";
}
