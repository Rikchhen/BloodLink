"use client";

import { useCallback } from "react";
import { Mail } from "lucide-react";
import { api } from "@/shared/api/client";
import type { NotificationPrefs } from "@/shared/api/types";
import { Card, ErrorState, Spinner } from "@/shared/components/ui/display";
import { Toggle } from "@/shared/components/ui/toggle";
import { useAsyncData } from "@/shared/lib/use-async-data";

const options: { key: keyof NotificationPrefs; label: string; description: string }[] = [
  {
    key: "matchingRequest",
    label: "A patient near me needs my blood group",
    description: "The one that actually saves time, because you hear about it without checking.",
  },
  {
    key: "requestAccepted",
    label: "A donor accepts my request",
    description: "So you can stop searching the moment someone commits.",
  },
  {
    key: "donationFinished",
    label: "A donation is marked complete",
    description: "A short summary, and a prompt to leave a review.",
  },
];

export function NotificationSettings() {
  const fetcher = useCallback(() => api.getNotificationPrefs(), []);
  const { data, loading, error, reload } = useAsyncData<NotificationPrefs>(
    fetcher,
    "Could not load your notification settings.",
  );

  async function toggle(key: keyof NotificationPrefs, next: boolean) {
    if (!data) return;
    try {
      await api.setNotificationPrefs({ ...data, [key]: next });
      reload();
    } catch {
      reload();
    }
  }

  return (
    <Card className="mt-4">
      <h3 className="flex items-center gap-2 font-bold text-ink">
        <Mail className="size-4 text-brand-600" aria-hidden="true" />
        Email notifications
      </h3>
      <p className="mt-1 text-sm text-ink-soft">
        A donor who closes the tab has no other way to learn a request appeared.
      </p>

      <div className="mt-4">
        {loading ? (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <div className="divide-y divide-line">
            {options.map((option) => (
              <Toggle
                key={option.key}
                label={option.label}
                description={option.description}
                checked={data?.[option.key] ?? false}
                onChange={(next) => toggle(option.key, next)}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
