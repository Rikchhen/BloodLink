"use client";

import { AlertTriangle, Building2, Clock, MapPin } from "lucide-react";
import type { BloodRequest } from "@/shared/api/types";
import { Avatar, Badge, Card } from "@/shared/components/ui/display";
import { cn } from "@/shared/lib/utils";
import { urgencyLabel, urgencyTone } from "@/shared/config/urgency";
import { formatDistance, formatRelativeTime } from "@/shared/lib/utils";

const statusTone = {
  pending: "warning",
  accepted: "brand",
  completed: "success",
  cancelled: "neutral",
  expired: "neutral",
} as const;

const statusLabel = {
  pending: "Pending",
  accepted: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  expired: "Expired",
} as const;

/** Compact summary that opens the full details dialog, as on mobile. */
export function RequestCard({
  request,
  onOpen,
}: {
  request: BloodRequest;
  onOpen: (request: BloodRequest) => void;
}) {
  const distance = formatDistance(request.distanceKm);

  return (
    <Card
      as="li"
      className={cn(
        "transition-shadow hover:shadow-clay",
        request.urgency === "critical" && "ring-2 ring-brand-300",
      )}
    >
      <button
        type="button"
        onClick={() => onOpen(request)}
        className="flex w-full cursor-pointer items-start gap-4 text-left"
      >
        <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-control bg-brand-50 font-extrabold text-brand-700">
          <span className="text-lg leading-none">{request.bloodGroup}</span>
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate font-bold text-ink">
              {request.forSelf ? request.requesterName : request.patientName}
            </span>
            {/* Urgency carries a colour AND its word — colour alone would be
                invisible to anyone who cannot distinguish it. */}
            <Badge tone={urgencyTone[request.urgency]}>
              {request.urgency === "critical" && (
                <AlertTriangle className="size-3.5" aria-hidden="true" />
              )}
              {urgencyLabel[request.urgency]}
            </Badge>
            <Badge tone={statusTone[request.status]}>{statusLabel[request.status]}</Badge>
          </span>

          <span className="mt-1 block text-sm text-ink-soft">{request.condition}</span>

          <span className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{request.hospital.name}</span>
            </span>
            {distance && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                {distance}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 shrink-0" aria-hidden="true" />
              {formatRelativeTime(request.createdAt)}
            </span>
          </span>
        </span>

        <Avatar
          name={request.requesterName}
          src={request.requesterImageUrl}
          size={40}
          className="hidden sm:inline-flex"
        />
      </button>
    </Card>
  );
}

export { statusLabel, statusTone };
