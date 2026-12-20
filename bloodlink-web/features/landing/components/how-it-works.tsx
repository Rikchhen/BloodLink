import { Reveal } from "@/shared/components/ui/reveal";
import { steps } from "@/features/landing/content";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-brand-600">
            How it works
          </p>
          <h2 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Three steps from request to donation
          </h2>
        </Reveal>

        <ol className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Connecting rail, desktop only and purely decorative */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-7 -z-10 hidden h-0.5 bg-gradient-to-r from-brand-100 via-brand-200 to-brand-100 md:block"
          />

          {steps.map(({ number, title, description, icon: Icon }, i) => (
            <Reveal as="li" key={number} delay={i * 110} className="relative">
              <div className="flex flex-col items-center text-center md:items-start md:text-left">
                <span className="inline-flex size-14 items-center justify-center rounded-blob bg-brand-600 text-white shadow-clay">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                {/* brand-500, not brand-400: at 14px this needs 4.5:1 on
                    white, and brand-400 only reaches about 3:1. */}
                <p className="mt-5 text-sm font-bold tracking-widest text-brand-500">
                  STEP {number}
                </p>
                <h3 className="mt-1.5 text-xl font-bold text-ink">{title}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-ink-soft">{description}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
