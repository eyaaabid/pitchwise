"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { primaryButtonClass, buttonClass } from "@/components/workspace-ui";
import { scenarios } from "@/features/workspace/data";
import type { Intensity, ScenarioName } from "@/features/workspace/types";
import { Wave } from "@/components/workspace-ui";

const prompts = [
  [
    "What made you choose a hash map here?",
    "What happens if the input is empty?",
    "Could you solve this using less memory?",
  ],
  [
    "Where would you put the cache?",
    "How would you handle a sudden traffic spike?",
    "Which consistency guarantees matter here?",
  ],
  [
    "Tell me about a project that changed how you work.",
    "What would you do differently next time?",
    "How did you know your work made a difference?",
  ],
];

export function StudioLauncher({
  intensity,
  onIntensityChange,
  onStart,
}: {
  intensity: Intensity;
  onIntensityChange: (intensity: Intensity) => void;
  onStart: (scenario: ScenarioName) => void;
}) {
  const [mode, setMode] = useState(0);
  const [active, setActive] = useState(true);
  const [question, setQuestion] = useState(0);
  const selected = scenarios[mode];

  return (
    <section
      aria-label="Interactive session builder"
      className="min-w-0 rounded-[28px] border border-[#dfd8f5] bg-[#efecfb] p-2.5 shadow-[0_16px_40px_#6250e80a]"
    >
      <div className="flex items-center justify-between px-3 py-3">
        <span className="flex items-center gap-2 text-xs font-medium tracking-[1.3px] text-[#6250a0]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#6250e8]" />
          MAKE THE ROOM YOURS
        </span>
        <span className="rounded-full border border-[#d9d1f7] bg-white px-2 py-1 text-xs text-[#766c94]">
          Live preview
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Preview scenario"
        className="mb-2 flex gap-1 rounded-xl bg-[#e5dff8] p-1"
      >
        {["Code", "Design", "Your story"].map((label, index) => (
          <button
            key={label}
            role="tab"
            aria-selected={mode === index}
            onClick={() => {
              setMode(index);
              setQuestion(0);
            }}
            className={`${buttonClass} min-w-0 flex-1 px-2 ${
              mode === index
                ? "bg-white text-[#6250e8] shadow-sm"
                : "text-[#605d76] hover:bg-[#efecfb]"
            }`}
          >
            <Icon name={scenarios[index].icon} className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="relative isolate overflow-hidden rounded-[20px] bg-[#242038] p-5 text-white">
        <div className="relative z-10 flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs text-[#d4c6ff]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[#d4f78c]" : "bg-[#c5bdd8]"}`}
            />
            {active ? "YOUR SPACE TO THINK OUT LOUD" : "TAKE A BREATH. NO RUSH."}
          </span>
          <span className="font-mono text-xs text-[#c5bdd8]">01 / 03</span>
        </div>
        <div className="relative mx-auto flex h-48 w-full items-center justify-center">
          <div
            aria-hidden="true"
            className={`absolute h-44 w-44 rounded-full border border-[#4d4266] ${active ? "motion-safe:animate-[breathe_4s_ease-in-out_infinite]" : ""}`}
          />
          <div
            aria-hidden="true"
            className="absolute h-36 w-36 rounded-full border border-[#6250a0]"
          />
          <button
            aria-label={active ? "Pause voice animation" : "Resume voice animation"}
            aria-pressed={active}
            onClick={() => setActive(!active)}
            className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-[#6250e8] text-[#d4f78c] shadow-[0_0_0_9px_#6250e818] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4f78c]"
          >
            <Wave active={active} />
          </button>
          <span className="absolute bottom-2 text-xs text-[#c5bdd8]">
            Tap the orb to {active ? "pause" : "resume"}
          </span>
        </div>
        <div className="relative border-t border-[#4d4266] pt-4" aria-live="polite">
          <p className="mb-2 flex items-center gap-2 text-xs font-medium tracking-wider text-[#d4c6ff]">
            <Icon name="mic" className="h-3.5 w-3.5" />
            YOUR INTERVIEWER
          </p>
          <p
            key={`${mode}-${question}-${intensity}`}
            className="min-h-14 font-heading text-[22px] leading-7 tracking-tight motion-safe:animate-[reveal_.35s_ease-out]"
          >
            “
            {
              prompts[mode][
                (question +
                  (intensity === "Stretch" ? 2 : intensity === "Gentle" ? 0 : 1)) %
                  3
              ]
            }
            ”
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs text-[#c5bdd8]">
              Simulated follow-up · {intensity.toLowerCase()}
            </span>
            <button
              onClick={() => setQuestion((current) => (current + 1) % 3)}
              className={`${buttonClass} min-h-11 px-0 text-xs text-[#d4f78c]`}
            >
              Try another
              <Icon name="arrow" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-2 pb-2 pt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-[#605d76]">
            Find your stretch zone
          </span>
          <span className="font-mono text-xs text-[#766c94]">
            {selected.time} MIN
          </span>
        </div>
        <div
          className="mb-3 flex gap-1 rounded-xl border border-[#dfd8f5] bg-white p-1"
          role="group"
          aria-label="Interview intensity"
        >
          {(["Gentle", "Balanced", "Stretch"] as const).map((level, index) => (
            <button
              key={level}
              onClick={() => {
                onIntensityChange(level);
                setQuestion(0);
              }}
              aria-pressed={intensity === level}
              className={`${buttonClass} min-w-0 flex-1 gap-2 px-2 ${
                intensity === level
                  ? "bg-[#efecfb] text-[#6250e8]"
                  : "text-[#666779] hover:bg-[#f7f7fc]"
              }`}
            >
              <span aria-hidden="true" className="flex items-end gap-0.5">
                {Array.from({ length: index + 1 }, (_, item) => (
                  <span
                    key={item}
                    className="w-0.5 rounded-full bg-current"
                    style={{ height: 5 + item * 3 }}
                  />
                ))}
              </span>
              {level}
            </button>
          ))}
        </div>
        <button
          onClick={() => onStart(selected.name)}
          className={`${primaryButtonClass} w-full justify-between rounded-xl px-4 shadow-[0_4px_12px_#6250e820]`}
        >
          <span>
            Start {mode === 2 ? "your story" : selected.name.toLowerCase()}
          </span>
          <Icon name="arrow" className="h-4 w-4" />
        </button>
        <p className="mt-2.5 text-center text-xs text-[#766c94]">
          Private practice. Real confidence. Your pace.
        </p>
      </div>
    </section>
  );
}
