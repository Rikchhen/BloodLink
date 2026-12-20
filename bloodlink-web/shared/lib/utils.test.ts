import { describe, expect, it } from "vitest";
import { cn, formatDate, formatDistance, formatRelativeTime } from "./utils";

describe("cn", () => {
  it("drops falsy values so conditional classes stay readable", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });
});

describe("formatRelativeTime", () => {
  const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

  it("reads naturally across the ranges a request lives through", () => {
    expect(formatRelativeTime(ago(10_000))).toBe("just now");
    expect(formatRelativeTime(ago(5 * 60_000))).toBe("5 min ago");
    expect(formatRelativeTime(ago(2 * 3_600_000))).toBe("2 hours ago");
    expect(formatRelativeTime(ago(3 * 86_400_000))).toBe("3 days ago");
  });

  it("singularises one hour and one day", () => {
    expect(formatRelativeTime(ago(3_600_000))).toBe("1 hour ago");
    expect(formatRelativeTime(ago(86_400_000))).toBe("1 day ago");
  });
});

describe("formatDistance", () => {
  it("switches to metres below a kilometre, where precision matters", () => {
    expect(formatDistance(0.4)).toBe("400 m away");
    expect(formatDistance(2.46)).toBe("2.5 km away");
  });

  it("returns null when no location is known, so the UI can omit the row", () => {
    expect(formatDistance(undefined)).toBeNull();
  });
});

describe("formatDate", () => {
  it("never renders Invalid Date to a user", () => {
    expect(formatDate("not-a-date")).toBe("—");
  });
});
