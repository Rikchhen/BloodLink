"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { Building2, Clock, Droplet, MapPin } from "lucide-react";
import { api } from "@/shared/api/client";
import type { PublicRequest } from "@/shared/api/public-request";
import { ButtonLink } from "@/shared/components/ui/button";
import { Badge, Card, EmptyState, ErrorState, LoadingBlock } from "@/shared/components/ui/display";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { formatRelativeTime } from "@/shared/lib/utils";

/**
 * The page a shared link opens. Deliberately readable by anyone, signed in or
 * not — the whole point is that it can be forwarded in a group chat.
 *
 * It shows no names and no contact details. Someone who wants to help signs up
 * and the normal matching flow takes over.
 */
export function PublicRequestView({ id }: { id: string }) {
  const fetcher = useCallback(() => api.getPublicRequest(id), [id]);
  const { data, loading, error, reload } = useAsyncData<PublicRequest>(
    fetcher,
    "We couldn't load this request. The link may be broken.",
  );

  return (
    <main id="main" className="flex min-h-dvh flex-col bg-gradient-to-b from-brand-50/60 to-white">
      <header className="px-5 py-5 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-2.5 rounded-control">
          <Image
            src="/bloodlink-logo.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
          <span className="text-lg font-extrabold tracking-tight text-brand-700">
            Blood Link
          </span>
        </Link>
      </header>

      <div className="mx-auto w-full max-w-xl flex-1 px-5 pb-16 lg:px-8">
        {loading ? (
          <LoadingBlock label="Loading request…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data ? (
          <EmptyState
            icon={Droplet}
            title="Request not found"
            description="This request may have been fulfilled or withdrawn."
            action={<ButtonLink href="/">Go to Blood Link</ButtonLink>}
          />
        ) : data.status !== "pending" ? (
          <Card className="text-center">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-blob bg-emerald-50 text-emerald-700">
              <Droplet className="size-7" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-ink">
              This request has been answered
            </h1>
            <p className="mt-3 text-ink-soft">
              Someone has already stepped in. There are others who still need help.
            </p>
            <div className="mt-7">
              <ButtonLink href="/dashboard/requests" size="lg">
                See who else needs blood
              </ButtonLink>
            </div>
          </Card>
        ) : (
          <>
            <Card>
              <div className="text-center">
                <Badge tone="warning">Still waiting for a donor</Badge>
                <p className="mt-5 text-6xl font-extrabold tracking-tight text-brand-600">
                  {data.bloodGroup}
                </p>
                <h1 className="mt-2 text-balance text-2xl font-extrabold tracking-tight text-ink">
                  {data.bloodGroup} blood is needed
                </h1>
              </div>

              <dl className="mt-7 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Building2 className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">{data.hospitalName}</dt>
                    <dd className="text-ink-soft">{data.hospitalAddress}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Reason</dt>
                    <dd className="text-ink-soft">{data.condition}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <div>
                    <dt className="font-semibold text-ink">Posted</dt>
                    <dd className="text-ink-soft">{formatRelativeTime(data.createdAt)}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-8 flex flex-col gap-3">
                <ButtonLink href="/signup" size="lg">
                  I can donate
                </ButtonLink>
                <ButtonLink href="/login" size="lg" variant="secondary">
                  I already have an account
                </ButtonLink>
              </div>

              <p className="mt-5 text-center text-xs leading-relaxed text-ink-soft">
                Names and contact details are not shown here. They are shared only between
                the patient and the donor who accepts.
              </p>
            </Card>

            <p className="mt-6 text-center text-sm text-ink-soft">
              Can&apos;t donate? Forwarding this link to someone with {data.bloodGroup}{" "}
              blood helps just as much.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
