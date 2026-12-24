"use client";

import { Icon } from "@/components/ui/icon";
import {
  cardClass,
  PageHeading,
  primaryButtonClass,
  secondaryButtonClass,
  buttonClass,
  TrendChart,
} from "@/components/workspace-ui";
import { sessions } from "@/features/workspace/data";
import type { ScenarioName, SessionMetric } from "@/features/workspace/types";

const metrics: ReadonlyArray<{
  key: SessionMetric;
  label: string;
  unit: string;
}> = [
  { key: "clarity", label: "Clarity", unit: "/ 100" },
  { key: "pace", label: "Pace", unit: "words / min" },
  { key: "fillers", label: "Filler words", unit: "per session" },
];

export function ProgressView({
  onStart,
  onReplay,
}: {
  onStart: (scenario: ScenarioName) => void;
  onReplay: (scenario: ScenarioName) => void;
}) {
  return (
    <>
      <PageHeading
        eyebrow="THE LONG GAME"
        title="Progress, not perfection."
        description="Every conversation makes the next one easier."
      >
        <button
          onClick={() => onStart("Live coding")}
          className={primaryButtonClass}
        >
          Start a session
          <Icon name="arrow" />
        </button>
      </PageHeading>

      <div className="grid gap-5 md:grid-cols-3">
        {metrics.map(({ key, label, unit }) => (
          <section key={key} className={`${cardClass} min-w-0 p-5`}>
            <p className="text-sm text-[#666779]">{label}</p>
            <p className="mt-2 font-heading text-3xl">
              {sessions[0][key]}
              <span className="font-sans text-xs text-[#666779]"> {unit}</span>
            </p>
            <TrendChart
              values={sessions
                .slice()
                .reverse()
                .map((session) => session[key])}
              label={key}
            />
            <div className="flex justify-between text-xs text-[#666779]">
              <span>Jun 6</span>
              <span>Today</span>
            </div>
          </section>
        ))}
      </div>

      <section className="my-6 flex flex-wrap items-center gap-5 rounded-[14px] border border-[#dad3fa] bg-[#efebff] p-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#6250e8]">
          <Icon name="mic" />
        </span>
        <div className="flex-1">
          <p className="text-xs font-semibold tracking-widest text-[#6250e8]">
            FOCUS NEXT
          </p>
          <h2 className="my-1 font-heading text-xl">
            Make your trade-offs audible.
          </h2>
          <p className="text-sm text-[#5d547b]">
            Before you code, say why this approach works — and what you’re
            giving up.
          </p>
        </div>
        <button
          onClick={() => onStart("System design")}
          className={secondaryButtonClass}
        >
          Practice this
          <Icon name="arrow" />
        </button>
      </section>

      <h2 className="mb-4 font-heading text-2xl">Your past sessions</h2>
      <div className={`${cardClass} overflow-x-auto`}>
        <table className="w-full min-w-[650px] text-start text-sm">
          <thead className="bg-[#fafaff] text-[#666779]">
            <tr>
              {["Session", "Clarity", "Pace", "Filler words", ""].map(
                (heading) => (
                  <th
                    className="p-5 text-start font-medium"
                    key={heading || "replay"}
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr className="border-t border-[#ededf5]" key={session.date}>
                <td className="p-5">
                  <p className="font-medium">{session.name}</p>
                  <p className="mt-1 text-xs text-[#666779]">
                    {session.date} · {session.duration}
                  </p>
                </td>
                <td className="p-5 text-[#6250e8]">
                  {session.clarity}/100
                </td>
                <td className="p-5">{session.pace} wpm</td>
                <td className="p-5">{session.fillers}</td>
                <td className="p-5">
                  <button
                    onClick={() => onReplay(session.name)}
                    className={`${buttonClass} text-[#6250e8]`}
                  >
                    Replay
                    <Icon name="arrow" className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
