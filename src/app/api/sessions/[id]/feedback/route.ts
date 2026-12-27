import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import {
  practiceSessionIdSchema,
  savedSessionFeedbackResponseSchema,
  sessionFeedbackResponseSchema,
  sessionFeedbackValuesSchema,
} from "@/features/workspace/schemas";
import { authenticateRequest } from "@/lib/supabase/authenticated-request";

const feedbackColumns =
  "session_id, clarity, problem_exploration, tradeoff_awareness, active_communication, notes, created_at, updated_at";

const groqResponseSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullable(),
        }),
      }),
    )
    .min(1),
});

type FeedbackRouteContext = {
  params: Promise<{ id: string }>;
};

async function getOwnedSession(
  supabase: SupabaseClient,
  sessionId: string,
  userId: string,
) {
  return supabase
    .from("practice_sessions")
    .select("id, status, scenario, language, intensity")
    .eq("id", sessionId)
    .eq("user_id", userId)
    .maybeSingle();
}

async function getAuthenticatedSession(
  context: FeedbackRouteContext,
) {
  const { id: sessionId } = await context.params;
  if (!practiceSessionIdSchema.safeParse(sessionId).success) {
    return {
      response: NextResponse.json(
        { error: "The practice session ID is invalid." },
        { status: 400 },
      ),
    };
  }

  const auth = await authenticateRequest();
  if ("response" in auth) return { response: auth.response };

  const { data: session, error } = await getOwnedSession(
    auth.supabase,
    sessionId,
    auth.user.id,
  );
  if (error) {
    console.error("Could not verify practice session ownership.", error);
    return {
      response: NextResponse.json(
        { error: "Could not load session feedback." },
        { status: 500 },
      ),
    };
  }
  if (!session) {
    return {
      response: NextResponse.json(
        { error: "Practice session not found." },
        { status: 404 },
      ),
    };
  }

  return { auth, session, sessionId };
}

export async function GET(
  _request: Request,
  context: FeedbackRouteContext,
) {
  const result = await getAuthenticatedSession(context);
  if ("response" in result) return result.response;

  const { data, error } = await result.auth.supabase
    .from("session_feedback")
    .select(feedbackColumns)
    .eq("session_id", result.sessionId)
    .maybeSingle();

  if (error) {
    console.error("Could not load session feedback.", error);
    return NextResponse.json(
      { error: "Could not load session feedback." },
      { status: 500 },
    );
  }

  const parsed = sessionFeedbackResponseSchema.safeParse({ feedback: data });
  if (!parsed.success) {
    console.error("The session feedback response was invalid.", parsed.error);
    return NextResponse.json(
      { error: "The saved session feedback was invalid." },
      { status: 500 },
    );
  }

  return NextResponse.json(parsed.data);
}

