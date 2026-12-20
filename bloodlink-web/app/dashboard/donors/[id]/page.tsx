import type { Metadata } from "next";
import { DonorProfile } from "@/features/donors";

export const metadata: Metadata = { title: "Donor profile" };

export default function DonorProfilePage() {
  return <DonorProfile />;
}
