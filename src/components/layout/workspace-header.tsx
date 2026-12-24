"use client";

import { Icon, type IconName } from "@/components/ui/icon";
import { buttonClass } from "@/components/workspace-ui";
import type { WorkspaceView } from "@/features/workspace/types";

const navigation: ReadonlyArray<{ label: WorkspaceView; icon: IconName }> = [
  { label: "Home", icon: "home" },
  { label: "Progress", icon: "chart" },
  { label: "Peer room", icon: "people" },
];

export function WorkspaceHeader({
  view,
  language,
  onNavigate,
  onLanguageChange,
}: {
  view: WorkspaceView;
  language: string;
  onNavigate: (view: WorkspaceView) => void;
  onLanguageChange: (language: string) => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e5e5ef] bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[88px] max-w-[1208px] flex-wrap items-center justify-between gap-3 px-6">
        <button
          onClick={() => onNavigate("Home")}
          aria-label="Pitchwise home"
          className={`${buttonClass} gap-2.5 px-0 text-xl tracking-tight`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6250e8] text-white">
            <span className="h-3 w-[3px] rounded-full bg-white" />
            <span className="mx-1 h-5 w-[3px] rounded-full bg-white" />
            <span className="h-3 w-[3px] rounded-full bg-white" />
          </span>
          <span className="font-heading text-[25px] font-bold">
            pitchwise<span className="text-[#6250e8]">.</span>
          </span>
        </button>

        <nav
          className="order-3 flex w-full gap-1 overflow-x-auto rounded-2xl bg-[#f5f4fa] p-1 md:order-2 md:w-auto"
          aria-label="Main navigation"
        >
          {navigation.map(({ label, icon }) => (
            <button
              key={label}
              onClick={() => onNavigate(label)}
              aria-current={view === label ? "page" : undefined}
              className={`${buttonClass} px-4 ${
                view === label
                  ? "bg-white text-[#6250e8] shadow-sm"
                  : "text-[#666779] hover:text-[#202131]"
              }`}
            >
              <Icon name={icon} />
              {label}
              {label === "Peer room" && (
                <span className="rounded-md bg-[#e9e5fb] px-1.5 py-0.5 text-xs text-[#6250a0]">
                  BETA
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="order-2 flex items-center gap-4 md:order-3">
          <select
            aria-label="Interface language"
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
            className="min-h-11 cursor-pointer bg-transparent text-sm focus-visible:ring-2 focus-visible:ring-violet-600"
          >
            <option>English</option>
            <option>Français</option>
            <option>العربية</option>
          </select>
          <span className="h-6 w-px bg-[#e0e0ed]" />
          <span className="hidden text-sm sm:block">Alex Morgan</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eeeaff] text-xs font-semibold">
            AM
          </span>
        </div>
      </div>
    </header>
  );
}
