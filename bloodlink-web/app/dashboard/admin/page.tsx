import type { Metadata } from "next";
import { HospitalAdmin } from "@/features/admin";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return <HospitalAdmin />;
}
