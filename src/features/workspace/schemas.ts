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
