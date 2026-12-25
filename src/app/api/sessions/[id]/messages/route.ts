import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createSessionMessageSchema,
  practiceSessionIdSchema,
} from "@/features/workspace/schemas";
import { authenticateRequest } from "@/lib/supabase/authenticated-request";

const messageColumns = "id, session_id, role, content, created_at";

type SessionRouteContext = {
  params: Promise<{ id: string }>;
};

async function getOwnedSession(
  supabase: SupabaseClient,
  sessionId: string,
  userId: string,
) {
  return supabase
    .from("practice_sessions")
    .select("id, status")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();
}

export async function GET(_request: Request, { params }: SessionRouteContext) {
  const { id } = await params;
  if (!practiceSessionIdSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "The practice session ID is invalid." },
      { status: 400 },
    );
  }

  const auth = await authenticateRequest();
  if ("response" in auth) return auth.response;

  const { data: session, error: sessionError } = await getOwnedSession(
    auth.supabase,
    id,
    auth.user.id,
  );
  if (sessionError) {
    console.error("Could not verify practice session ownership.", sessionError);
    return NextResponse.json(
      { error: "Could not load practice session messages." },
      { status: 500 },
    );
  }
  if (!session) {
    return NextResponse.json(
      { error: "Practice session not found." },
      { status: 404 },
    );
  }
  const { data, error } = await auth.supabase
    .from("session_messages")
    .select(messageColumns)
    .eq("session_id", id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true })
    .limit(500);

  if (error) {
    console.error("Could not list practice session messages.", error);
    return NextResponse.json(
      { error: "Could not load practice session messages." },
      { status: 500 },
    );
  }

  return NextResponse.json({ messages: data });
}

export async function POST(request: Request, { params }: SessionRouteContext) {
  const { id } = await params;
  if (!practiceSessionIdSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "The practice session ID is invalid." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "The request body must be valid JSON." },
        { status: 400 },
      );
    }
    throw error;
  }

  const parsed = createSessionMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "The message is invalid.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const auth = await authenticateRequest();
  if ("response" in auth) return auth.response;

  const { data: session, error: sessionError } = await getOwnedSession(
    auth.supabase,
    id,
    auth.user.id,
  );
  if (sessionError) {
    console.error("Could not verify practice session ownership.", sessionError);
    return NextResponse.json(
      { error: "Could not save practice session message." },
      { status: 500 },
    );
  }
  if (!session) {
    return NextResponse.json(
      { error: "Practice session not found." },
      { status: 404 },
    );
  }
  if (session.status !== "in_progress") {
    return NextResponse.json(
      { error: "Messages can only be added to an in-progress session." },
      { status: 409 },
    );
  }

  const { data, error } = await auth.supabase
    .from("session_messages")
    .insert({
      session_id: id,
      role: "candidate",
      content: parsed.data.content,
    })
    .select(messageColumns)
    .single();

  if (error) {
    console.error("Could not save practice session message.", error);
    return NextResponse.json(
      { error: "Could not save practice session message." },
      { status: 500 },
    );
  }

  return NextResponse.json({ message: data }, { status: 201 });
}