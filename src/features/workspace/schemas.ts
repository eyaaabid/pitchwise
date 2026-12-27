import { z } from "zod";
import {
  intensities,
  interfaceLanguages,
  scenarioNames,
} from "@/features/workspace/types";

export const createPracticeSessionSchema = z.object({
  scenario: z.enum(scenarioNames),
  language: z.enum(interfaceLanguages).default("English"),
  intensity: z.enum(intensities).default("Balanced"),
});

export const createdPracticeSessionSchema = z.object({
  session: z.object({
    id: z.uuid(),
  }),
});

export const practiceSessionSchema = z.object({
  id: z.uuid(),
  scenario: z.enum(scenarioNames),
  language: z.enum(interfaceLanguages),
  intensity: z.enum(intensities),
  status: z.enum(["in_progress", "completed"]),
  started_at: z.string(),
  completed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const practiceSessionsResponseSchema = z.object({
  sessions: z.array(practiceSessionSchema),
});

export const sessionMessageSchema = z.object({
  id: z.uuid(),
  session_id: z.uuid(),
  role: z.enum(["candidate", "interviewer"]),
  content: z.string(),
  created_at: z.string(),
});

export const sessionMessagesResponseSchema = z.object({
  messages: z.array(sessionMessageSchema),
});

export const sessionFeedbackValuesSchema = z.object({
  clarity: z.number().int().min(1).max(5),
  problem_exploration: z.number().int().min(1).max(5),
  tradeoff_awareness: z.number().int().min(1).max(5),
  active_communication: z.number().int().min(1).max(5),
  notes: z.string().trim().min(1).max(2000),
});

export const sessionFeedbackSchema = sessionFeedbackValuesSchema.extend({
  session_id: z.uuid(),
  notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const sessionFeedbackResponseSchema = z.object({
  feedback: sessionFeedbackSchema.nullable(),
});

export const savedSessionFeedbackResponseSchema = z.object({
  feedback: sessionFeedbackSchema,
});

export const updatedPracticeSessionSchema = z.object({
  session: practiceSessionSchema,
});

export const practiceSessionIdSchema = z.string().uuid();

export const createSessionMessageSchema = z.object({
  content: z.string().trim().min(1).max(20_000),
});

export const createdSessionMessageSchema = z.object({
  message: z.object({
    id: z.uuid(),
    content: z.string(),
  }),
});

export const createdSessionTurnSchema = z.object({
  messages: z.array(sessionMessageSchema).length(2),
});

export type PracticeSession = z.infer<typeof practiceSessionSchema>;
export type SessionMessage = z.infer<typeof sessionMessageSchema>;
export type SessionFeedback = z.infer<typeof sessionFeedbackSchema>;
