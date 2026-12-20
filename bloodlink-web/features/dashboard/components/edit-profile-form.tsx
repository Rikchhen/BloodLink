"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/shared/api/client";
import { ApiError, type Gender } from "@/shared/api/types";
import { bloodGroups, type BloodGroup } from "@/shared/config/blood-groups";
import { Button } from "@/shared/components/ui/button";
import { ErrorState, Spinner } from "@/shared/components/ui/display";
import { Field, Input, Select, Textarea } from "@/shared/components/ui/form";
import { useSession } from "@/features/auth";

export function EditProfileForm() {
  const router = useRouter();
  const { user, setUser } = useSession();

  const [form, setForm] = useState({
    fullName: user?.fullName ?? "",
    phone: user?.phone ?? "",
    email: user?.email ?? "",
    dateOfBirth: user?.dateOfBirth ?? "",
    gender: (user?.gender ?? "") as Gender | "",
    bloodGroup: (user?.bloodGroup ?? "") as BloodGroup | "",
    healthCondition: user?.healthCondition ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = "Enter your full name.";
    if (!form.phone.trim()) next.phone = "Enter your phone number.";
    if (!form.email.includes("@")) next.email = "Enter a valid email address.";
    if (!form.gender) next.gender = "Select your gender.";
    if (!form.bloodGroup) next.bloodGroup = "Select your blood group.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const updated = await api.updateProfile({
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender as Gender,
        bloodGroup: form.bloodGroup as BloodGroup,
        healthCondition: form.healthCondition || undefined,
      });
      setUser(updated);
      router.push("/dashboard/account");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save your changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && <ErrorState message={formError} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" error={errors.fullName} required>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              autoComplete="name"
              value={form.fullName}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => set("fullName")(e.target.value)}
            />
          )}
        </Field>

        <Field label="Phone number" error={errors.phone} required>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => set("phone")(e.target.value)}
            />
          )}
        </Field>

        <Field label="Email" error={errors.email} required>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={form.email}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => set("email")(e.target.value)}
            />
          )}
        </Field>

        <Field label="Date of birth">
          {({ id }) => (
            <Input
              id={id}
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => set("dateOfBirth")(e.target.value)}
            />
          )}
        </Field>

        <Field label="Gender" error={errors.gender} required>
          {({ id, describedBy, invalid }) => (
            <Select
              id={id}
              value={form.gender}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => set("gender")(e.target.value)}
            >
              <option value="">Select…</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </Select>
          )}
        </Field>

        <Field label="Blood group" error={errors.bloodGroup} required>
          {({ id, describedBy, invalid }) => (
            <Select
              id={id}
              value={form.bloodGroup}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => set("bloodGroup")(e.target.value)}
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
      </div>

      <Field label="Health conditions" hint="Optional.">
        {({ id, describedBy }) => (
          <Textarea
            id={id}
            value={form.healthCondition}
            aria-describedby={describedBy}
            onChange={(e) => set("healthCondition")(e.target.value)}
          />
        )}
      </Field>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? (
            <>
              <Spinner className="text-white" />
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
        <Button type="button" variant="secondary" size="lg" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
