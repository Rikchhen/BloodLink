import type { Metadata } from "next";
import { CurrentDonationScreen } from "@/features/dashboard";

export const metadata: Metadata = { title: "Current donation" };

export default function CurrentDonationPage() {
  return <CurrentDonationScreen />;
}
