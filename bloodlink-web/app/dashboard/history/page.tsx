import type { Metadata } from "next";
import { HistoryScreen } from "@/features/dashboard";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return <HistoryScreen />;
}
