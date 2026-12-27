"use client";

import { Icon } from "@/components/ui/icon";
import { CodeEditor, cardClass, secondaryButtonClass, buttonClass, primaryButtonClass, Wave } from "@/components/workspace-ui";
import { formatClock } from "@/features/workspace/data";
import type { SessionMessage } from "@/features/workspace/schemas";
import type { Intensity, ScenarioName } from "@/features/workspace/types";

const questionByScenario: Record<
  ScenarioName,
  { category: string; title: string; description: string }
> = {
  "Live coding": {
    category: "01 / ARRAYS & HASHING",
    title: "Two Sum",
    description:
      "Given an array of integers and a target, return the indices of the two numbers that add up to the target. How would you approach this?",
  },
  "System design": {
    category: "01 / THE QUESTION",
    title: "Design a URL shortener",
    description:
      "How would you build a URL shortening service for 10 million daily users? Start by clarifying your requirements.",
  },
  "Walk me through your CV": {
    category: "01 / THE QUESTION",
    title: "Tell me about your journey",
    description:
      "Walk me through a project you are proud of. What was your role, and what did you learn?",
  },
};

export function LiveSessionView({
  scenario,
  language,
  intensity,
  elapsed,
  code,
  messages,
  generatingReply,
  speech,
  habit,
  muted,
  onCodeChange,
  onSpeechChange,
  onSend,
  onHabitChange,
  onMuteChange,
  onFinish,
}: {
  scenario: ScenarioName;
  language: string;
  intensity: Intensity;
  elapsed: number;
  code: string;
  messages: SessionMessage[];
  generatingReply: boolean;
  speech: string;
  habit: boolean;
  muted: boolean;
  onCodeChange: (code: string) => void;
  onSpeechChange: (speech: string) => void;
  onSend: () => void;
  onHabitChange: () => void;
  onMuteChange: () => void;
  onFinish: () => void;
}) {
  const question = questionByScenario[scenario];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 py-8">
        <div>
          <p className="mb-2 text-xs tracking-widest text-[#666779]">
            YOUR REHEARSAL ROOM · {intensity.toUpperCase()} · INTERACTIVE PREVIEW
          </p>
          <h1 className="font-heading text-3xl">{scenario}</h1>
        </div>
        <div className="flex items-center gap-5">
          <span className="text-sm">{language}</span>
          <span className="font-mono text-lg">{formatClock(elapsed)}</span>
          <button onClick={onFinish} className={secondaryButtonClass}>
            End session
            <Icon name="arrow" />
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <section className={`${cardClass} mb-5 p-6`}>
            <p className="mb-3 text-xs font-semibold tracking-widest text-[#6250e8]">
              {question.category}
            </p>
            <h2 className="font-heading text-2xl">{question.title}</h2>
            <p className="mt-3 text-sm leading-7 text-[#666779]">
              {question.description}
            </p>
            <div className="mt-4 rounded-lg bg-[#f7f7fc] p-3 font-mono text-sm">
              nums = [2, 7, 11, 15], target = 9
            </div>
          </section>
          <CodeEditor code={code} onChange={onCodeChange} />
        </div>

        <div className="min-w-0 space-y-5">
          <section className={`${cardClass} p-5`}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-heading text-lg font-medium">
                The conversation
              </h2>
              <span className="text-xs text-[#666779]">
                Groq AI interviewer
              </span>
            </div>
            <div
              aria-live="polite"
              className="max-h-64 space-y-3 overflow-y-auto"
            >
              {messages.length === 0 && (
                <p className="rounded-xl bg-[#f4f4fa] p-4 text-sm leading-6 text-[#666779]">
                  Answer the interview question to start the conversation.
                </p>
              )}
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`rounded-xl p-4 text-sm leading-6 ${
                    message.role === "interviewer"
                      ? "rounded-ss-none bg-[#eeebff]"
                      : "rounded-se-none bg-[#f4f4fa]"
                  }`}
                >
                  <p className="mb-1 text-xs font-semibold text-[#6250e8]">
                    {message.role === "interviewer" ? "INTERVIEWER" : "YOU"}
                  </p>
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              ))}
              {generatingReply && (
                <p className="rounded-xl bg-[#eeebff] p-4 text-sm text-[#666779]">
                  Interviewer is thinking…
                </p>
              )}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onSend();
              }}
              className="mt-4 flex gap-2"
            >
              <input
                aria-label="Type your spoken response"
                placeholder="Type a response to rehearse…"
                value={speech}
                onChange={(event) => onSpeechChange(event.target.value)}
                disabled={generatingReply}
                className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#e0e0ed] px-3 text-sm focus-visible:ring-2 focus-visible:ring-violet-600"
              />
              <button
                className={primaryButtonClass}
                aria-label="Send response"
                disabled={generatingReply}
              >
                <Icon name="arrow" />
              </button>
            </form>
            <p className="mt-2 text-xs text-[#666779]">
              Preview uses typed responses, not live transcription.
            </p>
          </section>

          <section className={`${cardClass} p-5`}>
            <h2 className="font-heading text-lg">Live coach</h2>
            <p className="mb-4 mt-1 text-sm text-[#666779]">
              Small habits. Stronger explanations.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 rounded-lg bg-[#eaf3e9] px-3 py-2.5 text-sm text-[#326143]">
                <Icon name="check" className="h-4 w-4" />
                Asked a clarifying question
              </div>
              <button
                aria-pressed={habit}
                onClick={onHabitChange}
                className={`${buttonClass} w-full justify-start ${
                  habit
                    ? "bg-[#eaf3e9] text-[#326143]"
                    : "bg-[#fbebd9] text-[#8a4308]"
                }`}
              >
                <Icon name={habit ? "check" : "clock"} className="h-4 w-4" />
                {habit ? "Complexity explained" : "Complexity not stated yet"}
              </button>
            </div>
            <p className="mt-3 text-xs text-[#666779]">
              Mention time or space complexity in your response, or tap to mark
              it done.
            </p>
          </section>

          <section
            className={`${cardClass} flex items-center justify-between gap-4 px-5 py-3`}
          >
            <div className="text-[#6250e8]">
              <Wave active={!muted} />
            </div>
            <span className="text-sm text-[#666779]">
              {muted ? "Mic paused" : "Mic active · demo"}
            </span>
            <button
              aria-pressed={muted}
              onClick={onMuteChange}
              className={secondaryButtonClass}
            >
              <Icon name="mic" />
              {muted ? "Unmute" : "Mute"}
            </button>
          </section>
        </div>
      </div>
    </>
  );
}
