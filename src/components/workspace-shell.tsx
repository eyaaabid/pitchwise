"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { WorkspaceHeader } from "@/components/layout/workspace-header";
import { HomeView } from "@/components/home/home-view";
import { PeerRoomView } from "@/components/peer/peer-room-view";
import { ProgressView } from "@/components/progress/progress-view";
import { ReplayView } from "@/components/replay/replay-view";
import { LiveSessionView } from "@/components/session/live-session-view";
import { starterCode } from "@/features/workspace/data";
import {
  createdPracticeSessionSchema,
  createdSessionTurnSchema,
  practiceSessionsResponseSchema,
  savedSessionFeedbackResponseSchema,
  sessionFeedbackResponseSchema,
  sessionMessagesResponseSchema,
  updatedPracticeSessionSchema,
} from "@/features/workspace/schemas";
import type {
  PracticeSession,
  SessionFeedback,
  SessionMessage,
} from "@/features/workspace/schemas";
import type {
  Intensity,
  ScenarioName,
  WorkspaceView,
} from "@/features/workspace/types";

const practiceStatusEvent = "pitchwise-practice-status";

function subscribeToPracticeStatus(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(practiceStatusEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(practiceStatusEvent, onChange);
  };
}

function getPracticeStatus() {
  return localStorage.getItem("pitchwise-practiced") === "yes";
}

function getServerPracticeStatus() {
  return false;
}

function getApiError(payload: unknown, fallback: string) {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }

  return fallback;
}

