"use client";

import { Icon } from "@/components/ui/icon";
import {
  cardClass,
  PageHeading,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/workspace-ui";
import { formatClock, replayMoments, sessions } from "@/features/workspace/data";
import type {
  PracticeSession,
  SessionFeedback,
  SessionMessage,
} from "@/features/workspace/schemas";
import type { ScenarioName } from "@/features/workspace/types";

export function ReplayView({
  scenario,
  session,
  messages,
  messagesLoading,
  feedback,
  feedbackLoading,
  feedbackError,
  onRetryFeedback,
  playhead,
  playing,
  onPlayheadChange,
  onPlayingChange,
  onStart,
  onNotice,
}: {
  scenario: ScenarioName;
  session: PracticeSession | null;
  messages: SessionMessage[];
  messagesLoading: boolean;
  feedback: SessionFeedback | null;
  feedbackLoading: boolean;
  feedbackError: string;
  onRetryFeedback: () => void;
  playhead: number;
  playing: boolean;
  onPlayheadChange: (time: number) => void;
  onPlayingChange: () => void;
  onStart: (scenario: ScenarioName) => void;
  onNotice: (message: string) => void;
}) {
  const shareSummary = async () => {
    const text = session
      ? `Pitchwise practice transcript: ${session.scenario}\n\n${messages
          .map(
            (message) =>
              `${message.role === "interviewer" ? "Interviewer" : "You"}: ${message.content}`,
          )
          .join("\n\n")}`
      : `Pitchwise practice report: Clarity ${sessions[0].clarity}/100, pace ${sessions[0].pace} wpm, ${sessions[0].fillers} filler words.`;

    if (!navigator.clipboard) {
      onNotice(text);
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      onNotice(
        session
          ? "Session transcript copied. Paste it to share with your mentor."
          : "Sample summary copied. Paste it to share with your mentor.",
      );
    } catch {
      onNotice(text);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="REFLECT. RESET. REPEAT."
        title={session ? "Your session replay." : "A little clearer every time."}
        description={
          session
            ? `${session.scenario} · ${new Date(session.started_at).toLocaleString()}`
            : `${scenario} · Two Sum · 32 minute sample report`
        }
      >
        <button className={secondaryButtonClass} onClick={shareSummary}>
          Share with mentor
          <Icon name="arrow" />
        </button>
        <button
          className={primaryButtonClass}
          onClick={() => onStart(scenario)}
        >
          Practice again
          <Icon name="arrow" />
        </button>
      </PageHeading>

      {session ? (
        <>
          <section className={`${cardClass} p-6`}>
            <h2 className="font-heading text-xl">Conversation transcript</h2>
            {messagesLoading ? (
              <p className="mt-5 text-sm text-[#666779]">
                Loading your conversation...
              </p>
            ) : messages.length === 0 ? (
              <p className="mt-5 text-sm text-[#666779]">
                No messages were saved in this session.
              </p>
            ) : (
              <ol className="mt-5 space-y-4">
                {messages.map((message) => (
                  <li
                    key={message.id}
                    className={`rounded-xl p-4 text-sm leading-6 ${
                      message.role === "interviewer"
                        ? "bg-[#eeebff]"
                        : "bg-[#f4f4fa]"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-3 text-xs font-semibold text-[#666779]">
                      <span>
                        {message.role === "interviewer" ? "INTERVIEWER" : "YOU"}
                      </span>
                      <time dateTime={message.created_at}>
                        {new Date(message.created_at).toLocaleTimeString()}
                      </time>
                    </div>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className={`${cardClass} mt-5 p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-xl">AI session feedback</h2>
                <p className="mt-1 text-sm text-[#666779]">
                  Scores are based on your saved conversation.
                </p>
              </div>
              {feedbackError && session.status === "completed" && (
                <button
                  className={secondaryButtonClass}
                  onClick={onRetryFeedback}
                  disabled={feedbackLoading}
                >
                  Try again
                </button>
              )}
            </div>

            {session.status !== "completed" ? (
              <p className="mt-5 text-sm text-[#666779]">
                Complete the session to generate feedback.
              </p>
            ) : feedbackLoading ? (
              <p className="mt-5 text-sm text-[#666779]">
                Reviewing your conversation...
              </p>
            ) : feedbackError ? (
              <p role="alert" className="mt-5 text-sm text-[#a33c2f]">
                {feedbackError}
              </p>
            ) : feedback ? (
              <>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    ["Clarity", feedback.clarity],
                    ["Problem exploration", feedback.problem_exploration],
                    ["Trade-off awareness", feedback.tradeoff_awareness],
                    ["Active communication", feedback.active_communication],
                  ].map(([label, score]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-[#f7f7fc] p-4"
                    >
                      <p className="text-sm text-[#666779]">{label}</p>
                      <p className="mt-2 font-heading text-2xl text-[#6250e8]">
                        {score}/5
                      </p>
                    </div>
                  ))}
                </div>
                {feedback.notes && (
                  <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#353449]">
                    {feedback.notes}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-5 text-sm text-[#666779]">
                Feedback is not available for this session.
              </p>
            )}
          </section>
        </>
      ) : (
        <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Clarity", `${sessions[0].clarity}`, "/ 100", "Clear thinking, clearly spoken"],
          ["Trade-offs", "74", "/ 100", "Make the alternatives visible"],
          ["Pace", `${sessions[0].pace}`, "wpm", "A comfortable conversational pace"],
          ["Filler words", `${sessions[0].fillers}`, "words", "Down from 12 last session"],
        ].map(([label, value, unit, detail]) => (
          <div key={label} className={`${cardClass} p-6`}>
            <p className="text-sm text-[#666779]">{label}</p>
            <p className="my-3 font-heading text-4xl text-[#6250e8]">
              {value}
              <span className="font-sans text-sm text-[#666779]"> {unit}</span>
            </p>
            <p className="text-xs text-[#666779]">{detail}</p>
          </div>
        ))}
      </div>

      <section className={`${cardClass} my-6 p-6`}>
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl">Your session, at a glance</h2>
          <span className="font-mono text-sm">
            {formatClock(playhead)} / 32:00
          </span>
        </div>
        <div className="mt-6 flex items-center gap-4">
          <button
            aria-label={playing ? "Pause replay" : "Play replay"}
            onClick={onPlayingChange}
            className={`${primaryButtonClass} w-11 px-0`}
          >
            {playing ? "Ⅱ" : <Icon name="play" />}
          </button>
          <div className="relative flex-1">
            <div className="flex h-10 overflow-hidden rounded-lg bg-[#e5e0fa]">
              {[16, 8, 20, 5, 14, 10, 18, 9].map((width, index) => (
                <div
                  key={index}
                  className={`border-e-2 border-white ${
                    index === 1 || index === 5
                      ? "bg-[#edc18c]"
                      : "bg-[#9584ed]"
                  }`}
                  style={{ width: `${width}%` }}
                />
              ))}
            </div>
            <input
              aria-label="Session timeline playhead"
              type="range"
              min="0"
              max="1920"
              value={playhead}
              onChange={(event) =>
                onPlayheadChange(Number(event.target.value))
              }
              className="absolute inset-0 h-11 w-full cursor-pointer accent-[#6250e8]"
            />
          </div>
        </div>
        <div className="mt-4 flex gap-5 text-xs text-[#666779]">
          <span>● Speaking</span>
          <span className="text-[#8a4308]">● Silent stretches</span>
          <span>Scrub to explore your session</span>
        </div>
      </section>

      <h2 className="mb-4 font-heading text-2xl">Moments to review</h2>
      <div className="space-y-3">
        {replayMoments.map((moment) => (
          <button
            onClick={() => onPlayheadChange(moment.time)}
            key={moment.time}
            className={`${cardClass} flex min-h-11 w-full items-start gap-5 p-5 text-start transition-colors focus-visible:ring-2 focus-visible:ring-violet-600 ${
              playhead === moment.time
                ? "border-[#6250e8] bg-[#f3f0ff]"
                : "hover:bg-[#faf9ff]"
            }`}
          >
            <span className="rounded-md bg-[#ebe7ff] px-2 py-1 font-mono text-sm text-[#6250e8]">
              {formatClock(moment.time)}
            </span>
            <div className="flex-1">
              <h3 className="text-sm font-semibold">{moment.title}</h3>
              <p className="mt-1 text-sm text-[#666779]">{moment.detail}</p>
              <p className="mt-2 text-sm text-[#6250e8]">{moment.tip}</p>
            </div>
            <Icon name="play" />
          </button>
        ))}
      </div>
        </>
      )}
    </>
  );
}
