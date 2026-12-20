import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ContentPage, Section } from "@/features/content";
import { bloodGroups } from "@/shared/config/blood-groups";
import { canDonateTo, canReceiveFrom, groupNotes } from "@/shared/config/compatibility";

export const metadata: Metadata = {
  title: "Blood group compatibility chart",
  description:
    "Who can donate blood to whom. A plain reference for all eight blood groups — O negative, O positive, A, B and AB — and what each can give and receive.",
};

export default function CompatibilityPage() {
  return (
    <ContentPage
      title="Who can donate to whom"
      intro="A reference for the eight blood groups. If you are looking for a donor, this explains why only certain groups will match."
    >
      <div className="rounded-card bg-brand-50 p-5 ring-1 ring-brand-100">
        <p className="text-sm font-semibold text-brand-800">
          This is a reference, not a clinical decision.
        </p>
        <p className="mt-2 text-sm text-brand-700">
          Hospitals crossmatch every unit before a transfusion. Nothing here replaces
          that, and nothing here is medical advice.
        </p>
      </div>

      <Section title="Compatibility at a glance">
        {/* Wide table scrolls inside its own container rather than forcing the
            whole page to scroll sideways on a phone. */}
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <caption className="sr-only">
              Which blood groups each donor group can give red cells to
            </caption>
            <thead>
              <tr>
                <th scope="col" className="p-2 text-left font-bold text-ink">
                  Donor
                </th>
                {bloodGroups.map((group) => (
                  <th key={group} scope="col" className="p-2 font-bold text-ink">
                    {group}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bloodGroups.map((donor) => (
                <tr key={donor} className="border-t border-line">
                  <th scope="row" className="p-2 text-left font-bold text-brand-700">
                    {donor}
                  </th>
                  {bloodGroups.map((recipient) => {
                    const ok = canDonateTo[donor].includes(recipient);
                    return (
                      <td key={recipient} className="p-2 text-center">
                        {/* A tick, not just a colour — colour alone would carry
                            the entire meaning of this table. */}
                        {ok ? (
                          <Check
                            className="mx-auto size-4 text-emerald-700"
                            aria-hidden="true"
                          />
                        ) : (
                          <span className="text-ink-soft/40" aria-hidden="true">
                            —
                          </span>
                        )}
                        <span className="sr-only">
                          {donor} {ok ? "can" : "cannot"} donate to {recipient}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          Read across a row to see who that donor can give to.
        </p>
      </Section>

      <Section title="Group by group">
        <ul className="space-y-3">
          {bloodGroups.map((group) => (
            <li key={group} className="rounded-card bg-white p-5 ring-1 ring-line">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-control bg-brand-50 px-3 py-1 text-lg font-extrabold text-brand-700">
                  {group}
                </span>
                {groupNotes[group] && (
                  <p className="text-sm font-medium text-ink">{groupNotes[group]}</p>
                )}
              </div>

              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-semibold text-ink">Can donate to</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {canDonateTo[group].map((g) => (
                      <span
                        key={g}
                        className="rounded-control bg-cream px-2 py-0.5 text-sm font-semibold text-ink-soft"
                      >
                        {g}
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-ink">Can receive from</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {canReceiveFrom[group].map((g) => (
                      <span
                        key={g}
                        className="rounded-control bg-cream px-2 py-0.5 text-sm font-semibold text-ink-soft"
                      >
                        {g}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Why this matters when you are searching">
        <p>
          If you need A+ blood, four of the eight groups can help you. If you need O−,
          only O− will do — which is why those requests take longest to fill, and why O−
          donors are asked so often.
        </p>
        <p>
          Blood Link matches requests on exact group, so the donors you see are the ones
          a hospital would actually accept.
        </p>
      </Section>
    </ContentPage>
  );
}
