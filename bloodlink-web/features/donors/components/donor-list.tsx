"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Search, Send, Users } from "lucide-react";
import { api } from "@/shared/api/client";
import type { Donor } from "@/shared/api/types";
import { ButtonLink } from "@/shared/components/ui/button";
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingBlock,
  StarRating,
} from "@/shared/components/ui/display";

/**
 * Verified donors sharing the user's blood group, ranked by rating then
 * rating count. Phone and email are never shown — the backend redacts them.
 */
export function DonorList() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (term: string) => {
    setLoading(true);
    setError("");
    try {
      setDonors(await api.getDonors(term));
    } catch {
      setError("Could not load donors. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const id = setTimeout(() => load(search), 300);
    return () => clearTimeout(id);
  }, [search, load]);

  return (
    <div>
      <div className="relative mb-5">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-soft"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search donors by name"
          aria-label="Search donors by name"
          className="min-h-11 w-full rounded-control border border-line bg-white py-2.5 pl-11 pr-4 text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-brand-400"
        />
      </div>

      {loading ? (
        <LoadingBlock label="Finding donors…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(search)} />
      ) : donors.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No donors found"
          description={
            search
              ? `No donors match "${search}". Try a different name.`
              : "No verified donors with your blood group are available right now."
          }
        />
      ) : (
        <ul className="space-y-3">
          {donors.map((donor) => (
            <Card as="li" key={donor.id}>
              <div className="flex items-center gap-4">
                <Avatar name={donor.fullName} src={donor.profileImageUrl} size={48} />

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/dashboard/donors/${donor.id}`}
                    className="truncate rounded-control font-bold text-ink hover:text-brand-700 hover:underline"
                  >
                    {donor.fullName}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <StarRating value={donor.averageRating} count={donor.ratingCount} />
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="rounded-control bg-brand-50 px-2.5 py-1 font-extrabold text-brand-700">
                    {donor.bloodGroup}
                  </span>
                  <Badge tone={donor.isAvailable ? "success" : "neutral"}>
                    {donor.isAvailable ? "Available" : "Busy"}
                  </Badge>
                </div>
              </div>

              {/*
                Without this the directory is a dead end, because you could read a
                donor's name and rating with no way to act on it. The request
                still goes to every matching donor, so nobody waits on one
                person, and contact details stay hidden until someone accepts.
              */}
              <div className="mt-4 border-t border-line pt-4">
                {donor.isAvailable ? (
                  <ButtonLink
                    href={`/dashboard/requests/new?donor=${donor.id}&name=${encodeURIComponent(donor.fullName)}`}
                    variant="secondary"
                    className="w-full"
                  >
                    <Send className="size-4" aria-hidden="true" />
                    Ask {donor.fullName.split(" ")[0]} for blood
                  </ButtonLink>
                ) : (
                  <p className="text-center text-sm text-ink-soft">
                    Currently donating, so not available for a new request.
                  </p>
                )}
              </div>
            </Card>
          ))}
        </ul>
      )}
    </div>
  );
}
