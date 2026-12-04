export type TxType = "income" | "expense";

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  description: string;
  category: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
  source: "chat" | "manual";
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  deadline?: string;
  createdAt: string;
}

export interface Profile {
  name: string;
  onboarded: boolean;
}

export interface Settings {
  tipsEnabled: boolean;
  notifications: boolean;
  hideAmounts: boolean;
}

export interface Draft {
  id: string;
  type: TxType;
  amount: number;
  description: string;
  category: string;
  date: string;
  confidence: number;
  status: "pending" | "confirmed" | "cancelled";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text?: string;
  draft?: Draft;
  at: string;
}

export interface AppState {
  profile: Profile;
  transactions: Transaction[];
  goals: Goal[];
  settings: Settings;
  chat: ChatMessage[];
  demo: boolean;
}

export type Page =
  | "inicio"
  | "chat"
  | "transacoes"
  | "metas"
  | "relatorios"
  | "config";
