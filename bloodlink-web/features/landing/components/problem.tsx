import { Clock, PhoneOff, UsersRound } from "lucide-react";
import { Reveal } from "@/shared/components/ui/reveal";

const problems = [
  {
    icon: PhoneOff,
    title: "Phone trees and group chats",
    description:
      "Families end up forwarding a message to everyone they know and hoping someone with the right group sees it in time.",
  },
  {
    icon: UsersRound,
    title: "Lists that went stale years ago",
    description:
      "Most donor lists are a spreadsheet of numbers that no longer work, belong to people who moved away, or were never verified.",
  },
  {
    icon: Clock,
    title: "No idea if help is coming",
    description:
      "Even when someone says they will donate, there is no way to confirm it — so families keep searching for a donor they already have.",
  },
];

export function Problem() {
  return (
    <section className="bg-cream py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Finding blood should not come down to luck
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            When a patient needs blood, the search usually starts from zero — at the worst
            possible moment, under the worst possible pressure.
          </p>
        </Reveal>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {problems.map(({ icon: Icon, title, description }, i) => (
            <Reveal as="li" key={title} delay={i * 90}>
              <div className="h-full rounded-card bg-white p-7 shadow-clay-sm ring-1 ring-line">
                <span className="inline-flex size-12 items-center justify-center rounded-control bg-brand-50 text-brand-600">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2.5 leading-relaxed text-ink-soft">{description}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
