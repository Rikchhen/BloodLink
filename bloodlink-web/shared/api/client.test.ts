import { beforeEach, describe, expect, it } from "vitest";
import { api } from "./client";
import { mockCurrentUser } from "./mock-data";

/**
 * The donation lifecycle is the part of this app that can actually hurt
 * someone if it misbehaves: a patient who believes a donor is coming stops
 * looking for another one. These cover the rules that protect that.
 */
describe("donation lifecycle (mock mode)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Most of these exercise the accept/finish flow, so put the donor well
    // past their waiting period. Eligibility has its own tests below.
    window.localStorage.setItem(
      "bloodlink.mock.lastDonation",
      new Date(Date.now() - 365 * 86_400_000).toISOString(),
    );
  });

  it("starts with no ongoing donation", async () => {
    await expect(api.getCurrentDonation()).resolves.toBeNull();
  });

  it("accepting a request locks it to the donor", async () => {
    const { items } = await api.getMatchedRequests(1);
    const target = items[0];

    const accepted = await api.acceptRequest(target.id);

    expect(accepted.status).toBe("accepted");
    expect(accepted.acceptedByDonorId).toBe(mockCurrentUser.id);
    await expect(api.getCurrentDonation()).resolves.toMatchObject({ id: target.id });
  });

  it("refuses a second request while one is in progress", async () => {
    const { items } = await api.getMatchedRequests(1);
    await api.acceptRequest(items[0].id);

    // The whole point of the lock: a donor cannot promise two patients at once.
    await expect(api.acceptRequest(items[1].id)).rejects.toThrow(/ongoing donation/i);
  });

  it("refuses a request that is no longer pending", async () => {
    const { items } = await api.getMatchedRequests(1);
    await api.acceptRequest(items[0].id);
    await api.finishRequest(items[0].id);

    // Finishing starts the waiting period, so clear it to isolate the
    // "already taken" rule from the interval rule.
    window.localStorage.setItem(
      "bloodlink.mock.lastDonation",
      new Date(Date.now() - 365 * 86_400_000).toISOString(),
    );

    await expect(api.acceptRequest(items[0].id)).rejects.toThrow(/already taken/i);
  });

  it("finishing clears the active lock but starts the waiting period", async () => {
    const { items } = await api.getMatchedRequests(1);
    await api.acceptRequest(items[0].id);
    await api.finishRequest(items[0].id);

    // The active-donation lock is gone...
    await expect(api.getCurrentDonation()).resolves.toBeNull();

    // ...but donating again immediately would be unsafe, so it is refused.
    await expect(api.acceptRequest(items[1].id)).rejects.toThrow(
      /cannot donate again/i,
    );
  });

  it("records a finished donation in history", async () => {
    const { items } = await api.getMatchedRequests(1);
    await api.acceptRequest(items[0].id);
    await api.finishRequest(items[0].id);

    const history = await api.getHistory();
    expect(history.find((r) => r.id === items[0].id)).toMatchObject({
      status: "completed",
      acceptedByDonorId: mockCurrentUser.id,
    });
  });
});

describe("donation interval", () => {
  beforeEach(() => window.localStorage.clear());

  it("refuses a donor who gave blood too recently", async () => {
    window.localStorage.setItem(
      "bloodlink.mock.lastDonation",
      new Date(Date.now() - 10 * 86_400_000).toISOString(),
    );
    const { items } = await api.getMatchedRequests(1);

    await expect(api.acceptRequest(items[0].id)).rejects.toThrow(
      /cannot donate again/i,
    );
  });

  it("allows a donor once the interval has passed", async () => {
    window.localStorage.setItem(
      "bloodlink.mock.lastDonation",
      new Date(Date.now() - 365 * 86_400_000).toISOString(),
    );
    const { items } = await api.getMatchedRequests(1);

    await expect(api.acceptRequest(items[0].id)).resolves.toMatchObject({
      status: "accepted",
    });
  });
});

describe("matching", () => {
  beforeEach(() => window.localStorage.clear());

  it("hides requests that have gone stale", async () => {
    // r8 is seeded older than the expiry window.
    const { items } = await api.getRequests(1);
    expect(items.find((r) => r.id === "r8")).toBeUndefined();
  });

  it("puts the most urgent requests first", async () => {
    const rank = { critical: 0, urgent: 1, routine: 2 } as const;
    const { items } = await api.getRequests(1);
    const ranks = items.map((r) => rank[r.urgency]);
    expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
  });

  it("only offers requests the user can actually donate to", async () => {
    const { items } = await api.getMatchedRequests(1);
    expect(items.length).toBeGreaterThan(0);
    for (const request of items) {
      expect(request.bloodGroup).toBe(mockCurrentUser.bloodGroup);
      expect(request.status).toBe("pending");
    }
  });

  it("orders matches by distance, nearest first", async () => {
    const { items } = await api.getMatchedRequests(1);
    const distances = items.map((r) => r.distanceKm ?? Infinity);
    expect([...distances].sort((a, b) => a - b)).toEqual(distances);
  });
});

describe("donor directory", () => {
  it("never exposes contact details", async () => {
    const donors = await api.getDonors();
    const serialised = JSON.stringify(donors);
    expect(serialised).not.toMatch(/\+977/);
    expect(serialised).not.toMatch(/@/);
  });

  it("ranks by rating, then by number of ratings", async () => {
    const donors = await api.getDonors();
    for (let i = 1; i < donors.length; i++) {
      const prev = donors[i - 1];
      const curr = donors[i];
      expect(
        prev.averageRating > curr.averageRating ||
          (prev.averageRating === curr.averageRating &&
            prev.ratingCount >= curr.ratingCount),
      ).toBe(true);
    }
  });

  it("filters by name", async () => {
    const donors = await api.getDonors("sita");
    expect(donors.length).toBe(1);
    expect(donors[0].fullName).toContain("Sita");
  });
});
