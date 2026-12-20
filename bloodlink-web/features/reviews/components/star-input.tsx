"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const labels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/**
 * Interactive star picker. Each star is a real radio input so the whole
 * control is keyboard-operable and announces its value — a row of div
 * click handlers would not be.
 */
export function StarInput({
  value,
  onChange,
  name = "rating",
}: {
  value: number;
  onChange: (value: number) => void;
  name?: string;
}) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value;

  return (
    <div>
      <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <label
            key={star}
            onMouseEnter={() => setHovered(star)}
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-control transition-colors hover:bg-brand-50"
          >
            <input
              type="radio"
              name={name}
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
              className="sr-only"
            />
            <Star
              className={cn(
                "size-7 transition-colors",
                star <= shown
                  ? "fill-amber-400 text-amber-400"
                  : "text-ink-soft/30",
              )}
              aria-hidden="true"
            />
            <span className="sr-only">
              {star} star{star === 1 ? "" : "s"} — {labels[star]}
            </span>
          </label>
        ))}
      </div>

      <p aria-live="polite" className="mt-1 min-h-5 text-sm font-medium text-ink-soft">
        {shown ? labels[shown] : "Tap a star to rate"}
      </p>
    </div>
  );
}
