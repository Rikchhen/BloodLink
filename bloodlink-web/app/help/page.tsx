import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, Section } from "@/features/content";

export const metadata: Metadata = {
  title: "Help & support",
  description:
    "How Blood Link works: posting a request, finding donors, accepting a donation, and what happens to your contact details.",
};

const faqs = [
  {
    q: "How do I find a donor?",
    a: "Two ways. Post a request and it reaches every compatible donor near the hospital, or open Find donors to search verified donors and ask one directly — that still notifies the others.",
  },
  {
    q: "How do I donate?",
    a: "Open Donate blood. The first tab shows only requests matching your blood group, nearest first. Open one, read the details, and accept it if you can genuinely go.",
  },
  {
    q: "Why can I only accept one request at a time?",
    a: "Because a patient who believes a donor is coming stops looking for another. Until you mark your current donation finished, you cannot accept a second one.",
  },
  {
    q: "Who can see my phone number?",
    a: "Nobody, until a donation is agreed. The donor directory never shows contact details. They are shared only between the requester and the donor who accepted.",
  },
  {
    q: "What does the rating mean?",
    a: "After a completed donation, both people can rate each other once. The score on a donor profile is the average of ratings from people they actually donated to.",
  },
  {
    q: "I am not available to donate right now.",
    a: "Turn off Available to donate in Account. You disappear from the donor directory and nobody can ask you directly. You can still browse and accept requests yourself.",
  },
  {
    q: "Is blood-group matching medical advice?",
    a: "No. Matching here is a search filter to help you find people quickly. The hospital performs the actual compatibility testing before any transfusion.",
  },
];

export default function HelpPage() {
  return (
    <ContentPage
      title="Help & support"
      intro="The questions people ask most. If yours is not here, get in touch."
    >
      {faqs.map(({ q, a }) => (
        <Section key={q} title={q}>
          <p>{a}</p>
        </Section>
      ))}

      <Section title="Still stuck?">
        <p>
          <Link href="/contact" className="font-semibold text-brand-700 hover:underline">
            Contact us
          </Link>{" "}
          and tell us what happened and what you expected instead.
        </p>
      </Section>

      <div className="mt-12 rounded-card bg-brand-50 p-6 ring-1 ring-brand-100">
        <h2 className="font-extrabold text-brand-800">In an emergency</h2>
        <p className="mt-2 leading-relaxed text-brand-700">
          Blood Link helps you find donors — it is not an emergency service and nobody is
          obliged to respond. If blood is needed urgently, contact the hospital or your
          nearest blood bank directly at the same time.
        </p>
      </div>
    </ContentPage>
  );
}
