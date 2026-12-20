"use client";

import { useParams } from "next/navigation";
import { useCallback } from "react";
import { api } from "@/shared/api/client";
import type { BloodRequest } from "@/shared/api/types";
import { ErrorState, LoadingBlock } from "@/shared/components/ui/display";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { RequestForm } from "./request-form";

/** Loads the request first — the backend only allows editing pending ones you own. */
export function EditRequestScreen() {
  const params = useParams<{ id: string }>();

  const fetcher = useCallback(() => api.getRequest(params.id), [params.id]);

  const { data: request, loading, error, reload } = useAsyncData<BloodRequest>(
    fetcher,
    "Could not load that request. It may have been deleted.",
  );

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">Edit request</h1>
      <p className="mb-7 text-ink-soft">Update the details donors will see.</p>

      {loading ? (
        <LoadingBlock label="Loading request…" />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : request ? (
        <RequestForm existing={request} />
      ) : null}
    </div>
  );
}
