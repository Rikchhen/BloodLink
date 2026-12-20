"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { History } from "lucide-react";
import { api } from "@/shared/api/client";
import { ApiError, type BloodRequest } from "@/shared/api/types";
import { Button } from "@/shared/components/ui/button";
import {
  EmptyState,
  ErrorState,
  LoadingBlock,
  Spinner,
} from "@/shared/components/ui/display";
import { Modal } from "@/shared/components/ui/modal";
import { Tabs } from "@/shared/components/ui/tabs";
import { RequestCard } from "@/features/requests";
import { ShareRequestButton } from "@/features/share";
import { ReviewForm } from "@/features/reviews";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { useSession } from "@/features/auth";

type Tab = "ongoing" | "received" | "donated";

export function HistoryScreen() {
  const { user } = useSession();
  const router = useRouter();

  const [tab, setTab] = useState<Tab>("ongoing");
  const [selected, setSelected] = useState<BloodRequest | null>(null);
  const [confirm, setConfirm] = useState<"finish" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const fetcher = useCallback(() => api.getHistory(), []);

  const {
    data: items,
    loading,
    error,
    reload,
  } = useAsyncData<BloodRequest[]>(
    fetcher,
    "Could not load your history. Check your connection and try again.",
  );

  if (!user) return null;

  const filtered = (items ?? []).filter((item) => {
    if (tab === "ongoing") return item.status === "pending" || item.status === "accepted";
    if (tab === "received") return item.requesterId === user.id && item.status === "completed";
    return item.acceptedByDonorId === user.id && item.status === "completed";
  });

  const isOwner = selected?.requesterId === user.id;
  const isDonor = selected?.acceptedByDonorId === user.id;

  async function runAction(fn: () => Promise<unknown>) {
    setBusy(true);
    setActionError("");
    try {
      await fn();
      setConfirm(null);
      setSelected(null);
      reload();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "That action failed.");
    } finally {
      setBusy(false);
    }
  }

  const emptyCopy: Record<Tab, { title: string; description: string }> = {
    ongoing: {
      title: "Nothing in progress",
      description: "Requests you post and donations you accept will appear here.",
    },
    received: {
      title: "No completed requests",
      description: "Blood requests you posted and completed will be listed here.",
    },
    donated: {
      title: "No donations yet",
      description: "Accept a matching request to make your first donation.",
    },
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">History</h1>
      <p className="mb-6 text-ink-soft">Your requests and donations, past and present.</p>

      <Tabs
        label="History views"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "ongoing", label: "Ongoing" },
          { value: "received", label: "Received" },
          { value: "donated", label: "Donated" },
        ]}
      />

      <div className="mt-6">
        {loading ? (
          <LoadingBlock label="Loading history…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={History} {...emptyCopy[tab]} />
        ) : (
          <ul className="space-y-3">
            {filtered.map((request) => (
              <RequestCard key={request.id} request={request} onOpen={setSelected} />
            ))}
          </ul>
        )}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => {
          setSelected(null);
          setConfirm(null);
          setActionError("");
        }}
        title={confirm ? "Are you sure?" : "Request details"}
        footer={
          confirm ? (
            <>
              <Button variant="secondary" onClick={() => setConfirm(null)} disabled={busy}>
                Go back
              </Button>
              <Button
                disabled={busy}
                onClick={() =>
                  runAction(() =>
                    confirm === "finish"
                      ? api.finishRequest(selected!.id)
                      : api.deleteRequest(selected!.id),
                  )
                }
              >
                {busy ? (
                  <Spinner className="text-white" />
                ) : confirm === "finish" ? (
                  "Yes, finish donation"
                ) : (
                  "Yes, delete request"
                )}
              </Button>
            </>
          ) : (
            <>
              {isOwner && selected?.status === "pending" && (
                <>
                  {/* Sharing spreads the request far wider than the app's own
                      donor pool — this is the web's advantage over the app. */}
                  <ShareRequestButton requestId={selected.id} />
                  <Button variant="secondary" onClick={() => setConfirm("delete")}>
                    Delete
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      router.push(`/dashboard/requests/${selected.id}/edit`)
                    }
                  >
                    Edit
                  </Button>
                </>
              )}
              {isDonor && selected?.status === "accepted" && (
                <Button onClick={() => setConfirm("finish")}>Finish donation</Button>
              )}
            </>
          )
        }
      >
        {actionError && (
          <div className="mb-4">
            <ErrorState message={actionError} />
          </div>
        )}

        {confirm === "finish" && (
          <p className="text-ink-soft">
            Mark this donation as complete? This updates the request for everyone involved.
          </p>
        )}
        {confirm === "delete" && (
          <p className="text-ink-soft">
            Delete this request? Anyone who was considering it will no longer see it. This
            cannot be undone.
          </p>
        )}

        {!confirm && selected && (
          <>
            <dl className="text-sm">
              {[
                ["Blood group", selected.bloodGroup],
                ["Condition", selected.condition],
                ["Hospital", selected.hospital.name],
                ["Requested by", selected.requesterName],
                ["Patient", selected.patientName],
                ["Donor", selected.acceptedByDonorName],
              ].map(([label, value]) =>
                value ? (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-line py-2.5 last:border-0"
                  >
                    <dt className="text-ink-soft">{label}</dt>
                    <dd className="text-right font-medium text-ink">{value}</dd>
                  </div>
                ) : null,
              )}
            </dl>

            {selected.status === "completed" && (
              <div className="mt-6 border-t border-line pt-5">
                <ReviewForm
                  requestId={selected.id}
                  subjectId={
                    isOwner
                      ? (selected.acceptedByDonorId ?? "")
                      : selected.requesterId
                  }
                  subjectName={
                    isOwner
                      ? (selected.acceptedByDonorName ?? "your donor")
                      : selected.requesterName
                  }
                  onDone={() => {
                    setSelected(null);
                    reload();
                  }}
                />
              </div>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
