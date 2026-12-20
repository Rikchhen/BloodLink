import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, LoginForm } from "@/features/auth";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to post a request or respond to one near you."
      footer={
        <>
          New to Blood Link?{" "}
          <Link href="/signup" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
