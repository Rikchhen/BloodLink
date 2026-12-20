"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";
import { Tabs } from "@/shared/components/ui/tabs";
import { RequestList } from "@/features/requests";
import { useSession } from "@/features/auth";
import { checkEligibility } from "@/shared/config/donation-rules";

type Tab = "matched" | "all";

/**
 * The donate-blood screen: people who need blood, waiting for a donor.
 *
 * The donor directory used to live here as a third tab, but it serves the
 * opposite intent — someone looking FOR a donor. It now has its own page at
 * /dashboard/find-donors so each role has a destination named for it.
 */
export function RequestsScreen() {
  const { user } = useSession();
  const [tab, setTab] = useState<Tab>("matched");
  const [hasOngoing, setHasOngoing] = useState(false);

  // One ongoing donation at a time, so accepting is gated on having none.
  useEffect(() => {
    let cancelled = false;
    api
      .getCurrentDonation()
      .then((current) => !cancelled && setHasOngoing(current !== null))
      .catch(() => !cancelled && setHasOngoing(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const eligibility = checkEligibility(user?.lastDonationDate);
  const canAccept = !hasOngoing && eligibility.eligible;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">Donate blood</h1>
      <p className="mb-6 text-ink-soft">
        People who need blood right now. Accept a request to become their donor.
      </p>

      <Tabs
        label="Request views"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "matched", label: "Matches your group" },
          { value: "all", label: "All requests" },
        ]}
      />

      {!canAccept && (
        <p className="mt-5 rounded-card bg-amber-50 p-4 text-sm font-medium text-amber-900 ring-1 ring-amber-100">
          {hasOngoing
            ? "You already have an ongoing donation, so you cannot accept another request until it is finished."
            : `You donated recently. For your own safety you can give again in ${
                eligibility.eligible ? 0 : eligibility.daysRemaining
              } days. Until then you can still browse and share requests.`}
        </p>
      )}

      <div className="mt-6">
        {tab === "matched" ? (
          <RequestList
            source="matched"
            canAccept={canAccept}
            emptyTitle="No matching requests"
            emptyDescription="Nobody near you needs your blood group right now. We'll show them here when they do."
          />
        ) : (
          <RequestList
            source="all"
            canAccept={canAccept}
            emptyTitle="No pending requests"
            emptyDescription="There are no open blood requests at the moment."
          />
        )}
      </div>
    </div>
  );
}
