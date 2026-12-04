import { useState } from "react";
import {
  Bell,
  Download,
  EyeOff,
  Lightbulb,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { useStore } from "../lib/store";

function Toggle({
  checked,
  onChange,
  label,
  description,
  icon,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-line/70 py-4 last:border-0">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-paper text-muted">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-forest-600" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const { state, updateProfile, updateSettings, loadDemo, resetAll } = useStore();
  const [name, setName] = useState(state.profile.name);
  const [saved, setSaved] = useState(false);

  function saveName() {
    updateProfile({ name: name.trim() });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  function exportData() {
    const payload = {
      exportadoEm: new Date().toISOString(),
      perfil: state.profile,
      transacoes: state.transactions,
      metas: state.goals,
      preferencias: state.settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clara-meus-dados.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="animate-rise space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Do seu jeito</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">Configurações</h1>
        <p className="mt-1 text-sm text-muted">Ajuste a experiência e cuide dos seus dados.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            <User size={18} className="text-forest-700" /> Seu perfil
          </h2>
          <p className="mt-1 text-xs text-muted">Como a Clara deve chamar você?</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              className="field flex-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu primeiro nome"
              maxLength={40}
              aria-label="Seu nome"
            />
            <button className="btn-primary" onClick={saveName}>
              {saved ? "Salvo ✓" : "Salvar"}
            </button>
          </div>
          <div className="mt-5 rounded-2xl bg-paper p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Resumo do seu uso</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="font-display text-xl font-semibold">{state.transactions.length}</p>
                <p className="text-[11px] text-muted">registros</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold">{state.goals.length}</p>
                <p className="text-[11px] text-muted">metas</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold">{state.chat.length}</p>
                <p className="text-[11px] text-muted">mensagens</p>
              </div>
            </div>
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            <Sparkles size={18} className="text-gold-500" /> Preferências
          </h2>
          <div className="mt-2">
            <Toggle
              checked={state.settings.tipsEnabled}
              onChange={(v) => updateSettings({ tipsEnabled: v })}
              label="Dicas do agente financeiro"
              description="Sugestões educativas com base nos seus registros, sempre opcionais."
              icon={<Lightbulb size={17} />}
            />
            <Toggle
              checked={state.settings.notifications}
              onChange={(v) => updateSettings({ notifications: v })}
              label="Lembretes gentis"
              description="Um convite para registrar o dia, sem cobrança e sem expor valores."
              icon={<Bell size={17} />}
            />
            <Toggle
              checked={state.settings.hideAmounts}
              onChange={(v) => updateSettings({ hideAmounts: v })}
              label="Ocultar valores"
              description="Mostra R$ •••• nas telas. Útil ao usar o app em público."
              icon={<EyeOff size={17} />}
            />
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            <ShieldCheck size={18} className="text-forest-700" /> Seus dados
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Neste protótipo, tudo fica salvo apenas no seu navegador. Você pode exportar uma cópia
            ou apagar quando quiser.
          </p>
          <div className="mt-4 space-y-2">
            <button className="btn-secondary w-full justify-start" onClick={exportData}>
              <Download size={16} /> Exportar meus dados (JSON)
            </button>
            <button
              className="btn-secondary w-full justify-start"
              onClick={() => {
                if (
                  window.confirm(
                    "Carregar dados de exemplo? Isso substitui suas transações e metas atuais.",
                  )
                ) {
                  loadDemo();
                }
              }}
            >
              <RotateCcw size={16} /> Carregar dados de exemplo
            </button>
            <button
              className="btn-danger w-full justify-start"
              onClick={() => {
                if (
                  window.confirm(
                    "Apagar todos os dados e começar de novo? Essa ação não pode ser desfeita.",
                  )
                ) {
                  resetAll();
                }
              }}
            >
              <Trash2 size={16} /> Apagar tudo e recomeçar
            </button>
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            <Lock size={18} className="text-forest-700" /> Privacidade e limites
          </h2>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted">
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-400" />
              A Clara não acessa bancos, cartões ou contas. Tudo é registrado por você.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-400" />
              Nenhum valor é movimentado pelo aplicativo.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-400" />
              As dicas são educativas e não substituem orientação financeira profissional.
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-400" />
              Os relatórios refletem apenas as transações registradas.
            </li>
          </ul>
          <p className="mt-4 rounded-2xl bg-forest-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-forest-800">
            Versão de demonstração do MVP. Para uso real, os dados devem ser protegidos com
            autenticação e armazenamento seguro no servidor.
          </p>
        </section>
      </div>
    </div>
  );
}
