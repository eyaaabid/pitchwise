import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json(
      { error: "The email confirmation link is missing its code." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.json(
      { error: "Email confirmation failed. Request a new confirmation link." },
      { status: 400 },
    );
  }

  const nextPath = request.nextUrl.searchParams.get("next");
  const safeNextPath =
    nextPath?.startsWith("/") &&
    !nextPath.startsWith("//") &&
    !nextPath.startsWith("/\\")
      ? nextPath
      : "/";

  return NextResponse.redirect(new URL(safeNextPath, request.url));
}
