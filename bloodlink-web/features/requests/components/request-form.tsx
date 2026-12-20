"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { api } from "@/shared/api/client";
import { ApiError, type BloodRequest, type Urgency } from "@/shared/api/types";
import { bloodGroups, type BloodGroup } from "@/shared/config/blood-groups";
import { Button } from "@/shared/components/ui/button";
import { ErrorState, LoadingBlock, Spinner } from "@/shared/components/ui/display";
import { ChoiceGroup, Field, Input, Select } from "@/shared/components/ui/form";
import { urgencyOptions } from "@/shared/config/urgency";
import { useAsyncData } from "@/shared/lib/use-async-data";
import { cn } from "@/shared/lib/utils";

/** Create and edit share this form — the mobile app's two screens are the same fields. */
export function RequestForm({ existing }: { existing?: BloodRequest }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Set when the visitor came from a specific donor's profile.
  const targetDonorId = searchParams.get("donor") ?? undefined;
  const targetDonorName = searchParams.get("name") ?? undefined;

  const refsFetcher = useCallback(async () => {
    const [hospitalList, conditionList] = await Promise.all([
      api.getHospitals(),
      api.getConditions(),
    ]);
    return {
      hospitals: hospitalList.filter((item) => item.isActive),
      conditions: conditionList,
    };
  }, []);

  const {
    data: refs,
    loading: loadingRefs,
    error: refsError,
    reload: reloadRefs,
  } = useAsyncData(refsFetcher, "Could not load hospitals. Check your connection and try again.");

  const [forSelf, setForSelf] = useState(existing?.forSelf ?? true);
  const [urgency, setUrgency] = useState<Urgency>(existing?.urgency ?? "urgent");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | "">(existing?.bloodGroup ?? "");
  const [condition, setCondition] = useState(existing?.condition ?? "");
  const [hospitalId, setHospitalId] = useState(existing?.hospital.id ?? "");
  const [patientName, setPatientName] = useState(existing?.patientName ?? "");
  const [patientPhone, setPatientPhone] = useState(existing?.patientPhone ?? "");
  const [relationship, setRelationship] = useState(existing?.patientRelationship ?? "");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const next: Record<string, string> = {};
    if (!bloodGroup) next.bloodGroup = "Select the blood group needed.";
    if (!condition) next.condition = "Select the condition.";
    if (!hospitalId) next.hospitalId = "Choose the hospital.";
    if (!forSelf) {
      if (!patientName.trim()) next.patientName = "Enter the patient's name.";
      if (!relationship.trim()) next.relationship = "How are you related to them?";
      if (!patientPhone.trim()) next.patientPhone = "Enter a contact number.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const payload = {
      forSelf,
      bloodGroup: bloodGroup as BloodGroup,
      urgency,
      condition,
      hospitalId,
      patientName: forSelf ? undefined : patientName,
      patientPhone: forSelf ? undefined : patientPhone,
      patientRelationship: forSelf ? undefined : relationship,
      targetDonorId,
    };

    setSubmitting(true);
    try {
      if (existing) await api.updateRequest(existing.id, payload);
      else await api.createRequest(payload);
      router.push("/dashboard/history");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save the request.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingRefs) return <LoadingBlock label="Loading hospitals…" />;
  if (refsError) return <ErrorState message={refsError} onRetry={reloadRefs} />;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {formError && <ErrorState message={formError} />}

      {targetDonorName && (
        <p className="rounded-card bg-brand-50 p-4 text-sm text-brand-800 ring-1 ring-brand-100">
          Asking <strong>{targetDonorName}</strong> directly. Your request is also sent to
          every other matching donor nearby, so you are never waiting on one person.
        </p>
      )}

      <ChoiceGroup
        label="Who is this request for?"
        value={forSelf ? "self" : "other"}
        onChange={(v) => setForSelf(v === "self")}
        options={[
          { value: "self", label: "For myself" },
          { value: "other", label: "For someone else" },
        ]}
      />

      {/* Urgency decides where this lands in a donor's list, so it is asked
          early and explained rather than buried in a dropdown. */}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">
          How soon is it needed?
        </legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {urgencyOptions.map((option) => {
            const selected = option.value === urgency;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setUrgency(option.value)}
                aria-pressed={selected}
                className={cn(
                  "cursor-pointer rounded-control p-3 text-left transition-colors",
                  selected
                    ? "bg-brand-600 text-white"
                    : "bg-white text-ink ring-1 ring-line hover:bg-brand-50",
                )}
              >
                <span className="block font-bold">{option.label}</span>
                <span
                  className={cn(
                    "mt-0.5 block text-xs leading-snug",
                    selected ? "text-brand-100" : "text-ink-soft",
                  )}
                >
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Blood group needed" error={errors.bloodGroup} required>
          {({ id, describedBy, invalid }) => (
            <Select
              id={id}
              value={bloodGroup}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
            >
              <option value="">Select…</option>
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </Select>
          )}
        </Field>

        <Field label="Condition" error={errors.condition} required>
          {({ id, describedBy, invalid }) => (
            <Select
              id={id}
              value={condition}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => setCondition(e.target.value)}
            >
              <option value="">Select…</option>
              {(refs?.conditions ?? []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <Field label="Hospital" error={errors.hospitalId} required>
        {({ id, describedBy, invalid }) => (
          <Select
            id={id}
            value={hospitalId}
            invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => setHospitalId(e.target.value)}
          >
            <option value="">Select a hospital…</option>
            {(refs?.hospitals ?? []).map((hospital) => (
              <option key={hospital.id} value={hospital.id}>
                {hospital.name}, {hospital.address}
              </option>
            ))}
          </Select>
        )}
      </Field>

      {!forSelf && (
        <div className="grid gap-5 rounded-card bg-cream p-5 sm:grid-cols-2">
          <Field label="Patient name" error={errors.patientName} required>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                value={patientName}
                invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => setPatientName(e.target.value)}
              />
            )}
          </Field>

          <Field label="Your relationship to them" error={errors.relationship} required>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                placeholder="Father, friend, colleague…"
                value={relationship}
                invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => setRelationship(e.target.value)}
              />
            )}
          </Field>

          <Field label="Contact number" error={errors.patientPhone} required>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                type="tel"
                inputMode="tel"
                value={patientPhone}
                invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => setPatientPhone(e.target.value)}
              />
            )}
          </Field>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner className="text-white" />
              Saving…
            </>
          ) : existing ? (
            "Update request"
          ) : (
            "Post request"
          )}
        </Button>
        <Button type="button" variant="secondary" size="lg" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