export function WorkspaceShell() {
  const [view, setView] = useState<WorkspaceView>("Home");
  const [language, setLanguage] = useState("English");
  const [scenario, setScenario] = useState<ScenarioName>("Live coding");
  const [intensity, setIntensity] = useState<Intensity>("Balanced");
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [habit, setHabit] = useState(false);
  const [speech, setSpeech] = useState("");
  const [messages, setMessages] = useState<SessionMessage[]>([]);
  const [code, setCode] = useState(starterCode);
  const completed = useSyncExternalStore(
    subscribeToPracticeStatus,
    getPracticeStatus,
    getServerPracticeStatus,
  );
  const [playhead, setPlayhead] = useState(220);
  const [playing, setPlaying] = useState(false);
  const [role, setRole] = useState<"Candidate" | "Interviewer">("Candidate");
  const [ratings, setRatings] = useState([3, 4, 3, 4]);
  const [notice, setNotice] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [practiceSessions, setPracticeSessions] = useState<PracticeSession[]>([]);
  const [practiceSessionsLoading, setPracticeSessionsLoading] = useState(false);
  const [replaySession, setReplaySession] = useState<PracticeSession | null>(null);
  const [replayMessages, setReplayMessages] = useState<SessionMessage[]>([]);
  const [replayMessagesLoading, setReplayMessagesLoading] = useState(false);
  const [replayFeedback, setReplayFeedback] = useState<SessionFeedback | null>(
    null,
  );
  const [replayFeedbackLoading, setReplayFeedbackLoading] = useState(false);
  const [replayFeedbackError, setReplayFeedbackError] = useState("");
  const [generatingReply, setGeneratingReply] = useState(false);
  const sessionRequestInFlight = useRef(false);
  const messageRequestInFlight = useRef(false);

  useEffect(() => {
    if (view !== "Live session" || muted) return;
    const timer = window.setInterval(() => {
      setElapsed((seconds) => seconds + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view, muted]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setPlayhead((seconds) => {
        if (seconds >= 1920) {
          setPlaying(false);
          return 1920;
        }
        return seconds + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (view !== "Progress") return;
    let active = true;

    const loadPracticeSessions = async () => {
      try {
        const response = await fetch("/api/sessions");
        const payload: unknown = await response.json();
        if (!response.ok) {
          throw new Error(
            getApiError(payload, "Could not load practice sessions."),
          );
        }

        const parsed = practiceSessionsResponseSchema.safeParse(payload);
        if (!parsed.success) {
          throw new Error("The practice sessions response was invalid.");
        }
        if (active) setPracticeSessions(parsed.data.sessions);
      } catch (error) {
        console.error("Could not load practice sessions.", error);
        if (active) {
          setNotice(
            error instanceof Error
              ? error.message
              : "Could not load practice sessions.",
          );
        }
      } finally {
        if (active) setPracticeSessionsLoading(false);
      }
    };

    void loadPracticeSessions();
    return () => {
      active = false;
    };
  }, [view]);

  const loadReplayMessages = async (id: string) => {
    setReplayMessagesLoading(true);
    try {
      const response = await fetch(`/api/sessions/${id}/messages`);
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          getApiError(payload, "Could not load practice session messages."),
        );
      }

      const parsed = sessionMessagesResponseSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error("The practice session messages response was invalid.");
      }
      setReplayMessages(parsed.data.messages);
      setNotice("");
    } catch (error) {
      console.error("Could not load practice session messages.", error);
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not load practice session messages.",
      );
    } finally {
      setReplayMessagesLoading(false);
    }
  };

  const loadSessionFeedback = async (session: PracticeSession) => {
    setReplayFeedback(null);
    setReplayFeedbackError("");
    if (session.status !== "completed") {
      setReplayFeedbackLoading(false);
      return;
    }

    setReplayFeedbackLoading(true);
    try {
      const response = await fetch(
        `/api/sessions/${session.id}/feedback`,
      );
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getApiError(payload, "Could not load session feedback."));
      }

      const parsed = sessionFeedbackResponseSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error("The session feedback response was invalid.");
      }
      if (parsed.data.feedback) {
        setReplayFeedback(parsed.data.feedback);
        return;
      }

      const generationResponse = await fetch(
        `/api/sessions/${session.id}/feedback`,
        { method: "POST" },
      );
      const generationPayload: unknown = await generationResponse.json();
      if (!generationResponse.ok) {
        throw new Error(
          getApiError(
            generationPayload,
            "Could not generate session feedback.",
          ),
        );
      }

      const generated =
        savedSessionFeedbackResponseSchema.safeParse(generationPayload);
      if (!generated.success) {
        throw new Error("The generated feedback response was invalid.");
      }
      setReplayFeedback(generated.data.feedback);
    } catch (error) {
      console.error("Could not load or generate session feedback.", error);
      setReplayFeedbackError(
        error instanceof Error
          ? error.message
          : "Could not load or generate session feedback.",
      );
    } finally {
      setReplayFeedbackLoading(false);
    }
  };

  const startSession = async (nextScenario: ScenarioName) => {
    if (sessionRequestInFlight.current) return;
    sessionRequestInFlight.current = true;
    setNotice("Starting your practice session...");

    try {
      const response = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: nextScenario, language, intensity }),
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        setNotice(getApiError(payload, "Could not start the practice session."));
        return;
      }

      const parsed = createdPracticeSessionSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error("The create-session response was invalid.");
      }

      setSessionId(parsed.data.session.id);
      setScenario(nextScenario);
      setElapsed(0);
      setHabit(false);
      setMessages([]);
      setNotice("");
      setView("Live session");
    } catch (error) {
      console.error("Could not start practice session.", error);
      setNotice("Could not start the practice session. Please try again.");
    } finally {
      sessionRequestInFlight.current = false;
    }
  };

  const finishSession = async () => {
    if (!sessionId || sessionRequestInFlight.current) return;
    sessionRequestInFlight.current = true;
    setNotice("Saving your practice session...");

    try {
      const response = await fetch(`/api/sessions/${sessionId}`, {
        method: "PATCH",
      });
      const payload: unknown = await response.json();

      if (!response.ok) {
        setNotice(getApiError(payload, "Could not save the practice session."));
        return;
      }

      const parsed = updatedPracticeSessionSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error("The complete-session response was invalid.");
      }

      setReplaySession(parsed.data.session);
      setReplayMessages([]);
      setReplayFeedback(null);
      setReplayFeedbackError("");
      setView("Replay");
      setSessionId(null);
      try {
        localStorage.setItem("pitchwise-practiced", "yes");
        window.dispatchEvent(new Event(practiceStatusEvent));
        setNotice("");
      } catch {
        setNotice("Session saved, but practice status could not be saved on this device.");
      }
      void loadReplayMessages(parsed.data.session.id);
      void loadSessionFeedback(parsed.data.session);
    } catch (error) {
      console.error("Could not complete practice session.", error);
      setNotice("Could not save the practice session. Please try again.");
    } finally {
      sessionRequestInFlight.current = false;
    }
  };

  const sendResponse = async () => {
    const response = speech.trim();
    if (!response) return;
    if (!sessionId) {
      setNotice("This practice session is unavailable. Please start a new one.");
      return;
    }
    if (messageRequestInFlight.current) return;
    messageRequestInFlight.current = true;
    setGeneratingReply(true);
    setNotice("Groq is preparing an interviewer response...");

    try {
      const result = await fetch(`/api/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: response }),
      });
      const payload: unknown = await result.json();

      if (!result.ok) {
        setNotice(getApiError(payload, "Could not save your response."));
        return;
      }

      const parsed = createdSessionTurnSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error("The interviewer response was invalid.");
      }

      setMessages((current) => [...current, ...parsed.data.messages]);
      setSpeech((current) => (current === response ? "" : current));
      if (/complex|O\(|linear|space|time/i.test(response)) setHabit(true);
      setNotice("");
    } catch (error) {
      console.error("Could not save practice session message.", error);
      setNotice("Could not save your response. Please try again.");
    } finally {
      setGeneratingReply(false);
      messageRequestInFlight.current = false;
    }
  };

  const saveFeedback = () => {
    try {
      localStorage.setItem("pitchwise-rubric", JSON.stringify(ratings));
      setNotice("Rubric saved on this device. No feedback was sent to a partner.");
    } catch {
      setNotice("Feedback could not be saved on this device.");
    }
  };

  const selectReplay = async (nextSession: PracticeSession) => {
    setScenario(nextSession.scenario);
    setReplaySession(nextSession);
    setReplayMessages([]);
    setReplayFeedback(null);
    setView("Replay");
    await Promise.all([
      loadReplayMessages(nextSession.id),
      loadSessionFeedback(nextSession),
    ]);
  };

  const navigateToView = (nextView: WorkspaceView) => {
    if (nextView === "Progress" && view !== "Progress") {
      setPracticeSessionsLoading(true);
    }
    setView(nextView);
  };

  return (
    <div
      dir={language === "العربية" ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-hidden bg-[#f7f7fc] font-sans text-[#202131]"
    >
      <WorkspaceHeader
        view={view}
        language={language}
        onNavigate={navigateToView}
        onLanguageChange={setLanguage}
      />
      <main className="mx-auto max-w-[1208px] px-6 pb-10">
        {view === "Home" && (
          <HomeView
            language={language}
            intensity={intensity}
            completed={completed}
            onIntensityChange={setIntensity}
            onStart={startSession}
            onNavigate={setView}
          />
        )}
        {view === "Live session" && (
          <LiveSessionView
            scenario={scenario}
            language={language}
            intensity={intensity}
            elapsed={elapsed}
            code={code}
            messages={messages}
            generatingReply={generatingReply}
            speech={speech}
            habit={habit}
            muted={muted}
            onCodeChange={setCode}
            onSpeechChange={setSpeech}
            onSend={sendResponse}
            onHabitChange={() => setHabit((current) => !current)}
            onMuteChange={() => setMuted((current) => !current)}
            onFinish={finishSession}
          />
        )}
        {view === "Replay" && (
          <ReplayView
            scenario={scenario}
            session={replaySession}
            messages={replayMessages}
            messagesLoading={replayMessagesLoading}
            feedback={replayFeedback}
            feedbackLoading={replayFeedbackLoading}
            feedbackError={replayFeedbackError}
            onRetryFeedback={() => {
              if (replaySession) void loadSessionFeedback(replaySession);
            }}
            playhead={playhead}
            playing={playing}
            onPlayheadChange={setPlayhead}
            onPlayingChange={() => setPlaying((current) => !current)}
            onStart={startSession}
            onNotice={setNotice}
          />
        )}
        {view === "Progress" && (
          <ProgressView
            sessions={practiceSessions}
            sessionsLoading={practiceSessionsLoading}
            onStart={startSession}
            onReplay={selectReplay}
          />
        )}
        {view === "Peer room" && (
          <PeerRoomView
            role={role}
            ratings={ratings}
            code={code}
            onRoleChange={setRole}
            onRatingChange={(index, rating) =>
              setRatings((current) =>
                current.map((value, item) => (item === index ? rating : value)),
              )
            }
            onCodeChange={setCode}
            onSave={saveFeedback}
          />
        )}
      </main>
      <footer className="mx-auto flex max-w-[1160px] flex-wrap justify-between gap-3 border-t border-[#e5e5ef] px-6 py-6 text-xs text-[#666779] lg:px-0">
        <span>
          pitchwise. <span className="ms-2">Think out loud. Walk in ready.</span>
        </span>
        <span>Built for real people, not perfect interviews.</span>
      </footer>
      {notice && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 w-[min(90%,560px)] -translate-x-1/2 rounded-xl bg-[#30274f] p-4 text-center text-sm text-white shadow-lg"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
