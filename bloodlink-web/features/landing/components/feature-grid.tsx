import { Reveal } from "@/shared/components/ui/reveal";
import { features } from "@/features/landing/content";

export function FeatureGrid() {
  return (
    <section id="features" className="scroll-mt-24 bg-cream py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600">
            Features
          </p>
          <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Built around how donation actually works
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            Every feature exists to remove a real point of failure between a patient who
            needs blood and the person who can give it.
          </p>
        </Reveal>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, description, icon: Icon }, i) => (
            <Reveal as="li" key={title} delay={(i % 3) * 90}>
              <div className="group h-full rounded-card bg-white p-7 shadow-clay-sm ring-1 ring-line transition-shadow duration-300 hover:shadow-clay">
                <span className="inline-flex size-12 items-center justify-center rounded-control bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white">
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
