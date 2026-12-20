"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/shared/api/client";
import { ApiError, type Gender } from "@/shared/api/types";
import { bloodGroups, type BloodGroup } from "@/shared/config/blood-groups";
import { Button } from "@/shared/components/ui/button";
import { ErrorState, Spinner } from "@/shared/components/ui/display";
import { Field, Input, PasswordInput, Select, Textarea } from "@/shared/components/ui/form";
import { Modal } from "@/shared/components/ui/modal";
import { useSession } from "@/features/auth/session";

type Errors = Partial<Record<string, string>>;

export function SignUpForm() {
  const router = useRouter();
  const { setUser } = useSession();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    dateOfBirth: "",
    gender: "" as Gender | "",
    bloodGroup: "" as BloodGroup | "",
    healthCondition: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  /**
   * One code, not two. The backend accepts either proof, so asking for both
   * would double the drop-off for no extra safety — and SMS costs money
   * where email does not.
   */
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  function validate(): boolean {
    const next: Errors = {};
    if (!form.fullName.trim()) next.fullName = "Enter your full name.";
    if (!form.phone.trim()) next.phone = "Enter your phone number.";
    if (!form.dateOfBirth) next.dateOfBirth = "Select your date of birth.";
    if (!form.gender) next.gender = "Select your gender.";
    if (!form.bloodGroup) next.bloodGroup = "Select your blood group.";
    if (!form.email.trim()) next.email = "Enter your email address.";
    else if (!form.email.includes("@")) next.email = "That does not look like an email address.";
    if (form.password.length < 6) next.password = "Use at least 6 characters.";
    if (form.confirmPassword !== form.password)
      next.confirmPassword = "Passwords do not match.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  /** Step 1 — validate, then email a code. */
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.sendEmailCode(form.email);
      setCode("");
      setCodeError("");
      setVerifying(true);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not send the code.");
    } finally {
      setSubmitting(false);
    }
  }

  /** Step 2 — confirm the emailed code, then create the account. */
  async function onVerify() {
    setCodeError("");
    setSubmitting(true);
    try {
      const emailProof = await api.verifyEmailCode(form.email, code);
      const user = await api.signUp({
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        password: form.password,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender as Gender,
        bloodGroup: form.bloodGroup as BloodGroup,
        healthCondition: form.healthCondition || undefined,
        emailVerificationToken: emailProof,
      });
      setUser(user);
      setVerifying(false);
      router.push("/dashboard");
    } catch (err) {
      setCodeError(err instanceof ApiError ? err.message : "Verification failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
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
                placeholder="+977 98…"
                value={form.phone}
                invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => set("phone")(e.target.value)}
              />
            )}
          </Field>

          <Field label="Date of birth" error={errors.dateOfBirth} required>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                type="date"
                autoComplete="bday"
                value={form.dateOfBirth}
                invalid={invalid}
                aria-describedby={describedBy}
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
        </div>

        <Field
          label="Health conditions"
          hint="Optional. Anything a hospital should know before you donate."
        >
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              value={form.healthCondition}
              aria-describedby={describedBy}
              onChange={(e) => set("healthCondition")(e.target.value)}
            />
          )}
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Password"
            error={errors.password}
            hint="At least 6 characters."
            required
          >
            {({ id, describedBy, invalid }) => (
              <PasswordInput
                id={id}
                autoComplete="new-password"
                value={form.password}
                invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => set("password")(e.target.value)}
              />
            )}
          </Field>

          <Field label="Confirm password" error={errors.confirmPassword} required>
            {({ id, describedBy, invalid }) => (
              <PasswordInput
                id={id}
                autoComplete="new-password"
                value={form.confirmPassword}
                invalid={invalid}
                aria-describedby={describedBy}
                onChange={(e) => set("confirmPassword")(e.target.value)}
              />
            )}
          </Field>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner className="text-white" />
              Sending code…
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <Modal
        open={verifying}
        onClose={() => setVerifying(false)}
        title="Verify your email"
        footer={
          <>
            <Button variant="secondary" onClick={() => setVerifying(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={onVerify} disabled={submitting}>
              {submitting ? (
                <Spinner className="text-white" />
              ) : (
                "Verify & create account"
              )}
            </Button>
          </>
        }
      >
        <p className="text-ink-soft">
          We sent a 6-digit code to <strong className="text-ink">{form.email}</strong>.
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          Check your spam folder if it has not arrived within a minute.
        </p>

        <div className="mt-5">
          <Field label="Verification code" error={codeError} required>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="123456"
                value={code}
                invalid={invalid}
                aria-describedby={describedBy}
                className="text-center text-2xl font-bold tracking-[0.4em]"
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              />
            )}
          </Field>
        </div>

        <button
          type="button"
          onClick={() => api.sendEmailCode(form.email)}
          className="mt-4 min-h-11 cursor-pointer rounded-control text-sm font-semibold text-brand-700 hover:underline"
        >
          Resend code
        </button>
      </Modal>
    </>
  );
}
