import type { Metadata } from "next";
import { RequestsScreen } from "@/features/dashboard";

export const metadata: Metadata = { title: "Requests" };

export default function RequestsPage() {
  return <RequestsScreen />;
}
