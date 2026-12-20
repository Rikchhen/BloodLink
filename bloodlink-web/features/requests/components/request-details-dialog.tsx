"use client";

import { useState } from "react";
import type { BloodRequest } from "@/shared/api/types";
import { ApiError } from "@/shared/api/types";
import { api } from "@/shared/api/client";
import { Button } from "@/shared/components/ui/button";
import { Avatar, Badge, ErrorState, Spinner } from "@/shared/components/ui/display";
import { Modal } from "@/shared/components/ui/modal";
import { urgencyLabel } from "@/shared/config/urgency";
import { formatDistance, formatRelativeTime } from "@/shared/lib/utils";
import { statusLabel, statusTone } from "./request-card";

function Row({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 border-b border-line py-2.5 last:border-0">
      <dt className="shrink-0 text-ink-soft">{label}</dt>
      <dd className="text-right font-medium text-ink">{value}</dd>
    </div>
  );
}

/**
 * Full request details with an accept action when eligible — the mobile
 * request-details dialog. Acceptance asks for confirmation first.
 */
export function RequestDetailsDialog({
  request,
  open,
  onClose,
  onAccepted,
  canAccept,
}: {
  request: BloodRequest | null;
  open: boolean;
  onClose: () => void;
  onAccepted?: (updated: BloodRequest) => void;
  canAccept?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!request) return null;

  const eligible = canAccept && request.status === "pending";

  async function accept() {
    if (!request) return;
    setBusy(true);
    setError("");
    try {
      const updated = await api.acceptRequest(request.id);
      onAccepted?.(updated);
      setConfirming(false);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not accept this request.");
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request details"
      footer={
        eligible ? (
          confirming ? (
            <>
              <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>
                Cancel
              </Button>
              <Button onClick={accept} disabled={busy}>
                {busy ? <Spinner className="text-white" /> : "Yes, I'll donate"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button onClick={() => setConfirming(true)}>Accept request</Button>
            </>
          )
        ) : (
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        )
      }
    >
      {error && (
        <div className="mb-4">
          <ErrorState message={error} />
        </div>
      )}

      {confirming && (
        <p className="mb-4 rounded-card bg-brand-50 p-4 text-sm font-medium text-brand-800 ring-1 ring-brand-100">
          Accepting locks this request to you, and you cannot take another until it is
          finished. Only accept if you can genuinely donate.
        </p>
      )}

      <div className="mb-5 flex items-center gap-3">
        <Avatar name={request.requesterName} src={request.requesterImageUrl} size={48} />
        <div className="min-w-0">
          <p className="truncate font-bold text-ink">{request.requesterName}</p>
          <p className="text-sm text-ink-soft">
            Requested {formatRelativeTime(request.createdAt)}
          </p>
        </div>
        <Badge tone={statusTone[request.status]} className="ml-auto">
          {statusLabel[request.status]}
        </Badge>
      </div>

      <dl className="text-sm">
        <Row label="Urgency" value={urgencyLabel[request.urgency]} />
        <Row label="Blood group" value={request.bloodGroup} />
        <Row label="Requested for" value={request.forSelf ? "Themselves" : "Another patient"} />
        <Row label="Condition" value={request.condition} />
        <Row label="Hospital" value={request.hospital.name} />
        <Row label="Address" value={request.hospital.address} />
        <Row label="Distance" value={formatDistance(request.distanceKm)} />
        <Row label="Patient name" value={request.patientName} />
        <Row label="Relationship" value={request.patientRelationship} />
        {/* Contact details only come back once you are the matched donor. */}
        <Row label="Contact phone" value={request.contactPhone} />
        <Row label="Contact email" value={request.contactEmail} />
        <Row label="Accepted by" value={request.acceptedByDonorName} />
      </dl>
    </Modal>
  );
}
