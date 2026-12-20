import type { BloodGroup } from "@/shared/config/blood-groups";

/**
 * Red blood cell compatibility.
 *
 * Educational reference only. The hospital performs a crossmatch before any
 * transfusion; this table never decides what a patient receives. It exists so
 * someone searching "who can donate to O negative" finds an answer, and so a
 * requester understands why their matches are limited.
 *
 * Plasma compatibility runs the opposite way and is deliberately omitted —
 * mixing the two is the classic way to mislead people.
 */
export const canDonateTo: Record<BloodGroup, BloodGroup[]> = {
  "O−": ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A−": ["A−", "A+", "AB−", "AB+"],
  "A+": ["A+", "AB+"],
  "B−": ["B−", "B+", "AB−", "AB+"],
  "B+": ["B+", "AB+"],
  "AB−": ["AB−", "AB+"],
  "AB+": ["AB+"],
};

export const canReceiveFrom: Record<BloodGroup, BloodGroup[]> = {
  "O−": ["O−"],
  "O+": ["O−", "O+"],
  "A−": ["O−", "A−"],
  "A+": ["O−", "O+", "A−", "A+"],
  "B−": ["O−", "B−"],
  "B+": ["O−", "O+", "B−", "B+"],
  "AB−": ["O−", "A−", "B−", "AB−"],
  "AB+": ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"],
};

export const groupNotes: Partial<Record<BloodGroup, string>> = {
  "O−": "Universal donor, able to give to anyone, which is why O− is always in short supply.",
  "AB+": "Universal recipient, able to receive from anyone, but can only donate to other AB+.",
};
