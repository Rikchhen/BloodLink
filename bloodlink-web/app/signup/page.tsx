import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, SignUpForm } from "@/features/auth";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <AuthShell
      wide
      title="Create your account"
      subtitle="Register as a donor or to request blood for someone who needs it."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
