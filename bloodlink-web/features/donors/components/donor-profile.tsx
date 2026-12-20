"use client";

import { useParams } from "next/navigation";
import { useCallback } from "react";
import { Droplet, HeartHandshake, Send } from "lucide-react";
import { api } from "@/shared/api/client";
import type { DonorProfile as DonorProfileData } from "@/shared/api/types";
import { ButtonLink } from "@/shared/components/ui/button";
import { Avatar, Badge, Card, ErrorState, LoadingBlock } from "@/shared/components/ui/display";
import { RatingSummary, ReviewList } from "@/features/reviews";
import { useAsyncData } from "@/shared/lib/use-async-data";

export function DonorProfile() {
  const params = useParams<{ id: string }>();
  const fetcher = useCallback(() => api.getDonorProfile(params.id), [params.id]);

  const { data, loading, error, reload } = useAsyncData<DonorProfileData>(
    fetcher,
    "Could not load this donor profile.",
  );

  if (loading) return <LoadingBlock label="Loading profile…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <Avatar name={data.fullName} src={data.profileImageUrl} size={80} />

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              {data.fullName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="rounded-control bg-brand-50 px-3 py-1 font-extrabold text-brand-700">
                {data.bloodGroup}
              </span>
              <Badge tone={data.isAvailable ? "success" : "neutral"}>
                {data.isAvailable ? "Available" : "Currently donating"}
              </Badge>
              <Badge tone="brand">
                <HeartHandshake className="size-3.5" aria-hidden="true" />
                {data.donationCount} donation{data.donationCount === 1 ? "" : "s"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Contact details are deliberately absent — they are released only
            once this donor accepts a request. */}
        <div className="mt-6">
          {data.isAvailable ? (
            <ButtonLink
              href={`/dashboard/requests/new?donor=${data.id}&name=${encodeURIComponent(data.fullName)}`}
              size="lg"
              className="w-full"
            >
              <Send className="size-4" aria-hidden="true" />
              Ask {data.fullName.split(" ")[0]} for blood
            </ButtonLink>
          ) : (
            <p className="rounded-card bg-cream p-4 text-center text-sm text-ink-soft">
              This donor has an ongoing donation and cannot take a new request yet.
            </p>
          )}
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="mb-5 font-bold text-ink">Ratings</h2>
        <RatingSummary
          average={data.averageRating}
          total={data.ratingCount}
          breakdown={data.breakdown}
        />
      </Card>

      <Card className="mt-4">
        <h2 className="mb-2 font-bold text-ink">
          Reviews
          <span className="ml-2 font-normal text-ink-soft">({data.reviews.length})</span>
        </h2>
        <p className="mb-5 text-sm text-ink-soft">
          <Droplet className="mr-1 inline size-3.5 text-brand-600" aria-hidden="true" />
          Only people who received a donation from {data.fullName.split(" ")[0]} can
          leave a review.
        </p>
        <ReviewList reviews={data.reviews} />
      </Card>
    </div>
  );
}
