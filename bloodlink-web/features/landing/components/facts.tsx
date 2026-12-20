import { Reveal } from "@/shared/components/ui/reveal";
import { facts } from "@/features/landing/content";

export function Facts() {
  return (
    <section id="why" className="scroll-mt-24 bg-brand-700 py-20 text-white lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
            Why one donor matters so much
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-brand-100">
            Blood has a short shelf life and no substitute. Supply depends entirely on
            people choosing to give, again and again.
          </p>
        </Reveal>

        <dl className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ value, label }, i) => (
            <Reveal key={label} delay={i * 90} className="text-center">
              <dt className="sr-only">{label}</dt>
              <dd>
                <p className="text-5xl font-extrabold tracking-tight lg:text-6xl">
                  {value}
                </p>
                <p className="mx-auto mt-3 max-w-[14rem] leading-relaxed text-brand-100">
                  {label}
                </p>
              </dd>
            </Reveal>
          ))}
        </dl>

        <p className="mx-auto mt-14 max-w-2xl text-center text-sm text-brand-200">
          These are widely published facts about blood donation in general, not Blood Link
          usage statistics.
        </p>
      </div>
    </section>
  );
}
