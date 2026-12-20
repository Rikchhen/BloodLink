import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, ShieldAlert } from "lucide-react";
import { ContentPage, Section } from "@/features/content";

export const metadata: Metadata = {
  title: "Contact us",
  description: "How to reach the Blood Link team about the app, your data, or a safety concern.",
};

export default function ContactPage() {
  return (
    <ContentPage
      title="Contact us"
      intro="Tell us what is wrong and we will try to put it right."
    >
      <div className="rounded-card bg-brand-50 p-5 ring-1 ring-brand-100">
        <p className="text-sm font-semibold text-brand-800">
          Add your real contact details before launch.
        </p>
        <p className="mt-2 text-sm text-brand-700">
          The addresses below are placeholders. People need a working way to reach you —
          particularly for data and safety requests.
        </p>
      </div>

      <Section title="General questions">
        <p className="flex items-center gap-2">
          <Mail className="size-4 shrink-0 text-brand-600" aria-hidden="true" />
          <strong>[support email]</strong>
        </p>
        <p>
          Before writing, it is worth checking{" "}
          <Link href="/help" className="font-semibold text-brand-700 hover:underline">
            Help &amp; support
          </Link>{" "}
          — most questions are answered there.
        </p>
      </Section>

      <Section title="Your personal data">
        <p className="flex items-center gap-2">
          <ShieldAlert className="size-4 shrink-0 text-brand-600" aria-hidden="true" />
          <strong>[privacy email]</strong>
        </p>
        <p>
          Use this to request a copy of your data, correct something, or have your account
          deleted. See the{" "}
          <Link href="/privacy" className="font-semibold text-brand-700 hover:underline">
            privacy policy
          </Link>{" "}
          for what we hold.
        </p>
      </Section>

      <Section title="Reporting someone">
        <p className="flex items-center gap-2">
          <MessageSquare className="size-4 shrink-0 text-brand-600" aria-hidden="true" />
          <strong>[safety email]</strong>
        </p>
        <p>
          If someone has posted a false request, failed to turn up, or behaved in a way
          that worries you, tell us. Include the hospital and roughly when it happened.
        </p>
      </Section>

      <div className="mt-12 rounded-card bg-brand-50 p-6 ring-1 ring-brand-100">
        <h2 className="font-extrabold text-brand-800">We are not an emergency service</h2>
        <p className="mt-2 leading-relaxed text-brand-700">
          Nobody monitors this inbox around the clock. If blood is needed now, contact the
          hospital or your nearest blood bank.
        </p>
      </div>
    </ContentPage>
  );
}
