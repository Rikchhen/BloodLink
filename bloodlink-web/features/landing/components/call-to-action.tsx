import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/shared/components/ui/button";
import { Blobs } from "@/shared/components/ui/blobs";
import { Reveal } from "@/shared/components/ui/reveal";

const points = [
  "Free for donors and recipients",
  "Your number stays hidden until you accept",
  "Works in any browser — nothing to install",
];

export function CallToAction() {
  return (
    <section
      id="get-started"
      className="relative scroll-mt-24 overflow-hidden bg-white py-20 lg:py-28"
    >
      <Blobs />

      <div className="mx-auto max-w-5xl px-5 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-blob bg-gradient-to-br from-brand-50 to-white p-8 shadow-clay-lg ring-1 ring-brand-100 sm:p-12 lg:p-16">
            <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <h2 className="text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  Be the reason someone gets another birthday
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-ink-soft">
                  Join Blood Link as a donor and get notified only when a patient near you
                  genuinely needs your blood group.
                </p>

                <ul className="mt-7 space-y-3">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-ink-soft">
                      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href="/signup" size="lg">
                    Become a donor
                    <ArrowRight className="size-5" aria-hidden="true" />
                  </ButtonLink>
                  {/* Signed-in visitors land straight on the form; everyone
                      else is bounced to /login by the dashboard guard. */}
                  <ButtonLink href="/dashboard/requests/new" size="lg" variant="secondary">
                    Request blood
                  </ButtonLink>
                </div>
              </div>

              <div className="hidden justify-center lg:flex">
                <Image
                  src="/bloodlink-logo.png"
                  alt=""
                  width={960}
                  height={960}
                  sizes="320px"
                  className="h-auto w-72 animate-float"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
