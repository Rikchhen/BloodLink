import type { Metadata } from "next";
import { ContentPage, Section } from "@/features/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What personal information Blood Link collects, why it is collected, who can see it, and how to have it removed.",
};

export default function PrivacyPage() {
  return (
    <ContentPage
      title="Privacy policy"
      intro="Blood Link handles health information, so it is worth being precise about what we collect and who can see it."
      updated="11 December 2026"
    >
      <div className="rounded-card bg-brand-50 p-5 ring-1 ring-brand-100">
        <p className="text-sm font-semibold text-brand-800">
          This is a working draft, not legal advice.
        </p>
        <p className="mt-2 text-sm text-brand-700">
          It describes what the software actually does today. Before Blood Link is
          available to the public, have it reviewed against the data-protection law that
          applies to you, and fill in the operator details marked below.
        </p>
      </div>

      <Section title="Who runs Blood Link">
        <p>
          Blood Link is operated by <strong>[organisation name]</strong>, contactable at{" "}
          <strong>[contact email]</strong>, at <strong>[postal address]</strong>. Those
          details must be completed before launch — people have a right to know who holds
          their data.
        </p>
      </Section>

      <Section title="What we collect">
        <p>When you create an account, you give us:</p>
        <ul className="ml-5 list-disc space-y-1.5">
          <li>Your name, email address and phone number</li>
          <li>Your date of birth and gender</li>
          <li>Your blood group</li>
          <li>Any health conditions you choose to enter</li>
        </ul>
        <p>
          Your blood group and health conditions are <strong>health data</strong>. Most
          privacy laws treat this as a special category needing extra protection, which is
          why it is never shown publicly.
        </p>
        <p>When you post or accept a request, we also store:</p>
        <ul className="ml-5 list-disc space-y-1.5">
          <li>The hospital, the medical condition, and the blood group needed</li>
          <li>
            The patient&apos;s name and contact number, where you are requesting for
            someone else
          </li>
          <li>Which donation you accepted, and when you completed it</li>
          <li>Ratings you give and receive</li>
        </ul>
      </Section>

      <Section title="What other people can see">
        <p>
          In the donor directory, other signed-in users see only your{" "}
          <strong>name, blood group, rating and availability</strong>. Your phone number,
          email address, date of birth and health conditions are not included.
        </p>
        <p>
          Contact details are released at one specific moment: when a donor accepts a
          request, that donor and the requester can see what they need to meet at the
          hospital. Nobody else sees them at any point.
        </p>
      </Section>

      <Section title="Requests you choose to share">
        <p>
          If you share a request link, anyone with that link can open a public page showing
          the blood group needed, the hospital, the medical condition and how long ago it
          was posted. It does <strong>not</strong> show your name, the patient&apos;s name,
          or any phone number or email address.
        </p>
        <p>
          A shared link is public to anyone who has it, and may be forwarded beyond the
          people you sent it to. Delete the request to stop the link working.
        </p>
      </Section>

      <Section title="Why we hold it">
        <p>
          To match the right donor to the right patient. Blood group determines
          compatibility, location determines whether someone can reach the hospital in
          time, and ratings let people judge who is reliable. We do not sell personal
          information or use it for advertising.
        </p>
      </Section>

      <Section title="Your choices">
        <ul className="ml-5 list-disc space-y-1.5">
          <li>
            Turn off <strong>Available to donate</strong> in Account to leave the donor
            directory at any time
          </li>
          <li>Edit or correct your details from Account → Edit profile</li>
          <li>Delete any pending request you posted</li>
          <li>
            Ask for a copy of your data, or for your account to be deleted, by contacting
            us
          </li>
        </ul>
      </Section>

      <Section title="Keeping it safe">
        <p>
          Passwords are hashed, never stored in a readable form. Access to request details
          is checked on the server, not just hidden in the interface.
        </p>
        <p>
          No system is perfectly secure. Do not enter anything you would not want a
          hospital to hold about you.
        </p>
      </Section>

      <Section title="Children">
        <p>
          Blood Link is not intended for people under 18, and blood donation generally has
          a minimum age. We do not knowingly keep accounts for children.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          If this policy changes in a way that affects how your information is used, we
          will say so in the app rather than quietly updating this page.
        </p>
      </Section>
    </ContentPage>
  );
}
