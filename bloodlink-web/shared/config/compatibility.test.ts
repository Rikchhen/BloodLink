import { describe, expect, it } from "vitest";
import { bloodGroups } from "./blood-groups";
import { canDonateTo, canReceiveFrom } from "./compatibility";

/**
 * This table is published as a reference, so a typo in it is worse than a
 * bug — it misinforms people about blood. These tests check it against the
 * known facts and against itself.
 */
describe("blood compatibility", () => {
  it("covers every blood group in both directions", () => {
    for (const group of bloodGroups) {
      expect(canDonateTo[group]).toBeDefined();
      expect(canReceiveFrom[group]).toBeDefined();
    }
  });

  it("makes O− the universal donor", () => {
    expect(canDonateTo["O−"]).toHaveLength(bloodGroups.length);
    expect(canReceiveFrom["O−"]).toEqual(["O−"]);
  });

  it("makes AB+ the universal recipient", () => {
    expect(canReceiveFrom["AB+"]).toHaveLength(bloodGroups.length);
    expect(canDonateTo["AB+"]).toEqual(["AB+"]);
  });

  it("lets every group donate to itself", () => {
    for (const group of bloodGroups) {
      expect(canDonateTo[group]).toContain(group);
      expect(canReceiveFrom[group]).toContain(group);
    }
  });

  it("stays consistent between the two directions", () => {
    // If A can give to B, then B must be listed as able to receive from A.
    for (const donor of bloodGroups) {
      for (const recipient of canDonateTo[donor]) {
        expect(canReceiveFrom[recipient]).toContain(donor);
      }
    }
    for (const recipient of bloodGroups) {
      for (const donor of canReceiveFrom[recipient]) {
        expect(canDonateTo[donor]).toContain(recipient);
      }
    }
  });

  it("never lets a negative recipient receive positive blood", () => {
    // Rh-negative patients cannot safely receive Rh-positive red cells.
    for (const recipient of bloodGroups.filter((g) => g.endsWith("−"))) {
      for (const donor of canReceiveFrom[recipient]) {
        expect(donor.endsWith("+")).toBe(false);
      }
    }
  });

  it("never gives A antigens to a B recipient, or the reverse", () => {
    expect(canReceiveFrom["B+"]).not.toContain("A+");
    expect(canReceiveFrom["B−"]).not.toContain("A−");
    expect(canReceiveFrom["A+"]).not.toContain("B+");
    expect(canReceiveFrom["A−"]).not.toContain("B−");
  });
});
