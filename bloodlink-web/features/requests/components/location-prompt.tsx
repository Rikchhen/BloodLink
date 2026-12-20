"use client";

import { MapPin, MapPinOff } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

/**
 * Asks for location only when the user chooses to, and explains what it buys
 * them first. Browsers treat a refused prompt as sticky, so firing one on
 * page load would permanently cost the feature.
 */
export function LocationPrompt({
  status,
  onRequest,
  onClear,
}: {
  status: "idle" | "prompting" | "granted" | "denied" | "unavailable";
  onRequest: () => void;
  onClear: () => void;
}) {
  if (status === "unavailable") return null;

  if (status === "granted") {
    return (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-card bg-emerald-50 p-4 ring-1 ring-emerald-100">
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-900">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          Sorted by distance from you.
        </p>
        <button
          type="button"
          onClick={onClear}
          className="min-h-11 cursor-pointer rounded-control px-2 text-sm font-semibold text-emerald-900 underline"
        >
          Stop using my location
        </button>
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="mb-5 rounded-card bg-cream p-4 ring-1 ring-line">
        <p className="flex items-start gap-2 text-sm text-ink-soft">
          <MapPinOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Location is blocked for this site, so requests cannot be sorted by distance.
          You can re-enable it in your browser&apos;s site settings.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-card bg-brand-50 p-4 ring-1 ring-brand-100">
      <p className="text-sm text-brand-800">
        <strong>Show the nearest requests first?</strong> Your location stays in this
        browser and is never sent to us.
      </p>
      <Button onClick={onRequest} disabled={status === "prompting"}>
        <MapPin className="size-4" aria-hidden="true" />
        {status === "prompting" ? "Waiting…" : "Use my location"}
      </Button>
    </div>
  );
}
