import type { Metadata } from "next";
import { ProfileScreen } from "@/features/dashboard";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return <ProfileScreen />;
}
