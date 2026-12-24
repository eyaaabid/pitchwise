import { NextResponse } from "next/server";
import { createPracticeSessionSchema } from "@/features/workspace/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const sessionColumns =
  "id, scenario, language, intensity, status, started_at, completed_at, created_at, updated_at";

async function authenticateRequest() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    if (
      error.name === "AuthSessionMissingError" ||
      error.status === 401 ||
      error.status === 403
    ) {
      return {
        response: NextResponse.json(
          { error: "Authentication is required." },
          { status: 401 },
        ),
      };
    }

    console.error("Could not verify the Supabase user.", error);
    return {
      response: NextResponse.json(
        { error: "Could not verify your session." },
        { status: 503 },
      ),
    };
  }

  if (!data.user) {
    return {
      response: NextResponse.json(
        { error: "Authentication is required." },
        { status: 401 },
      ),
    };
  }

  return { supabase, user: data.user };
}

export async function GET() {
  const auth = await authenticateRequest();
  if ("response" in auth) return auth.response;

  const { data, error } = await auth.supabase
    .from("practice_sessions")
    .select(sessionColumns)
    .eq("user_id", auth.user.id)
    .order("started_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Could not list practice sessions.", error);
    return NextResponse.json(
      { error: "Could not load practice sessions." },
      { status: 500 },
    );
  }

  return NextResponse.json({ sessions: data });
}

export async function POST(request: Request) {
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

  const parsed = createPracticeSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "The practice session details are invalid.",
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

  const { data, error } = await auth.supabase
    .from("practice_sessions")
    .insert({
      ...parsed.data,
      user_id: auth.user.id,
    })
    .select(sessionColumns)
    .single();

  if (error) {
    console.error("Could not create practice session.", error);
    return NextResponse.json(
      { error: "Could not create practice session." },
      { status: 500 },
    );
  }

  return NextResponse.json({ session: data }, { status: 201 });
}