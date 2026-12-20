import type { Urgency } from "@/shared/api/types";

export const urgencyOptions: {
  value: Urgency;
  label: string;
  description: string;
}[] = [
  {
    value: "critical",
    label: "Critical",
    description: "Needed within hours. Surgery under way, major trauma, haemorrhage.",
  },
  {
    value: "urgent",
    label: "Urgent",
    description: "Needed within a day or two.",
  },
  {
    value: "routine",
    label: "Planned",
    description: "Scheduled procedure, needed later this week.",
  },
];

/** Critical first — a donor scanning the list should see those at the top. */
export const urgencyRank: Record<Urgency, number> = {
  critical: 0,
  urgent: 1,
  routine: 2,
};

export const urgencyLabel: Record<Urgency, string> = {
  critical: "Critical",
  urgent: "Urgent",
  routine: "Planned",
};

/**
 * Colour alone must never carry the meaning, so each tone is always paired
 * with its text label in the UI.
 */
export const urgencyTone: Record<Urgency, "danger" | "warning" | "neutral"> = {
  critical: "danger",
  urgent: "warning",
  routine: "neutral",
};
