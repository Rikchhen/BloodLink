"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { api } from "@/shared/api/client";
import { ApiError } from "@/shared/api/types";
import { Button } from "@/shared/components/ui/button";
import { ErrorState, Spinner } from "@/shared/components/ui/display";
import { Field, Input, PasswordInput } from "@/shared/components/ui/form";

/** Two-step recovery: request a code, then set a new password. */
export function PasswordRecoveryForm() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset">("request");

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!email.includes("@")) {
      setErrors({ email: "Enter a valid email address." });
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await api.forgotPassword(email);
      setStep("reset");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not send the code.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const next: Record<string, string> = {};
    if (!code.trim()) next.code = "Enter the code we sent you.";
    if (password.length < 6) next.password = "Use at least 6 characters.";
    if (confirm !== password) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      await api.resetPassword(code, password);
      router.push("/login");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not reset your password.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "request") {
    return (
      <form onSubmit={requestCode} noValidate className="space-y-5">
        {formError && <ErrorState message={formError} />}

        <Field
          label="Email"
          error={errors.email}
          hint="We'll send a recovery code to this address."
          required
        >
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? (
            <>
              <Spinner className="text-white" />
              Sending…
            </>
          ) : (
            "Send recovery code"
          )}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={resetPassword} noValidate className="space-y-5">
      <p className="flex items-start gap-2.5 rounded-card bg-brand-50 p-4 text-sm text-brand-800 ring-1 ring-brand-100">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        If an account exists for {email}, a recovery code is on its way.
      </p>

      {formError && <ErrorState message={formError} />}

      <Field label="Recovery code" error={errors.code} required>
        {({ id, describedBy, invalid }) => (
          <Input
            id={id}
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => setCode(e.target.value)}
          />
        )}
      </Field>

      <Field label="New password" error={errors.password} required>
        {({ id, describedBy, invalid }) => (
          <PasswordInput
            id={id}
            autoComplete="new-password"
            value={password}
            invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
      </Field>

      <Field label="Confirm new password" error={errors.confirm} required>
        {({ id, describedBy, invalid }) => (
          <PasswordInput
            id={id}
            autoComplete="new-password"
            value={confirm}
            invalid={invalid}
            aria-describedby={describedBy}
            onChange={(e) => setConfirm(e.target.value)}
          />
        )}
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy ? (
          <>
            <Spinner className="text-white" />
            Saving…
          </>
        ) : (
          "Reset password"
        )}
      </Button>
    </form>
  );
}
