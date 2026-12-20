"use client";

import { useCallback, useState } from "react";
import { Droplet } from "lucide-react";
import { api } from "@/shared/api/client";
import type { BloodRequest, Paginated } from "@/shared/api/types";
import { Button } from "@/shared/components/ui/button";
import { EmptyState, ErrorState, LoadingBlock } from "@/shared/components/ui/display";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { distanceInKm } from "@/shared/lib/geo";
import { useLocation } from "@/shared/lib/use-location";
import { LocationPrompt } from "./location-prompt";
import { RequestCard } from "./request-card";
import { RequestDetailsDialog } from "./request-details-dialog";

type Source = "all" | "matched";

/** Paginated list of pending requests, shared by the All and Matched tabs. */
export function RequestList({
  source,
  canAccept,
  emptyTitle,
  emptyDescription,
}: {
  source: Source;
  canAccept: boolean;
  emptyTitle: string;
  emptyDescription: string;
}) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<BloodRequest | null>(null);
  const { coords, status, request, clear } = useLocation();

  const fetcher = useCallback(
    () => (source === "matched" ? api.getMatchedRequests(page) : api.getRequests(page)),
    [source, page],
  );

  const { data, loading, error, reload } = useAsyncData<Paginated<BloodRequest>>(
    fetcher,
    "Could not load requests. Check your connection and try again.",
  );

  const prompt = (
    <LocationPrompt status={status} onRequest={request} onClear={clear} />
  );

  if (loading) return <LoadingBlock label="Loading requests…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data || data.items.length === 0) {
    return (
      <>
        {prompt}
        <EmptyState icon={Droplet} title={emptyTitle} description={emptyDescription} />
      </>
    );
  }

  // Real distance once the user shares a location; otherwise the field is
  // dropped rather than showing a number we cannot stand behind.
  const items = data.items
    .map((item) => {
      if (!coords || item.hospital.latitude === undefined || item.hospital.longitude === undefined) {
        return { ...item, distanceKm: undefined };
      }
      return {
        ...item,
        distanceKm: distanceInKm(coords, {
          latitude: item.hospital.latitude,
          longitude: item.hospital.longitude,
        }),
      };
    })
    .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));

  return (
    <>
      {prompt}

      <ul className="space-y-3">
        {items.map((request) => (
          <RequestCard key={request.id} request={request} onOpen={setSelected} />
        ))}
      </ul>

      {data.totalPages > 1 && (
        <nav
          aria-label="Request pages"
          className="mt-6 flex items-center justify-center gap-3"
        >
          <Button
            variant="secondary"
            disabled={data.page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <p aria-live="polite" className="text-sm font-medium text-ink-soft">
            Page {data.page} of {data.totalPages}
          </p>
          <Button
            variant="secondary"
            disabled={data.page >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </nav>
      )}

      <RequestDetailsDialog
        request={selected}
        open={selected !== null}
        canAccept={canAccept}
        onClose={() => setSelected(null)}
        onAccepted={reload}
      />
    </>
  );
}
