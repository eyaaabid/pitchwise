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
