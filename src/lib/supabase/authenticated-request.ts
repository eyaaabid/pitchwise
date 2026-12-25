import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function authenticateRequest() {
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
