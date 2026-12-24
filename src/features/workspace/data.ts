import type { ScenarioName } from "./types";

export const scenarios = [
  {
    name: "Live coding",
    time: 45,
    icon: "code",
    label: "THINK. CODE. EXPLAIN.",
    description:
      "Solve a real problem. Talk through your approach, trade-offs, and the occasional dead end.",
    tag: "A good place to start",
  },
  {
    name: "System design",
    time: 40,
    icon: "layers",
    label: "SEE THE BIG PICTURE.",
    description:
      "Turn an open-ended question into a thoughtful system. Make your decisions make sense.",
    tag: "Architecture & trade-offs",
  },
  {
    name: "Walk me through your CV",
    time: 25,
    icon: "user",
    label: "TELL YOUR STORY.",
    description:
      "Connect the dots in your experience. Practice a story that sounds like you, not a script.",
    tag: "Your experience, out loud",
  },
] as const satisfies ReadonlyArray<{
  name: ScenarioName;
  time: number;
  icon: "code" | "layers" | "user";
  label: string;
  description: string;
  tag: string;
}>;

export const sessions = [
  {
    name: "Live coding",
    date: "Today, 10:24 AM",
    clarity: 82,
    pace: 142,
    fillers: 8,
    duration: "32 min",
  },
  {
    name: "System design",
    date: "Jun 11, 2025",
    clarity: 76,
    pace: 151,
    fillers: 12,
    duration: "40 min",
  },
  {
    name: "Live coding",
    date: "Jun 9, 2025",
    clarity: 71,
    pace: 158,
    fillers: 16,
    duration: "38 min",
  },
  {
    name: "Walk me through your CV",
    date: "Jun 6, 2025",
    clarity: 68,
    pace: 163,
    fillers: 19,
    duration: "25 min",
  },
] as const;

export const replayMoments = [
  {
    time: 220,
    title: "A little quiet before the breakthrough",
    detail: "Silent for 40 seconds before choosing a data structure.",
    tip: "Bring the interviewer along: “I’m comparing a map with a sorted array.”",
  },
  {
    time: 510,
    title: "You made your reasoning visible",
    detail: "Clearly explained why a hash map fits the problem.",
    tip: "Keep connecting your data structure to the constraint it solves.",
  },
  {
    time: 945,
    title: "Name the trade-off",
    detail: "Moved to implementation without stating space complexity.",
    tip: "Add one sentence about what your solution costs in memory.",
  },
] as const;

export const starterCode = `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];

    if (seen.has(complement)) {
      return [seen.get(complement)!, i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`;

export function formatClock(seconds: number) {
  return `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}
