import type { Metadata } from "next";
import { HomeScreen } from "@/features/dashboard";

export const metadata: Metadata = { title: "Home" };

export default function DashboardHomePage() {
  return <HomeScreen />;
}
