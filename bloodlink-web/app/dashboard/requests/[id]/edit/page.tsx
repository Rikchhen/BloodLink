import type { Metadata } from "next";
import { EditRequestScreen } from "@/features/requests";

export const metadata: Metadata = { title: "Edit request" };

export default function EditRequestPage() {
  return <EditRequestScreen />;
}
