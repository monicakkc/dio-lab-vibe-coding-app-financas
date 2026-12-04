import type { TxType } from "../types";

export interface Category {
  id: string;
  label: string;
  type: TxType;
  color: string;
  soft: string;
}

export const EXPENSE_CATEGORIES: Category[] = [
  { id: "alimentacao", label: "Alimentação", type: "expense", color: "#C05A4A", soft: "#F8DFD8" },
  { id: "transporte", label: "Transporte", type: "expense", color: "#4F86A8", soft: "#DDE9F2" },
  { id: "moradia", label: "Moradia", type: "expense", color: "#8A7BB8", soft: "#E8E3F4" },
  { id: "saude", label: "Saúde", type: "expense", color: "#3F9184", soft: "#D6EDE7" },
  { id: "lazer", label: "Lazer", type: "expense", color: "#D99E2B", soft: "#F9EAC6" },
  { id: "contas", label: "Contas", type: "expense", color: "#6F817A", soft: "#E3E8E4" },
  { id: "educacao", label: "Educação", type: "expense", color: "#5B7FB8", soft: "#DEE7F5" },
  { id: "compras", label: "Compras", type: "expense", color: "#B96C93", soft: "#F4DFE9" },
  { id: "pets", label: "Pets", type: "expense", color: "#A8825A", soft: "#EFE5D7" },
  { id: "outros", label: "Outros", type: "expense", color: "#98A29D", soft: "#E9ECEA" },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: "salario", label: "Salário", type: "income", color: "#1F6453", soft: "#D8EAE1" },
  { id: "freelance", label: "Freelance", type: "income", color: "#3E9C7A", soft: "#D9F0E6" },
  { id: "investimentos", label: "Investimentos", type: "income", color: "#4F86A8", soft: "#DDE9F2" },
  { id: "reembolso", label: "Reembolso", type: "income", color: "#7A9E3E", soft: "#E6EFD3" },
  { id: "outras-receitas", label: "Outras receitas", type: "income", color: "#6E9B8A", soft: "#E0ECE6" },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function categoriesFor(type: TxType): Category[] {
  return type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
}

export function getCategory(id: string): Category {
  return ALL_CATEGORIES.find((c) => c.id === id) ?? EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}

export function categoryLabel(id: string): string {
  return getCategory(id).label;
}

/** Palavras-chave usadas para classificar automaticamente as mensagens. */
export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  alimentacao: [
    "almoco", "almoço", "jantar", "cafe", "café", "cafeteria", "padaria", "mercado",
    "supermercado", "restaurante", "lanche", "pizza", "hamburguer", "hambúrguer", "ifood",
    "delivery", "feira", "acougue", "açougue", "comida", "marmita", "sorvete", "doce",
    "doceria", "sushi", "pastel", "bebida", "cerveja", "vinho", "agua", "água mineral",
  ],
  transporte: [
    "uber", "99", "taxi", "táxi", "onibus", "ônibus", "metro", "metrô", "gasolina",
    "combustivel", "combustível", "estacionamento", "pedagio", "pedágio", "passagem",
    "bilhete", "carro", "moto", "mecanico", "mecânico", "pneu", "oficina", "recarga",
    "bilhete unico", "bilhete único",
  ],
  moradia: [
    "aluguel", "condominio", "condomínio", "luz", "energia", "agua", "água", "internet",
    "gas", "gás", "faxina", "diarista", "reforma", "moveis", "móveis", "cama", "sofa",
    "sofá", "geladeira", "casa", "apartamento", "iptu",
  ],
  saude: [
    "farmacia", "farmácia", "remedio", "remédio", "medico", "médico", "dentista",
    "academia", "terapia", "plano de saude", "plano de saúde", "exame", "consulta",
    "psicologo", "psicólogo", "fisioterapia", "vitamina", "hospital",
  ],
  lazer: [
    "cinema", "netflix", "spotify", "streaming", "jogo", "show", "viagem", "bar",
    "festa", "passeio", "livro", "parque", "assinatura", "disney", "prime video",
    "ingresso", "museu", "balada", "cerveja", "cinema",
  ],
  contas: [
    "conta", "boleto", "telefone", "celular", "fatura", "cartao", "cartão", "imposto",
    "seguro", "tarifa", "banco", "anuidade", "parcela", "emprestimo", "empréstimo",
    "financiamento", "darf", "taxa",
  ],
  educacao: [
    "curso", "faculdade", "escola", "mensalidade", "material escolar", "udemy",
    "livro", "apostila", "workshop", "aula", "ingles", "inglês", "graduacao", "graduação",
  ],
  compras: [
    "roupa", "camisa", "camiseta", "tenis", "tênis", "sapato", "calca", "calça",
    "loja", "shopping", "presente", "perfume", "maquiagem", "celular novo", "eletronico",
    "eletrônico", "fone", "notebook",
  ],
  pets: ["pet", "racao", "ração", "veterinario", "veterinário", "banho e tosa", "gato", "cachorro"],
  salario: ["salario", "salário", "holerite", "pro labore", "pró-labore", "pagamento da empresa", "contracheque"],
  freelance: ["freelance", "freela", "projeto", "bico", "cliente", "consultoria"],
  investimentos: ["dividendo", "rendimento", "juros", "investimento", "cdb", "tesouro", "fii", "acao", "ação"],
  reembolso: ["reembolso", "estorno", "devolucao", "devolução", "reembolsaram"],
  "outras-receitas": ["vendi", "venda", "presente em dinheiro", "heranca", "herança", "premio", "prêmio", "auxilio", "auxílio"],
};

export const INCOME_WORDS = [
  "recebi", "recebido", "receber", "ganhei", "entrou", "entraram", "caiu", "depositaram",
  "deposito", "depósito", "salario", "salário", "renda", "faturei", "vendi", "reembolso",
  "estorno", "lucro", "rendimento", "dividendo", "holerite",
];

export const EXPENSE_WORDS = [
  "gastei", "gasto", "paguei", "pago", "comprei", "compra", "despesa", "gastando",
  "almocei", "jantei", "paguei", "assinatura", "conta", "boleto", "aluguel", "parcela",
  "torrei", "saiu",
];
