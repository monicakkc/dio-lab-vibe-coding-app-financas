import { useState } from "react";
import { ArrowLeft, ArrowRight, BarChart3, MessageCircle, Sparkles, Target } from "lucide-react";
import { useStore } from "../lib/store";

export function Onboarding() {
  const { completeOnboarding } = useStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"demo" | "blank">("demo");

  function finish() {
    completeOnboarding(name, mode === "demo");
  }

  return (
    <div className="min-h-[100dvh] bg-paper lg:grid lg:grid-cols-2">
      {/* Painel de marca */}
      <aside className="relative hidden overflow-hidden bg-forest-800 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-forest-600/40 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-gold-400/10 blur-3xl" aria-hidden="true" />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-gold-400">
            <Sparkles size={20} />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold leading-none">clara</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-forest-200">
              finanças sem complicação
            </p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="font-display text-[42px] font-semibold leading-[1.08] tracking-tight text-balance">
            Seu dinheiro, em uma conversa.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-forest-100/90">
            Sem formulários longos, sem planilhas. Conte o que aconteceu e a Clara organiza,
            classifica e ajuda você a enxergar o mês com clareza.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: MessageCircle, text: "“Gastei 42 no almoço” já vira um registro." },
              { icon: Target, text: "Metas com progresso visível e sem cobrança." },
              { icon: BarChart3, text: "Gráficos simples com dicas que fazem sentido." },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-3 backdrop-blur-sm">
                <item.icon size={17} className="shrink-0 text-gold-400" />
                <p className="text-[13px] text-forest-50">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-[11px] leading-relaxed text-forest-200/80">
          Protótipo do MVP · seus dados ficam apenas neste navegador.
        </p>
      </aside>

      {/* Formulário */}
      <main className="flex min-h-[100dvh] flex-col items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-forest-700 text-gold-400">
              <Sparkles size={18} />
            </span>
            <div>
              <p className="font-display text-xl font-semibold leading-none">clara</p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-muted">
                finanças sem complicação
              </p>
            </div>
          </div>

          <div className="mb-5 flex gap-1.5">
            {[0, 1].map((i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-forest-600" : "bg-line"}`}
              />
            ))}
          </div>

          {step === 0 ? (
            <div className="animate-rise">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-forest-600">
                Bem-vindo
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight">
                Organizar as finanças pode ser leve.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                A Clara é uma companheira para o dia a dia: você conversa, ela organiza. Sem
                julgamento e no seu ritmo.
              </p>

              <div className="mt-6 space-y-3 rounded-3xl border border-line bg-white p-5 shadow-card">
                {[
                  "Registre gastos e receitas falando naturalmente.",
                  "Veja para onde o dinheiro foi, com gráficos fáceis.",
                  "Crie metas e acompanhe cada pequeno avanço.",
                  "Receba dicas educativas, nunca ordens.",
                ].map((t) => (
                  <div key={t} className="flex items-start gap-2.5 text-[13px] leading-snug">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-forest-100 text-[9px] font-bold text-forest-700">
                      ✓
                    </span>
                    <span className="text-ink/80">{t}</span>
                  </div>
                ))}
              </div>

              <button className="btn-primary mt-6 w-full py-3.5" onClick={() => setStep(1)}>
                Vamos começar <ArrowRight size={17} />
              </button>
              <p className="mt-3 text-center text-[11px] text-muted">
                Leva menos de um minuto. Nenhum banco é conectado.
              </p>
            </div>
          ) : (
            <div className="animate-rise">
              <button
                className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-muted transition hover:text-forest-700"
                onClick={() => setStep(0)}
              >
                <ArrowLeft size={13} /> Voltar
              </button>
              <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight">
                Como podemos te chamar?
              </h2>
              <p className="mt-2 text-sm text-muted">
                É só para deixar a conversa mais próxima. Você pode mudar depois.
              </p>

              <input
                className="field mt-5 py-3.5 text-base"
                placeholder="Seu primeiro nome"
                value={name}
                maxLength={40}
                autoFocus
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") finish();
                }}
                aria-label="Seu primeiro nome"
              />

              <div className="mt-5 space-y-2.5">
                <span className="label">Como quer começar?</span>
                {(
                  [
                    {
                      id: "demo" as const,
                      title: "Explorar com dados de exemplo",
                      body: "Veja gráficos, metas e dicas já preenchidos. Você pode apagar quando quiser.",
                    },
                    {
                      id: "blank" as const,
                      title: "Começar do zero",
                      body: "Só com a sua primeira conversa. O app vai crescendo com você.",
                    },
                  ]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMode(opt.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      mode === opt.id
                        ? "border-forest-500 bg-forest-50 ring-4 ring-forest-100"
                        : "border-line bg-white hover:border-forest-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold">{opt.title}</p>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                          mode === opt.id ? "border-forest-600 bg-forest-600 text-white" : "border-line"
                        }`}
                      >
                        {mode === opt.id && <span className="text-[10px]">✓</span>}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{opt.body}</p>
                  </button>
                ))}
              </div>

              <button className="btn-primary mt-6 w-full py-3.5" onClick={finish}>
                Entrar na Clara <ArrowRight size={17} />
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
                Ao continuar, você entende que este é um protótipo e que as dicas são educativas.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
