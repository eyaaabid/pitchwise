import { Icon } from "@/components/ui/icon";
import {
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/workspace-ui";
import type { scenarios } from "@/features/workspace/data";

type Scenario = (typeof scenarios)[number];

export function ScenarioCard({
  scenario,
  index,
  cvName,
  onUpload,
  onStart,
}: {
  scenario: Scenario;
  index: number;
  cvName: string;
  onUpload: () => void;
  onStart: () => void;
}) {
  return (
    <article className={`${cardClass} group flex min-w-0 flex-col overflow-hidden p-2 transition-all duration-200 hover:-translate-y-1 hover:border-[#c9bff8] hover:shadow-[0_12px_28px_#6250e80c]`}>
      <div
        className="relative flex h-32 items-center justify-center overflow-hidden rounded-[16px] bg-[#f4f2fc]"
        aria-hidden="true"
      >
        <span className="absolute start-3 top-3 font-mono text-xs text-[#766c94]">
          0{index + 1}
        </span>
        {index === 0 ? (
          <div className="w-44 -rotate-3 rounded-xl border border-[#ded7f4] bg-white p-3 shadow-[5px_7px_0_#e7e1fa] transition-transform group-hover:rotate-0">
            <div className="mb-3 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6250e8]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#bdb1ed]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#ddd7f3]" />
              <span className="ms-auto font-mono text-xs text-[#766c94]">
                solution.ts
              </span>
            </div>
            <p className="font-mono text-xs text-[#6250e8]">
              const confidence =
            </p>
            <p className="mt-1 ps-3 font-mono text-xs text-[#605d76]">
              practice + yourVoice;
            </p>
            <div className="mt-2 h-1 w-20 rounded-full bg-[#eeeaff]" />
          </div>
        ) : index === 1 ? (
          <div className="relative flex items-center gap-4">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border shadow-[0_4px_8px_#6250e80a] ${
                  item === 1
                    ? "-translate-y-3 border-[#6250e8] bg-[#6250e8] text-white"
                    : "border-[#ded7f4] bg-white text-[#6250e8]"
                }`}
              >
                <Icon
                  name={item === 1 ? "layers" : item === 0 ? "user" : "code"}
                />
              </div>
            ))}
            <div className="absolute inset-x-0 top-1/2 h-px bg-[#bdb1ed]" />
          </div>
        ) : (
          <div className="relative flex h-24 w-36 -rotate-3 items-start gap-3 rounded-xl border border-[#ded7f4] bg-white p-3 shadow-[5px_6px_0_#e7e1fa] transition-transform group-hover:rotate-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#efecfb] text-[#6250e8]">
              <Icon name="user" className="h-4 w-4" />
            </span>
            <div className="flex-1 space-y-2 pt-1.5">
              <div className="h-1.5 w-full rounded bg-[#bdb1ed]" />
              <div className="h-1 w-10 rounded bg-[#e7e1fa]" />
              <div className="h-1 w-full rounded bg-[#e7e1fa]" />
              <div className="h-1 w-10 rounded bg-[#e7e1fa]" />
            </div>
            <span className="absolute -bottom-2 -end-4 flex h-10 w-10 rotate-6 items-center justify-center rounded-xl border-4 border-[#f4f2fc] bg-[#d4f78c] text-[#29371c]">
              <Icon name="mic" className="h-4 w-4" />
            </span>
          </div>
        )}
        {index === 0 && (
          <span className="absolute bottom-2.5 end-3 rounded-full border border-[#ded7f4] bg-white px-2 py-1 text-xs font-medium text-[#6250e8]">
            POPULAR
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-medium tracking-wider text-[#766c94]">
            {scenario.label}
          </p>
          <span className="flex shrink-0 items-center gap-1 text-xs text-[#666779]">
            <Icon name="clock" className="h-3 w-3" />
            {scenario.time}m
          </span>
        </div>
        <h3 className="font-heading text-[22px] font-semibold leading-7 tracking-[-.7px]">
          {scenario.name}
        </h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-[#666779]">
          {scenario.description}
        </p>
        {index === 2 ? (
          <button
            onClick={onUpload}
            className="mt-3 flex min-h-11 items-center gap-2 overflow-hidden text-sm text-[#6250e8] focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            <Icon name="upload" className="h-4 w-4" />
            <span className="truncate">{cvName || "Add your CV (optional)"}</span>
          </button>
        ) : (
          <p className="mt-3 flex min-h-11 items-center gap-2 text-xs text-[#766c94]">
            <span className="h-1 w-1 rounded-full bg-[#9481ef]" />
            {scenario.tag}
          </p>
        )}
        <button
          onClick={onStart}
          className={`${index === 0 ? primaryButtonClass : secondaryButtonClass} mt-2 justify-between`}
        >
          Start practicing
          <Icon
            name="arrow"
            className="h-4 w-4 transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>
    </article>
  );
}
