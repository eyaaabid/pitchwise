export type WorkspaceView =
  | "Home"
  | "Live session"
  | "Replay"
  | "Progress"
  | "Peer room";

export const scenarioNames = [
  "Live coding",
  "System design",
  "Walk me through your CV",
] as const;

export const interfaceLanguages = ["English", "Français", "العربية"] as const;

export const intensities = ["Gentle", "Balanced", "Stretch"] as const;

export type ScenarioName = (typeof scenarioNames)[number];
export type InterfaceLanguage = (typeof interfaceLanguages)[number];
export type Intensity = (typeof intensities)[number];
export type SessionMetric = "clarity" | "pace" | "fillers";
