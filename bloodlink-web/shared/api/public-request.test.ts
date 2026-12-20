import { describe, expect, it } from "vitest";
import { toPublicRequest } from "./public-request";
import { mockRequests } from "./mock-data";
import type { BloodRequest } from "./types";

/**
 * Shared links are public and forwardable, so redaction is a privacy
 * guarantee rather than a presentation detail. These tests exist to fail
 * loudly if an identifying field is ever added to the public shape.
 */
describe("toPublicRequest", () => {
  const withEverything: BloodRequest = {
    ...mockRequests[0],
    requesterName: "Manish Adhikari",
    patientName: "Ramesh Adhikari",
    patientPhone: "+977 9800000011",
    patientRelationship: "Father",
    contactPhone: "+977 9800000099",
    contactEmail: "requester@example.com",
    acceptedByDonorName: "Sita Tamang",
    requesterImageUrl: "https://example.com/face.jpg",
  };

  it("keeps only what a stranger needs to decide whether to help", () => {
    expect(Object.keys(toPublicRequest(withEverything)).sort()).toEqual(
      [
        "bloodGroup",
        "condition",
        "createdAt",
        "hospitalAddress",
        "hospitalName",
        "id",
        "status",
      ].sort(),
    );
  });

  it("carries no personal identifiers at all", () => {
    const serialised = JSON.stringify(toPublicRequest(withEverything));

    for (const secret of [
      "Manish",
      "Ramesh",
      "Sita",
      "9800000011",
      "9800000099",
      "requester@example.com",
      "face.jpg",
      "Father",
    ]) {
      expect(serialised).not.toContain(secret);
    }
  });

  it("passes through the details the page actually shows", () => {
    const pub = toPublicRequest(withEverything);
    expect(pub.bloodGroup).toBe(withEverything.bloodGroup);
    expect(pub.hospitalName).toBe(withEverything.hospital.name);
    expect(pub.condition).toBe(withEverything.condition);
    expect(pub.status).toBe(withEverything.status);
  });

  it("redacts every seeded request without exception", () => {
    for (const request of mockRequests) {
      const serialised = JSON.stringify(toPublicRequest(request));
      expect(serialised).not.toContain(request.requesterName);
      if (request.patientName) expect(serialised).not.toContain(request.patientName);
      if (request.patientPhone) expect(serialised).not.toContain(request.patientPhone);
    }
  });
});
