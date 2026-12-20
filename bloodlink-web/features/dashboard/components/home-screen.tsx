"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Droplet,
  HeartHandshake,
  Search,
} from "lucide-react";
import { api } from "@/shared/api/client";
import type { BloodRequest } from "@/shared/api/types";
import { Button, ButtonLink } from "@/shared/components/ui/button";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingBlock,
} from "@/shared/components/ui/display";
import { checkEligibility } from "@/shared/config/donation-rules";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { formatDate } from "@/shared/lib/utils";
import { RequestCard, RequestDetailsDialog } from "@/features/requests";
import { useSession } from "@/features/auth";

export function HomeScreen() {
  const { user } = useSession();
  const [selected, setSelected] = useState<BloodRequest | null>(null);

  const fetcher = useCallback(async () => {
    const [matched, current] = await Promise.all([
      api.getMatchedRequests(1),
      api.getCurrentDonation(),
    ]);
    return { preview: matched.items.slice(0, 4), ongoing: current };
  }, []);

  const { data, loading, error, reload } = useAsyncData(
    fetcher,
    "Could not load your dashboard. Check your connection and try again.",
  );

  if (!user) return null;

  const preview = data?.preview ?? [];
  const ongoing = data?.ongoing ?? null;

  // Two separate reasons a donor may not take a request: one already in
  // progress, or not enough time since the last donation.
  const eligibility = checkEligibility(user.lastDonationDate);
  const canAccept = ongoing === null && eligibility.eligible;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="text-sm font-semibold uppercase tracking-wider text-ink-soft">
            Your blood group
          </p>
          <p className="mt-2 text-4xl font-extrabold text-brand-600">{user.bloodGroup}</p>
        </Card>

        <Card>
          <p className="text-sm font-semibold uppercase tracking-wider text-ink-soft">
            Donor status
          </p>
          <div className="mt-3">
            {canAccept ? (
              <Badge tone="success">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Available to donate
              </Badge>
            ) : ongoing ? (
              <Badge tone="warning">Donation in progress</Badge>
            ) : (
              <Badge tone="warning">
                <CalendarClock className="size-3.5" aria-hidden="true" />
                Resting
              </Badge>
            )}
          </div>
          <p className="mt-2.5 text-sm text-ink-soft">
            {canAccept
              ? "You can accept a request."
              : ongoing
                ? "Finish your current donation before accepting another."
                : !eligibility.eligible
                  ? `You can donate again in ${eligibility.daysRemaining} days, on ${formatDate(eligibility.nextDate.toISOString())}.`
                  : ""}
          </p>
        </Card>
      </div>

      {ongoing && (
        <Card className="mt-4 bg-brand-50 ring-brand-100">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-bold text-brand-800">You have an ongoing donation</p>
              <p className="mt-1 text-sm text-brand-700">
                {ongoing.hospital.name} · {ongoing.bloodGroup}
              </p>
            </div>
            <ButtonLink href="/dashboard/donation">
              View donation
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Card>
      )}

      {/*
        Each card now goes where its label says. "Find donors" previously
        opened the request form, which read as a trap on the web.
      */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-card bg-brand-600 p-6 text-white shadow-clay">
          <Search className="size-7" aria-hidden="true" />
          <p className="mt-4 text-lg font-bold">I need blood</p>
          <p className="mt-1 text-sm text-brand-100">
            Search verified donors, or post a request that reaches all of them.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/dashboard/find-donors"
              className="inline-flex min-h-11 items-center rounded-control bg-white px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
            >
              Find donors
            </Link>
            <Link
              href="/dashboard/requests/new"
              className="inline-flex min-h-11 items-center rounded-control px-4 text-sm font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-brand-700"
            >
              Post a request
            </Link>
          </div>
        </div>

        <Link
          href="/dashboard/requests"
          className="group rounded-card bg-white p-6 shadow-clay-sm ring-1 ring-line transition-shadow hover:shadow-clay"
        >
          <HeartHandshake className="size-7 text-brand-600" aria-hidden="true" />
          <p className="mt-4 text-lg font-bold text-ink">I want to donate</p>
          <p className="mt-1 text-sm text-ink-soft">
            Browse people who need your blood group right now and accept a request.
          </p>
          <span className="mt-5 inline-flex min-h-11 items-center rounded-control bg-brand-50 px-4 text-sm font-semibold text-brand-700">
            Donate blood
          </span>
        </Link>
      </div>

      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold tracking-tight text-ink">
            Requests for you
          </h2>
          <Link
            href="/dashboard/requests"
            className="rounded-control text-sm font-semibold text-brand-700 hover:underline"
          >
            See all
          </Link>
        </div>

        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : preview.length === 0 ? (
          <EmptyState
            icon={Droplet}
            title="No matching requests right now"
            description="When someone nearby needs your blood group, their request appears here."
            action={
              <Button variant="secondary" onClick={reload}>
                Refresh
              </Button>
            }
          />
        ) : (
          <ul className="space-y-3">
            {preview.map((request) => (
              <RequestCard key={request.id} request={request} onOpen={setSelected} />
            ))}
          </ul>
        )}
      </section>

      <RequestDetailsDialog
        request={selected}
        open={selected !== null}
        canAccept={canAccept}
        onClose={() => setSelected(null)}
        onAccepted={reload}
      />
    </div>
  );
}
