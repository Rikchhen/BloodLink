import { describe, expect, it } from "vitest";
import { distanceInKm } from "./geo";

const birHospital = { latitude: 27.7045, longitude: 85.3145 };
const patanHospital = { latitude: 27.6682, longitude: 85.3206 };
const koshiHospital = { latitude: 26.4633, longitude: 87.2718 };

describe("distanceInKm", () => {
  it("is zero for the same point", () => {
    expect(distanceInKm(birHospital, birHospital)).toBeCloseTo(0, 5);
  });

  it("matches the real distance across Kathmandu valley", () => {
    // Bir to Patan is roughly 4 km as the crow flies.
    expect(distanceInKm(birHospital, patanHospital)).toBeGreaterThan(3);
    expect(distanceInKm(birHospital, patanHospital)).toBeLessThan(5);
  });

  it("handles long distances across the country", () => {
    // Kathmandu to Biratnagar is roughly 250 km in a straight line.
    const d = distanceInKm(birHospital, koshiHospital);
    expect(d).toBeGreaterThan(200);
    expect(d).toBeLessThan(300);
  });

  it("is symmetrical", () => {
    expect(distanceInKm(birHospital, koshiHospital)).toBeCloseTo(
      distanceInKm(koshiHospital, birHospital),
      6,
    );
  });
});
