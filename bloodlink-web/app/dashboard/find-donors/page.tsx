import type { Metadata } from "next";
import { DonorList } from "@/features/donors";

export const metadata: Metadata = { title: "Find donors" };

export default function FindDonorsPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">Find donors</h1>
      <p className="mb-6 text-ink-soft">
        Verified donors with your blood group, ranked by rating. Ask one directly and your
        request still reaches every other matching donor nearby.
      </p>
      <DonorList />
    </div>
  );
}
