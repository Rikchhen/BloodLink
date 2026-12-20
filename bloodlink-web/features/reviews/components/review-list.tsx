import { Star } from "lucide-react";
import type { Review } from "@/shared/api/types";
import { Avatar } from "@/shared/components/ui/display";
import { formatRelativeTime } from "@/shared/lib/utils";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <p className="rounded-card border border-dashed border-line bg-cream/60 px-5 py-10 text-center text-ink-soft">
        No written reviews yet.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {reviews.map((review) => (
        <li key={review.id} className="py-5 first:pt-0 last:pb-0">
          <div className="flex items-start gap-3">
            <Avatar name={review.reviewerName} src={review.reviewerImageUrl} size={40} />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="font-bold text-ink">{review.reviewerName}</p>
                <p className="text-sm text-ink-soft">
                  {formatRelativeTime(review.createdAt)}
                </p>
              </div>

              <div className="mt-1 flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={
                      star <= review.stars
                        ? "size-4 fill-amber-400 text-amber-400"
                        : "size-4 text-ink-soft/30"
                    }
                    aria-hidden="true"
                  />
                ))}
                <span className="sr-only">{review.stars} out of 5 stars</span>
              </div>

              {review.comment && (
                <p className="mt-2.5 leading-relaxed text-ink-soft">{review.comment}</p>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
