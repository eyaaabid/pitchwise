import { NextResponse } from "next/server";
import { practiceSessionIdSchema } from "@/features/workspace/schemas";
import { authenticateRequest } from "@/lib/supabase/authenticated-request";

const sessionColumns =
  "id, scenario, language, intensity, status, started_at, completed_at, created_at, updated_at";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!practiceSessionIdSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "The practice session ID is invalid." },
      { status: 400 },
    );
  }

  const auth = await authenticateRequest();
  if ("response" in auth) return auth.response;

  const { data, error } = await auth.supabase
    .from("practice_sessions")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .eq("status", "in_progress")
    .select(sessionColumns)
    .maybeSingle();

  if (error) {
    console.error("Could not complete practice session.", error);
    return NextResponse.json(
      { error: "Could not complete practice session." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Practice session was not found or has already been completed." },
      { status: 404 },
    );
  }

  return NextResponse.json({ session: data });
}