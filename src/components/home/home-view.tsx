"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import {
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
  buttonClass,
} from "@/components/workspace-ui";
import { ScenarioCard } from "@/components/home/scenario-card";
import { StudioLauncher } from "@/components/home/studio-launcher";
import { scenarios, sessions } from "@/features/workspace/data";
import type {
  Intensity,
  ScenarioName,
  WorkspaceView,
} from "@/features/workspace/types";

type RoomFilter = "All rooms" | "Technical" | "Your story";

export function HomeView({
  language,
  intensity,
  completed,
  onIntensityChange,
  onStart,
  onNavigate,
}: {
  language: string;
  intensity: Intensity;
  completed: boolean;
  onIntensityChange: (intensity: Intensity) => void;
  onStart: (scenario: ScenarioName) => void;
  onNavigate: (view: WorkspaceView) => void;
}) {
  const [filter, setFilter] = useState<RoomFilter>("All rooms");
  const [cvName, setCvName] = useState("");
  const uploadRef = useRef<HTMLInputElement>(null);
  const headline =
    language === "Français" ? (
      <>
        Entraînez-vous à ce que
        <br />
        <span className="text-[#6250e8]">personne ne pratique.</span>
      </>
    ) : language === "العربية" ? (
      <>
        تدرّب على الجزء
        <br />
        <span className="text-[#6250e8]">الذي لا يتدرّب عليه أحد.</span>
      </>
    ) : (
      <>
        Practice the part
        <br />
        <span className="text-[#6250e8]">nobody practices.</span>
      </>
    );

  const filteredScenarios = scenarios
    .map((scenario, index) => ({ scenario, index }))
    .filter(({ index }) => {
      if (filter === "Technical") return index < 2;
      if (filter === "Your story") return index === 2;
      return true;
    });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 pb-7 pt-8">
        <div>
          <p className="mb-1 text-xs font-medium tracking-[1.6px] text-[#666779]">
            YOUR PERSONAL WORKSPACE
          </p>
          <p className="font-heading text-2xl font-medium tracking-tight">
            Good to have you back, Alex
            <span className="text-[#6250e8]">.</span>
          </p>
        </div>
        <button
          onClick={() => onNavigate("Progress")}
          className={`${secondaryButtonClass} gap-4 rounded-full px-4`}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#efecfb] text-[#6250e8]">
            <Icon name="chart" className="h-4 w-4" />
          </span>
          <span>{sessions.length} sessions. A little better each time.</span>
          <Icon name="arrow" className="h-4 w-4" />
        </button>
      </div>

      <section className="grid items-center gap-10 pb-8 pt-5 md:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-10 lg:pt-7">
        <div className="min-w-0">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e0e0ed] bg-white px-3 py-2 text-xs font-medium tracking-[1px] text-[#6250a0]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4f78c] text-[#29371c]">
              <Icon name="mic" className="h-3 w-3" />
            </span>
            YOUR NEXT CHAPTER STARTS HERE
          </div>
          <h1 className="font-heading text-[46px] font-medium leading-[1.02] tracking-[-2.8px] lg:text-[68px]">
            {headline}
          </h1>
          <p className="mt-5 max-w-[440px] text-base leading-7 text-[#605d76]">
            Great interviews aren’t just about the right answer. Find your
            voice. Explain your thinking. Walk in ready.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              className={`${primaryButtonClass} min-h-12 rounded-full px-6 shadow-[0_5px_15px_#6250e825] hover:-translate-y-0.5`}
              onClick={() => onStart("Live coding")}
            >
              Let’s practice
              <Icon name="arrow" className="h-4 w-4" />
            </button>
            <button
              onClick={() => onNavigate("Replay")}
              className={`${buttonClass} px-0 text-[#605d76]`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e0e0ed]">
                <Icon name="play" className="h-3.5 w-3.5" />
              </span>
              Explore a replay
            </button>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#666779]">
            <span className="flex items-center gap-1.5">
              <Icon name="check" className="h-3.5 w-3.5 text-[#6250e8]" />
              At your own pace
            </span>
            <span className="flex items-center gap-1.5">
              <Icon name="check" className="h-3.5 w-3.5 text-[#6250e8]" />
              In your language
            </span>
          </div>
        </div>
        <StudioLauncher
          intensity={intensity}
          onIntensityChange={onIntensityChange}
          onStart={onStart}
        />
      </section>

      <div className="mb-9 grid gap-3 border-y border-[#e5e5ef] py-5 sm:grid-cols-3">
        {[
          ["01", "Make it yours", "Pick a scenario and a language."],
          ["02", "Talk it through", "Code, explain, and find your flow."],
          ["03", "Take something away", "Replay the moments that matter."],
        ].map(([number, title, description]) => (
          <div key={number} className="flex items-center gap-3 py-1">
            <span className="font-mono text-xs text-[#6250e8]">
              {number} /
            </span>
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="mt-0.5 text-xs text-[#666779]">{description}</p>
            </div>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-medium tracking-[1.6px] text-[#6250e8]">
              FIND YOUR NEXT BREAKTHROUGH
            </p>
            <h2 className="font-heading text-3xl font-medium tracking-[-1px]">
              A room for every kind of ready.
            </h2>
            <p className="mt-2 text-sm text-[#666779]">
              Choose your challenge. We’ll meet you where you are.
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Filter practice rooms"
            className="flex rounded-full border border-[#e0e0ed] bg-white p-1"
          >
            {(["All rooms", "Technical", "Your story"] as const).map((option) => (
              <button
                key={option}
                role="tab"
                aria-selected={filter === option}
                onClick={() => setFilter(option)}
                className={`${buttonClass} rounded-full px-3 ${
                  filter === option
                    ? "bg-[#242038] text-white"
                    : "text-[#666779] hover:bg-[#efecfb]"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div
          className={`grid gap-5 ${filter === "All rooms" ? "md:grid-cols-3" : "md:grid-cols-2"}`}
        >
          {filteredScenarios.map(({ scenario, index }) => (
            <ScenarioCard
              key={scenario.name}
              scenario={scenario}
              index={index}
              cvName={cvName}
              onUpload={() => uploadRef.current?.click()}
              onStart={() => onStart(scenario.name)}
            />
          ))}
        </div>
        <input
          ref={uploadRef}
          type="file"
          accept=".pdf,.txt,.doc,.docx"
          className="hidden"
          onChange={(event) =>
            setCvName(event.target.files?.[0]?.name ?? "")
          }
          aria-label="Upload CV"
        />
      </section>

      <section className="mt-6 grid gap-5 md:grid-cols-[1.6fr_1fr]">
        <div className={`${cardClass} min-w-0 p-6`}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium tracking-widest text-[#666779]">
              PICK UP WHERE YOU LEFT OFF
            </span>
            <span className="rounded-full bg-[#efecfb] px-2 py-1 text-xs text-[#6250a0]">
              {completed ? "Practiced today" : "Sample session"}
            </span>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-heading text-2xl font-medium tracking-tight">
                Good thinking. Worth revisiting.
              </h3>
              <p className="mt-2 text-sm text-[#666779]">
                Live coding · Two Sum · 32 min
              </p>
            </div>
            <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-[5px] border-[#e7e1fa] border-t-[#6250e8] border-e-[#6250e8]">
              <span className="font-heading text-2xl font-semibold text-[#6250e8]">
                {sessions[0].clarity}
              </span>
              <span className="text-xs text-[#666779]">clarity</span>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ededf5] pt-4">
            <span className="text-sm text-[#666779]">
              {sessions[0].fillers} filler words · {sessions[0].pace} words / min
            </span>
            <button
              className={`${buttonClass} px-0 text-[#6250e8]`}
              onClick={() => onNavigate("Replay")}
            >
              Revisit your session
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="relative flex min-w-0 flex-col overflow-hidden rounded-[22px] bg-[#efecfb] p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium tracking-widest text-[#6250a0]">
              YOUR NEXT SMALL WIN
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6250e8]">
              <Icon name="mic" className="h-4 w-4" />
            </span>
          </div>
          <h3 className="mt-4 font-heading text-2xl font-medium leading-8 tracking-tight">
            Don’t just choose it.
            <br />
            Say why.
          </h3>
          <p className="mb-4 mt-2 flex-1 text-sm leading-6 text-[#605d76]">
            Make one trade-off audible before you write your first line of code.
          </p>
          <button
            onClick={() => onStart("System design")}
            className={`${buttonClass} justify-between rounded-xl bg-white text-[#6250e8] hover:bg-[#f7f7fc]`}
          >
            Practice this skill
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        </div>
      </section>
      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#666779]">
        <span className="text-[#6250e8]">◇</span>
        A safe space to stumble, think out loud, and get a little better.
      </div>
    </>
  );
}