export async function POST(
  _request: Request,
  context: FeedbackRouteContext,
) {
  const result = await getAuthenticatedSession(context);
  if ("response" in result) return result.response;
  if (result.session.status !== "completed") {
    return NextResponse.json(
      { error: "Feedback is available after the session is completed." },
      { status: 409 },
    );
  }

  const { data: existingFeedback, error: feedbackError } =
    await result.auth.supabase
      .from("session_feedback")
      .select(feedbackColumns)
      .eq("session_id", result.sessionId)
      .maybeSingle();

  if (feedbackError) {
    console.error("Could not check for saved session feedback.", feedbackError);
    return NextResponse.json(
      { error: "Could not load session feedback." },
      { status: 500 },
    );
  }
  if (existingFeedback) {
    return NextResponse.json({ feedback: existingFeedback });
  }

  const { data: messages, error: messagesError } =
    await result.auth.supabase
      .from("session_messages")
      .select("role, content")
      .eq("session_id", result.sessionId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(24);

  if (messagesError) {
    console.error("Could not load the session transcript for feedback.", messagesError);
    return NextResponse.json(
      { error: "Could not load the session transcript." },
      { status: 500 },
    );
  }

  const transcriptMessages = (messages ?? []).reverse();
  if (!transcriptMessages.some((message) => message.role === "candidate")) {
    return NextResponse.json(
      { error: "Send at least one response before generating feedback." },
      { status: 409 },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The Groq API key is not configured on the server." },
      { status: 503 },
    );
  }

  const transcript = transcriptMessages
    .map(
      (message) =>
        `${message.role === "interviewer" ? "Interviewer" : "Candidate"}: ${message.content.slice(0, 2000)}`,
    )
    .join("\n\n")
    .slice(-24_000);

  let groqResponse: Response;
  try {
    groqResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content: [
                "Evaluate only the candidate's interview performance, not the interviewer.",
                `Scenario: ${result.session.scenario}.`,
                `Interview intensity: ${result.session.intensity}.`,
                `Write the notes in ${result.session.language}.`,
                "Score each rubric dimension from 1 (needs substantial work) to 5 (strong).",
                "Clarity means organized, understandable explanations; problem exploration means clarifying constraints and reasoning through the problem; trade-off awareness means comparing alternatives and costs; active communication means making the candidate's thinking visible.",
                "Base every score and note only on evidence in the transcript.",
                "Mention one specific strength, one improvement, and a practical next step, using a concrete example from the transcript.",
                "Do not infer speaking pace, tone, or body language from text.",
                "If the transcript has little evidence for a dimension, use a conservative score and say so.",
                "Return a JSON object with integer fields clarity, problem_exploration, tradeoff_awareness, active_communication, and a concise notes string.",
              ].join(" "),
            },
            {
              role: "user",
              content: `Evaluate this transcript:\n\n${transcript}`,
            },
          ],
          response_format: { type: "json_object" },
          max_tokens: 600,
          temperature: 0.2,
        }),
        signal: AbortSignal.timeout(30_000),
      },
    );
  } catch (error) {
    console.error("Could not contact Groq to generate feedback.", error);
    return NextResponse.json(
      { error: "AI feedback could not be generated right now." },
      { status: 502 },
    );
  }

  if (!groqResponse.ok) {
    console.error("Groq feedback request failed.", {
      status: groqResponse.status,
    });
    return NextResponse.json(
      { error: "AI feedback could not be generated right now." },
      { status: 502 },
    );
  }

  let groqPayload: unknown;
  try {
    groqPayload = await groqResponse.json();
  } catch (error) {
    console.error("Groq returned an invalid feedback response body.", error);
    return NextResponse.json(
      { error: "The AI feedback response was invalid." },
      { status: 502 },
    );
  }

  const parsedGroqResponse = groqResponseSchema.safeParse(groqPayload);
  const content =
    parsedGroqResponse.success &&
    parsedGroqResponse.data.choices[0].message.content;
  if (!content) {
    console.error("Groq returned no feedback content.");
    return NextResponse.json(
      { error: "The AI feedback response was empty." },
      { status: 502 },
    );
  }

  let feedbackPayload: unknown;
  try {
    feedbackPayload = JSON.parse(content);
  } catch (error) {
    console.error("Groq returned malformed feedback JSON.", error);
    return NextResponse.json(
      { error: "The AI feedback response was not valid JSON." },
      { status: 502 },
    );
  }

  const parsedFeedback = sessionFeedbackValuesSchema.safeParse(feedbackPayload);
  if (!parsedFeedback.success) {
    console.error("Groq returned feedback with an invalid shape.", parsedFeedback.error);
    return NextResponse.json(
      { error: "The AI feedback response did not match the expected format." },
      { status: 502 },
    );
  }

  const { data: savedFeedback, error: saveError } =
    await result.auth.supabase
      .from("session_feedback")
      .upsert(
        {
          session_id: result.sessionId,
          ...parsedFeedback.data,
        },
        { onConflict: "session_id" },
      )
      .select(feedbackColumns)
      .single();

  if (saveError) {
    console.error("Could not save generated session feedback.", saveError);
    return NextResponse.json(
      { error: "Could not save generated session feedback." },
      { status: 500 },
    );
  }

  const parsedSavedFeedback = savedSessionFeedbackResponseSchema.safeParse({
    feedback: savedFeedback,
  });
  if (!parsedSavedFeedback.success) {
    console.error(
      "The saved session feedback response was invalid.",
      parsedSavedFeedback.error,
    );
    return NextResponse.json(
      { error: "The saved session feedback was invalid." },
      { status: 500 },
    );
  }

  return NextResponse.json(parsedSavedFeedback.data, { status: 201 });
}