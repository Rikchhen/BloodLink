import type { Metadata } from "next";
import { EditProfileForm } from "@/features/dashboard";

export const metadata: Metadata = { title: "Edit profile" };

export default function EditProfilePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">Edit profile</h1>
      <p className="mb-7 text-ink-soft">Keep your details current so donors can be matched accurately.</p>
      <EditProfileForm />
    </div>
  );
}
