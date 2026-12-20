"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { HeartHandshake, Phone } from "lucide-react";
import { api } from "@/shared/api/client";
import { ApiError, type BloodRequest } from "@/shared/api/types";
import { Button, ButtonLink } from "@/shared/components/ui/button";
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingBlock,
  Spinner,
} from "@/shared/components/ui/display";
import { Modal } from "@/shared/components/ui/modal";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { formatDistance, formatRelativeTime } from "@/shared/lib/utils";

export function CurrentDonationScreen() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const fetcher = useCallback(() => api.getCurrentDonation(), []);

  const { data: donation, loading, error, reload } = useAsyncData<BloodRequest | null>(
    fetcher,
    "Could not load your donation. Check your connection and try again.",
  );

  async function finish() {
    if (!donation) return;
    setBusy(true);
    try {
      await api.finishRequest(donation.id);
      setConfirming(false);
      router.push("/dashboard/history");
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Could not finish the donation.",
      );
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingBlock label="Loading your donation…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (!donation) {
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-ink">
          Current donation
        </h1>
        <EmptyState
          icon={HeartHandshake}
          title="No current donation"
          description="When you accept a blood request, the details appear here so you know where to go."
          action={<ButtonLink href="/dashboard/requests">Browse requests</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-ink">
        Current donation
      </h1>

      {actionError && (
        <div className="mb-4">
          <ErrorState message={actionError} />
        </div>
      )}

      <Card>
        <div className="flex items-center gap-4">
          <Avatar name={donation.requesterName} src={donation.requesterImageUrl} size={56} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold text-ink">{donation.requesterName}</p>
            <p className="text-sm text-ink-soft">
              Accepted · requested {formatRelativeTime(donation.createdAt)}
            </p>
          </div>
          <span className="rounded-control bg-brand-50 px-3 py-1.5 text-lg font-extrabold text-brand-700">
            {donation.bloodGroup}
          </span>
        </div>

        <dl className="mt-5 text-sm">
          {[
            ["Requested for", donation.forSelf ? "Themselves" : "Another patient"],
            ["Condition", donation.condition],
            ["Hospital", donation.hospital.name],
            ["Address", donation.hospital.address],
            ["Distance", formatDistance(donation.distanceKm)],
            ["Patient", donation.patientName],
            ["Relationship", donation.patientRelationship],
            ["Contact email", donation.contactEmail],
          ].map(([label, value]) =>
            value ? (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-line py-2.5"
              >
                <dt className="text-ink-soft">{label}</dt>
                <dd className="text-right font-medium text-ink">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>

        {donation.contactPhone && (
          <a
            href={`tel:${donation.contactPhone.replace(/\s/g, "")}`}
            className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-control bg-brand-50 font-semibold text-brand-700 transition-colors hover:bg-brand-100"
          >
            <Phone className="size-4" aria-hidden="true" />
            Call {donation.contactPhone}
          </a>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={() => setConfirming(true)}>
            Finish donation
          </Button>
          <ButtonLink href="/dashboard/history" size="lg" variant="secondary">
            View history
          </ButtonLink>
        </div>
      </Card>

      <p className="mt-4 text-center text-sm text-ink-soft">
        <Badge tone="warning">One at a time</Badge> You cannot accept another request until
        this one is finished.
      </p>

      <Modal
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Finish this donation?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>
              Not yet
            </Button>
            <Button onClick={finish} disabled={busy}>
              {busy ? <Spinner className="text-white" /> : "Yes, it's done"}
            </Button>
          </>
        }
      >
        <p className="text-ink-soft">
          Only finish once you have actually donated. This completes the request and frees
          you to accept another.
        </p>
      </Modal>
    </div>
  );
}
