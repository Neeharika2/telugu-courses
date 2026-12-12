/** A small circular progress indicator. */
export function ProgressRing({
  value,
  total,
  size = 88,
  stroke = 8,
  label,
}: {
  value: number;
  total: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-paper-deep" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-marigold transition-[stroke-dashoffset] duration-700 ease-out"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-lg font-extrabold leading-none tracking-tight text-ink">
            {value}
            <span className="text-xs font-semibold text-ink-faint">/{total}</span>
          </p>
          {label ? <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">{label}</p> : null}
        </div>
      </div>
    </div>
  );
}
