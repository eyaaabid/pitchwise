import type { ReactNode } from "react";

export const buttonClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2";

export const primaryButtonClass =
  `${buttonClass} bg-[#6250e8] text-white hover:bg-[#4f3cce]`;

export const secondaryButtonClass =
  `${buttonClass} border border-[#e0e0ed] bg-white text-[#353449] hover:bg-[#f1f0fc]`;

export const cardClass =
  "rounded-[22px] border border-[#e5e5ef] bg-white shadow-[0_4px_20px_#24203804]";

export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5 py-10">
      <div>
        <p className="mb-3 text-xs font-medium tracking-[1.7px] text-[#6250e8]">
          {eyebrow}
        </p>
        <h1 className="font-heading text-3xl font-medium tracking-tight lg:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 text-sm text-[#666779]">{description}</p>
        )}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function Wave({
  active = true,
  large = false,
}: {
  active?: boolean;
  large?: boolean;
}) {
  const count = large ? 47 : 22;

  return (
    <div
      className={`flex items-center justify-center gap-[4px] ${large ? "h-24" : "h-10"}`}
      aria-label={active ? "Microphone waveform active" : "Microphone muted"}
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={`w-[3px] rounded-full bg-current ${
            active ? "motion-safe:animate-[wave_1.2s_ease-in-out_infinite]" : ""
          }`}
          style={{
            height: active
              ? `${Math.round(
                  (Math.sin(index * 1.9) * 0.5 + 0.5) *
                    (large ? 65 : 26) +
                    5,
                )}px`
              : "3px",
            animationDelay: `${index * 0.075}s`,
          }}
        />
      ))}
    </div>
  );
}

export function CodeEditor({
  code,
  onChange,
}: {
  code: string;
  onChange: (code: string) => void;
}) {
  return (
    <section className="overflow-hidden rounded-[14px] border border-[#303740] bg-[#14181f] text-[#d1dcd5]">
      <div className="flex items-center justify-between border-b border-[#303740] px-5 py-4 text-xs">
        <span className="flex items-center gap-2">
          <span className="text-[#8bc8b0]">TS</span> solution.ts
        </span>
        <span>TypeScript · editable</span>
      </div>
      <div className="flex p-4 font-mono text-sm leading-7">
        <div
          aria-hidden="true"
          className="select-none pe-4 text-end text-[#a2aaa9]"
        >
          {code.split("\n").map((_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <textarea
          aria-label="Code editor"
          spellCheck={false}
          value={code}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-[350px] w-full min-w-0 resize-y whitespace-pre bg-transparent text-[#a9d7c2] outline-none focus-visible:ring-2 focus-visible:ring-[#8bc8b0]"
        />
      </div>
    </section>
  );
}

export function TrendChart({
  values,
  label,
}: {
  values: readonly number[];
  label: string;
}) {
  const min = Math.min(...values) - 5;
  const max = Math.max(...values) + 5;
  const yPosition = (value: number) =>
    105 - ((value - min) / (max - min)) * 80;
  const points = values
    .map((value, index) => `${20 + index * 86},${yPosition(value)}`)
    .join(" ");

  return (
    <svg
      viewBox="0 0 300 130"
      role="img"
      aria-label={`${label} across four sessions: ${values.join(", ")}`}
      className="my-4 h-32 w-full"
    >
      <path
        d="M20 25h258M20 65h258M20 105h258"
        stroke="#e9e7f2"
        strokeDasharray="3 4"
      />
      <polyline
        points={points}
        fill="none"
        stroke="#6250e8"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {values.map((value, index) => (
        <g key={index}>
          <circle
            cx={20 + index * 86}
            cy={yPosition(value)}
            r="4"
            fill="#6250e8"
          />
          <text
            x={20 + index * 86}
            y={yPosition(value) - 13}
            textAnchor="middle"
            fontSize="12"
            fill="#60577a"
          >
            {value}
          </text>
        </g>
      ))}
    </svg>
  );
}
