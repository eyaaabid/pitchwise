"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";
import { buttonClass } from "@/components/workspace-ui";
import type { WorkspaceView } from "@/features/workspace/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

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
  const router = useRouter();
  const [accountEmail, setAccountEmail] = useState("Your account");
  const [authError, setAuthError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccountEmail(session?.user.email ?? "Your account");
    });

    void supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthError(error.message);
          return;
        }
        setAccountEmail(data.user?.email ?? "Your account");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setAuthError(
          error instanceof Error ? error.message : "Could not load account.",
        );
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    setAuthError("");
    setSigningOut(true);
    try {
      const { error } = await createSupabaseBrowserClient().auth.signOut();
      if (error) throw error;
      router.replace("/auth/login");
      router.refresh();
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Sign out could not be completed.",
      );
    } finally {
      setSigningOut(false);
    }
  };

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
          <span className="hidden max-w-48 truncate text-sm sm:block">
            {accountEmail}
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eeeaff] text-xs font-semibold">
            {accountEmail === "Your account"
              ? "PW"
              : accountEmail.slice(0, 2).toUpperCase()}
          </span>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className={`${buttonClass} min-h-9 px-2 text-xs text-[#6250e8]`}
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
        {authError && (
          <p role="alert" className="w-full pb-3 text-end text-sm text-[#a33c2f]">
            {authError}
          </p>
        )}
      </div>
    </header>
  );
}
