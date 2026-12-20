import { describe, expect, it } from "vitest";
import {
  DONATION_INTERVAL_DAYS,
  REQUEST_EXPIRY_DAYS,
  checkEligibility,
  isExpired,
} from "./donation-rules";

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

describe("checkEligibility", () => {
  it("treats a first-time donor as eligible", () => {
    expect(checkEligibility(undefined)).toEqual({ eligible: true });
  });

  it("blocks a donor who gave blood too recently", () => {
    const result = checkEligibility(daysAgo(30));
    expect(result.eligible).toBe(false);
    if (!result.eligible) {
      expect(result.daysRemaining).toBe(DONATION_INTERVAL_DAYS - 30);
    }
  });

  it("allows a donor once the full interval has passed", () => {
    expect(checkEligibility(daysAgo(DONATION_INTERVAL_DAYS + 1)).eligible).toBe(true);
  });

  it("is eligible exactly on the boundary day", () => {
    expect(checkEligibility(daysAgo(DONATION_INTERVAL_DAYS)).eligible).toBe(true);
  });

  it("does not block someone because of an unparseable date", () => {
    // A bad value must never stop a willing donor from helping.
    expect(checkEligibility("not-a-date")).toEqual({ eligible: true });
  });

  it("reports the date they become eligible again", () => {
    const result = checkEligibility(daysAgo(10));
    expect(result.eligible).toBe(false);
    if (!result.eligible) {
      expect(result.nextDate.getTime()).toBeGreaterThan(Date.now());
    }
  });
});

describe("isExpired", () => {
  it("keeps a request posted today", () => {
    expect(isExpired(daysAgo(0))).toBe(false);
  });

  it("keeps a request inside the window", () => {
    expect(isExpired(daysAgo(REQUEST_EXPIRY_DAYS - 1))).toBe(false);
  });

  it("expires one past the window", () => {
    expect(isExpired(daysAgo(REQUEST_EXPIRY_DAYS + 1))).toBe(true);
  });

  it("never expires a request because of an unreadable date", () => {
    expect(isExpired("nonsense")).toBe(false);
  });
});
