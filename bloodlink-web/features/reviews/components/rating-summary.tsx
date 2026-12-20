import { Star } from "lucide-react";
import type { RatingBreakdown } from "@/shared/api/types";

/**
 * Average score beside a distribution of stars, the shape people already
 * read fluently from app stores — it shows whether a 4.6 came from steady
 * fours or a mix of fives and ones.
 */
export function RatingSummary({
  average,
  total,
  breakdown,
}: {
  average: number;
  total: number;
  breakdown: RatingBreakdown;
}) {
  if (total === 0) {
    return (
      <p className="text-ink-soft">
        No reviews yet. The first person they donate to can leave one.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <div className="shrink-0 text-center sm:w-32">
        <p className="text-5xl font-extrabold tracking-tight text-ink">
          {average.toFixed(1)}
        </p>
        <div className="mt-1 flex justify-center gap-0.5" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={
                star <= Math.round(average)
                  ? "size-4 fill-amber-400 text-amber-400"
                  : "size-4 text-ink-soft/30"
              }
            />
          ))}
        </div>
        <p className="mt-1.5 text-sm text-ink-soft">
          {total} review{total === 1 ? "" : "s"}
        </p>
      </div>

      <ul className="flex-1 space-y-1.5">
        {([5, 4, 3, 2, 1] as const).map((star) => {
          const count = breakdown[star];
          const pct = total === 0 ? 0 : Math.round((count / total) * 100);
          return (
            <li key={star} className="flex items-center gap-3 text-sm">
              <span className="w-3 text-right font-medium text-ink-soft">{star}</span>
              <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-cream">
                <span
                  className="block h-full rounded-full bg-amber-400"
                  style={{ width: `${pct}%` }}
                />
              </span>
              <span className="w-8 text-right tabular-nums text-ink-soft">{count}</span>
              <span className="sr-only">
                {count} {star}-star review{count === 1 ? "" : "s"}, {pct} percent
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
