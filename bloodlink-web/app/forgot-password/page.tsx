import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, PasswordRecoveryForm } from "@/features/auth";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll email you a recovery code so you can set a new one."
      footer={
        <Link href="/login" className="font-semibold text-brand-700 hover:underline">
          Back to log in
        </Link>
      }
    >
      <PasswordRecoveryForm />
    </AuthShell>
  );
}
