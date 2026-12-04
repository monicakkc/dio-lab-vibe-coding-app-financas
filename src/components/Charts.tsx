import type { CategorySlice, MonthSummary } from "../lib/insights";
import { formatBRL, formatCompact, monthShort } from "../lib/format";
import { useStore } from "../lib/store";

function niceMax(value: number): number {
  if (value <= 0) return 100;
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  const n = value / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * exp;
}

export function MonthBars({ data, compact = false }: { data: MonthSummary[]; compact?: boolean }) {
  const { state } = useStore();
  const hide = state.settings.hideAmounts;

  const W = 660;
  const H = compact ? 210 : 280;
  const padL = 66;
  const padR = 10;
  const padT = 14;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const max = niceMax(Math.max(1, ...data.map((d) => Math.max(d.income, d.expense))));
  const groupW = plotW / Math.max(1, data.length);
  const barW = Math.min(20, groupW * 0.24);
  const y = (v: number) => padT + plotH - (v / max) * plotH;

  const grid = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-xs font-medium text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-forest-500" /> Receitas
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-clay-500" /> Despesas
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label="Comparativo de receitas e despesas por mês"
      >
        {grid.map((g) => {
          const gy = padT + plotH - g * plotH;
          return (
            <g key={g}>
              <line
                x1={padL}
                x2={W - padR}
                y1={gy}
                y2={gy}
                stroke="#EDEAE1"
                strokeWidth={1}
                strokeDasharray={g === 0 ? "0" : "3 5"}
              />
              <text x={padL - 10} y={gy + 4} textAnchor="end" fontSize={10} fill="#98A29D">
                {hide ? "•••" : formatCompact(max * g)}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const center = padL + groupW * (i + 0.5);
          const isCurrent = i === data.length - 1;
          return (
            <g key={d.key}>
              {isCurrent && (
                <rect
                  x={center - groupW / 2 + 2}
                  y={padT - 6}
                  width={groupW - 4}
                  height={plotH + 6}
                  rx={10}
                  fill="#F1EFE7"
                />
              )}
              <rect
                x={center - barW - 2}
                y={y(d.income)}
                width={barW}
                height={Math.max(2, padT + plotH - y(d.income))}
                rx={5}
                fill="#2F7D66"
              >
                <title>{`Receitas · ${formatBRL(d.income)}`}</title>
              </rect>
              <rect
                x={center + 2}
                y={y(d.expense)}
                width={barW}
                height={Math.max(2, padT + plotH - y(d.expense))}
                rx={5}
                fill="#C05A4A"
              >
                <title>{`Despesas · ${formatBRL(d.expense)}`}</title>
              </rect>
              <text
                x={center}
                y={H - 10}
                textAnchor="middle"
                fontSize={11}
                fontWeight={isCurrent ? 700 : 500}
                fill={isCurrent ? "#15231F" : "#98A29D"}
              >
                {monthShort(d.key)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Donut({ data, total }: { data: CategorySlice[]; total: number }) {
  const { state } = useStore();
  const hide = state.settings.hideAmounts;

  const size = 190;
  const stroke = 24;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const hasData = data.length > 0 && total > 0;

  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Despesas por categoria">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1EFE7" strokeWidth={stroke} />
          {hasData &&
            data.map((slice) => {
              const len = (slice.total / total) * c;
              const dash = Math.max(0, len - 2.5);
              const el = (
                <circle
                  key={slice.id}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${dash} ${c - dash}`}
                  strokeDashoffset={-offset}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                >
                  <title>{`${slice.label}: ${formatBRL(slice.total)} (${slice.share}%)`}</title>
                </circle>
              );
              offset += len;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">Despesas</span>
          <span className="font-display text-xl font-semibold leading-tight">
            {hide ? "R$ ••••" : formatCompact(total)}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {data.slice(0, 6).map((slice) => (
          <li key={slice.id} className="flex items-center gap-3 text-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: slice.color }} />
            <span className="min-w-0 flex-1 truncate text-ink">{slice.label}</span>
            <span className="tabular-nums text-muted">{slice.share}%</span>
            <span className="w-24 text-right font-medium tabular-nums">
              {hide ? "••••" : formatBRL(slice.total, { cents: false })}
            </span>
          </li>
        ))}
        {!hasData && <li className="text-sm text-muted">Ainda não há despesas registradas neste mês.</li>}
      </ul>
    </div>
  );
}

export function MiniTrend({ data }: { data: MonthSummary[] }) {
  const values = data.map((d) => d.balance);
  const W = 220;
  const H = 64;
  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / Math.max(1, values.length - 1)) * W;
    const y = H - ((v - min) / range) * (H - 8) - 4;
    return `${x},${y}`;
  });
  const zeroY = H - ((0 - min) / range) * (H - 8) - 4;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-16 w-full" aria-hidden="true">
      <line x1={0} x2={W} y1={zeroY} y2={zeroY} stroke="#E5E0D3" strokeDasharray="3 4" />
      <polyline points={pts.join(" ")} fill="none" stroke="#1F6453" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {values.map((_, i) => {
        const [x, y] = pts[i].split(",").map(Number);
        return <circle key={i} cx={x} cy={y} r={2.6} fill="#1F6453" />;
      })}
    </svg>
  );
}
