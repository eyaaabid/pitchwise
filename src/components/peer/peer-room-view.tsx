"use client";

import { Icon } from "@/components/ui/icon";
import {
  cardClass,
  CodeEditor,
  PageHeading,
  primaryButtonClass,
  secondaryButtonClass,
  buttonClass,
} from "@/components/workspace-ui";

const rubricLabels = [
  "Clarity of explanation",
  "Problem exploration",
  "Trade-off awareness",
  "Active communication",
];

export function PeerRoomView({
  role,
  ratings,
  code,
  onRoleChange,
  onRatingChange,
  onCodeChange,
  onSave,
}: {
  role: "Candidate" | "Interviewer";
  ratings: number[];
  code: string;
  onRoleChange: (role: "Candidate" | "Interviewer") => void;
  onRatingChange: (index: number, rating: number) => void;
  onCodeChange: (code: string) => void;
  onSave: () => void;
}) {
  return (
    <>
      <PageHeading
        eyebrow="BETTER, TOGETHER · LOCAL PREVIEW"
        title="Two perspectives. More progress."
        description="Take turns interviewing, then give feedback that helps."
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex gap-2"
          role="tablist"
          aria-label="Your interview role"
        >
          {(["Candidate", "Interviewer"] as const).map((option) => (
            <button
              role="tab"
              aria-selected={role === option}
              key={option}
              onClick={() => onRoleChange(option)}
              className={
                role === option ? primaryButtonClass : secondaryButtonClass
              }
            >
              {option}
            </button>
          ))}
        </div>
        <p className="text-sm text-[#666779]">
          Local practice room · No video call connected
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0">
          <div className="mb-5 grid grid-cols-2 gap-4">
            {["You", "Practice partner"].map((person, index) => (
              <div
                key={person}
                className="flex h-44 flex-col items-center justify-center rounded-[14px] border border-[#dedced] bg-[#efedfa]"
              >
                <span className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white font-heading text-xl">
                  {index === 0 ? "AM" : "JP"}
                </span>
                <span className="text-sm">
                  {person} ·{" "}
                  {index === 0
                    ? role
                    : role === "Candidate"
                      ? "Interviewer"
                      : "Candidate"}
                </span>
                <span className="mt-1 text-xs text-[#666779]">
                  Camera off · preview
                </span>
              </div>
            ))}
          </div>
          <CodeEditor code={code} onChange={onCodeChange} />
        </div>

        <section className={`${cardClass} p-6`}>
          <p className="text-xs font-semibold tracking-widest text-[#6250e8]">
            STRUCTURED FEEDBACK
          </p>
          <h2 className="mt-3 font-heading text-2xl">The interview rubric</h2>
          <p className="mb-6 mt-2 text-sm leading-6 text-[#666779]">
            {role === "Interviewer"
              ? "Listen closely. Score the process, not just the answer."
              : "Step into the interviewer role to score your partner."}
          </p>
          {rubricLabels.map((label, index) => (
            <div className="mb-6" key={label}>
              <p className="mb-2 text-sm">{label}</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    disabled={role !== "Interviewer"}
                    aria-label={`${label}: ${rating} out of 5`}
                    aria-pressed={ratings[index] === rating}
                    onClick={() => onRatingChange(index, rating)}
                    className={`${buttonClass} w-11 px-0 disabled:cursor-default ${
                      ratings[index] === rating
                        ? "bg-[#6250e8] text-white"
                        : "border border-[#e0e0ed]"
                    }`}
                  >
                    {rating}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button onClick={onSave} className={`${primaryButtonClass} w-full`}>
            Save local feedback
            <Icon name="check" />
          </button>
        </section>
      </div>
    </>
  );
}
