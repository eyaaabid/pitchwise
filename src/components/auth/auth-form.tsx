"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthMode = "login" | "signup";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const isSignup = mode === "signup";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (isSignup && password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const result = isSignup
        ? await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
          })
        : await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      if (isSignup && !result.data.session) {
        setNotice("Check your email for a confirmation link to finish signing up.");
        return;
      }

      const nextPath = new URLSearchParams(window.location.search).get("next");
      const safeNextPath =
        nextPath?.startsWith("/") &&
        !nextPath.startsWith("//") &&
        !nextPath.startsWith("/\\")
          ? nextPath
          : "/";
      router.replace(safeNextPath);
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Authentication could not be completed.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <section className="w-full max-w-[440px] rounded-[24px] border border-[#e5e5ef] bg-white p-8 shadow-[0_16px_40px_#2420380a] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-heading text-2xl font-bold tracking-tight"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6250e8] text-white">
            <span className="h-3 w-[3px] rounded-full bg-white" />
            <span className="mx-1 h-5 w-[3px] rounded-full bg-white" />
            <span className="h-3 w-[3px] rounded-full bg-white" />
          </span>
          pitchwise<span className="text-[#6250e8]">.</span>
        </Link>

        <p className="mb-2 mt-10 text-xs font-medium tracking-[1.6px] text-[#6250e8]">
          {isSignup ? "START YOUR PRACTICE" : "WELCOME BACK"}
        </p>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          {isSignup ? "Create your account." : "Good to have you back."}
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#666779]">
          {isSignup
            ? "Make space to think out loud and get a little better every time."
            : "Sign in to continue your interview practice."}
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 min-h-12 w-full rounded-xl border border-[#e0e0ed] px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              name="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={6}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 min-h-12 w-full rounded-xl border border-[#e0e0ed] px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
            />
          </label>

          {isSignup && (
            <label className="block text-sm font-medium">
              Confirm password
              <input
                type="password"
                name="password-confirmation"
                autoComplete="new-password"
                minLength={6}
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                className="mt-2 min-h-12 w-full rounded-xl border border-[#e0e0ed] px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
              />
            </label>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#a33c2f]"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="rounded-xl bg-[#eaf3e9] px-4 py-3 text-sm text-[#326143]"
            >
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#6250e8] px-5 text-sm font-medium text-white transition-colors hover:bg-[#4f3cce] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
          >
            {pending
              ? "Please wait…"
              : isSignup
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#666779]">
          {isSignup ? "Already have an account?" : "New to Pitchwise?"}{" "}
          <Link
            href={isSignup ? "/auth/login" : "/auth/signup"}
            className="font-medium text-[#6250e8] hover:underline"
          >
            {isSignup ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
