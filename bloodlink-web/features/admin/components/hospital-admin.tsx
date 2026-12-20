"use client";

import { useCallback, useState } from "react";
import { Building2, Plus, ShieldAlert } from "lucide-react";
import { api } from "@/shared/api/client";
import { ApiError, type Hospital } from "@/shared/api/types";
import { Button } from "@/shared/components/ui/button";
import {
  Badge,
  Card,
  ErrorState,
  LoadingBlock,
  Spinner,
} from "@/shared/components/ui/display";
import { Field, Input } from "@/shared/components/ui/form";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { bloodGroups } from "@/shared/config/blood-groups";
import { useSession } from "@/features/auth";

/**
 * Hospital and blood-group management. The mobile README lists this as an
 * administrator job, and it is desk work — the web is the right home for it.
 */
export function HospitalAdmin() {
  const { user } = useSession();
  const fetcher = useCallback(() => api.getHospitals(), []);
  const { data, loading, error, reload } = useAsyncData<Hospital[]>(
    fetcher,
    "Could not load hospitals.",
  );

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);

  if (!user) return null;

  if (!user.isAdmin) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-blob bg-brand-50 text-brand-600">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold text-ink">Admins only</h1>
        <p className="mt-2 text-ink-soft">
          This area manages the hospitals everyone else selects when posting a request.
        </p>
      </Card>
    );
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter the hospital name.";
    if (!address.trim()) next.address = "Enter the address donors should travel to.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await api.createHospital({ name: name.trim(), address: address.trim(), isActive: true });
      setName("");
      setAddress("");
      reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not add that hospital.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(hospital: Hospital) {
    setPendingId(hospital.id);
    try {
      await api.setHospitalActive(hospital.id, !hospital.isActive);
      reload();
    } catch {
      reload();
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">Admin</h1>
      <p className="mb-6 text-ink-soft">
        Hospitals and blood groups that everyone else chooses from.
      </p>

      <Card>
        <h2 className="font-bold text-ink">Add a hospital</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Verify it exists and the address is one a donor can actually find.
        </p>

        <form onSubmit={add} noValidate className="mt-5 space-y-4">
          {formError && <ErrorState message={formError} />}

          <Field label="Hospital name" error={errors.name} required>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                value={name}
                invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => setName(e.target.value)}
              />
            )}
          </Field>

          <Field label="Address" error={errors.address} required>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                value={address}
                invalid={invalid}
                aria-describedby={describedBy}
                placeholder="Street, city"
                onChange={(e) => setAddress(e.target.value)}
              />
            )}
          </Field>

          <Button type="submit" disabled={busy}>
            {busy ? <Spinner className="text-white" /> : <Plus className="size-4" aria-hidden="true" />}
            Add hospital
          </Button>
        </form>
      </Card>

      <Card className="mt-4">
        <h2 className="mb-1 font-bold text-ink">Hospitals</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Deactivating hides a hospital from new requests. Existing requests keep working, because
          deleting one would orphan a patient&apos;s record.
        </p>

        {loading ? (
          <LoadingBlock label="Loading hospitals…" />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <ul className="divide-y divide-line">
            {(data ?? []).map((hospital) => (
              <li key={hospital.id} className="flex flex-wrap items-center gap-3 py-3">
                <Building2 className="size-4 shrink-0 text-brand-600" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{hospital.name}</p>
                  <p className="text-sm text-ink-soft">{hospital.address}</p>
                </div>
                <Badge tone={hospital.isActive ? "success" : "neutral"}>
                  {hospital.isActive ? "Active" : "Hidden"}
                </Badge>
                <Button
                  variant="secondary"
                  disabled={pendingId === hospital.id}
                  onClick={() => toggleActive(hospital)}
                >
                  {pendingId === hospital.id ? (
                    <Spinner />
                  ) : hospital.isActive ? (
                    "Deactivate"
                  ) : (
                    "Reactivate"
                  )}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="mb-1 font-bold text-ink">Blood groups</h2>
        <p className="mb-4 text-sm text-ink-soft">
          The eight ABO/Rh groups are fixed by biology, so these are not editable.
        </p>
        <ul className="flex flex-wrap gap-2">
          {bloodGroups.map((group) => (
            <li
              key={group}
              className="rounded-control bg-brand-50 px-3 py-1.5 font-bold text-brand-700"
            >
              {group}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
