import type { Metadata } from "next";
import { RequestForm } from "@/features/requests";

export const metadata: Metadata = { title: "Request blood" };

export default function NewRequestPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">
        Request blood
      </h1>
      <p className="mb-7 text-ink-soft">
        Tell us what is needed and where, and we will match it to donors nearby.
      </p>
      <RequestForm />
    </div>
  );
}
