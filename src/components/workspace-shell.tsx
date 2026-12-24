"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { WorkspaceHeader } from "@/components/layout/workspace-header";
import { HomeView } from "@/components/home/home-view";
import { PeerRoomView } from "@/components/peer/peer-room-view";
import { ProgressView } from "@/components/progress/progress-view";
import { ReplayView } from "@/components/replay/replay-view";
import { LiveSessionView } from "@/components/session/live-session-view";
import { starterCode } from "@/features/workspace/data";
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

export function WorkspaceShell() {
  const [view, setView] = useState<WorkspaceView>("Home");
  const [language, setLanguage] = useState("English");
  const [scenario, setScenario] = useState<ScenarioName>("Live coding");
  const [intensity, setIntensity] = useState<Intensity>("Balanced");
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [habit, setHabit] = useState(false);
  const [speech, setSpeech] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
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

  const startSession = (nextScenario: ScenarioName) => {
    setScenario(nextScenario);
    setElapsed(0);
    setHabit(false);
    setMessages([]);
    setView("Live session");
  };

  const finishSession = () => {
    setView("Replay");
    try {
      localStorage.setItem("pitchwise-practiced", "yes");
      window.dispatchEvent(new Event(practiceStatusEvent));
    } catch {
      setNotice("Session ended, but practice status could not be saved.");
    }
  };

  const sendResponse = () => {
    const response = speech.trim();
    if (!response) return;
    setMessages((current) => [...current, response]);
    if (/complex|O\(|linear|space|time/i.test(response)) setHabit(true);
    setSpeech("");
  };

  const saveFeedback = () => {
    try {
      localStorage.setItem("pitchwise-rubric", JSON.stringify(ratings));
      setNotice("Rubric saved on this device. No feedback was sent to a partner.");
    } catch {
      setNotice("Feedback could not be saved on this device.");
    }
  };

  const selectReplay = (nextScenario: ScenarioName) => {
    setScenario(nextScenario);
    setView("Replay");
    setNotice("Showing the interactive sample replay for this scenario.");
  };

  return (
    <div
      dir={language === "العربية" ? "rtl" : "ltr"}
      className="min-h-screen overflow-x-hidden bg-[#f7f7fc] font-sans text-[#202131]"
    >
      <WorkspaceHeader
        view={view}
        language={language}
        onNavigate={setView}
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
            playhead={playhead}
            playing={playing}
            onPlayheadChange={setPlayhead}
            onPlayingChange={() => setPlaying((current) => !current)}
            onStart={startSession}
            onNotice={setNotice}
          />
        )}
        {view === "Progress" && (
          <ProgressView onStart={startSession} onReplay={selectReplay} />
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
