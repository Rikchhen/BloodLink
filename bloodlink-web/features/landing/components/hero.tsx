"use client";

import Image from "next/image";
import { ArrowRight, MapPin, ShieldCheck, Star } from "lucide-react";
import { ButtonLink } from "@/shared/components/ui/button";
import { Blobs } from "@/shared/components/ui/blobs";
import { Reveal } from "@/shared/components/ui/reveal";
import { bloodGroups } from "@/shared/config/blood-groups";
import { useT } from "@/shared/i18n/language-provider";

const trustPoints = [
  { icon: ShieldCheck, key: "hero.trustVerified" as const },
  { icon: MapPin, key: "hero.trustDistance" as const },
  { icon: Star, key: "hero.trustRated" as const },
];

export function Hero() {
  const t = useT();
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-white to-white pb-20 pt-12 lg:pb-28 lg:pt-20">
      <Blobs />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8">
        <div>
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-semibold text-brand-700">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-500 opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-600" />
              </span>
              {t("hero.badge")}
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {t("hero.titleLead")}{" "}
              <span className="text-brand-600">{t("hero.titleHighlight")}</span>{" "}
              {t("hero.titleTail")}
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              {t("hero.body")}
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {/* Goes straight to the donor directory when signed in; the
                  dashboard guard sends everyone else to /login first. */}
              <ButtonLink href="/dashboard/requests" size="lg">
                {t("hero.findDonor")}
                <ArrowRight className="size-5" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="#how-it-works" size="lg" variant="secondary">
                {t("hero.howItWorks")}
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3">
              {trustPoints.map(({ icon: Icon, key }) => (
                <li
                  key={key}
                  className="flex items-center gap-2 text-sm font-medium text-ink-soft"
                >
                  <Icon className="size-4 text-brand-600" aria-hidden="true" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={200} className="relative">
          <div className="relative mx-auto max-w-md">
            {/* Soft clay pedestal behind the logo */}
            <div className="absolute inset-4 -z-10 rounded-[3rem] bg-brand-100/50 blur-2xl" />

            <div className="rounded-blob bg-white p-6 shadow-clay-lg ring-1 ring-brand-100 sm:p-8">
              <Image
                src="/bloodlink-logo.png"
                alt="Two Blood Link characters holding a heart together"
                width={960}
                height={960}
                priority
                sizes="(max-width: 1024px) 80vw, 420px"
                className="h-auto w-full"
              />

              <div className="mt-2 rounded-card bg-cream p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                  {t("hero.searchByGroup")}
                </p>
                <ul className="mt-3 grid grid-cols-4 gap-2">
                  {bloodGroups.map((group) => (
                    <li
                      key={group}
                      className="rounded-control bg-white py-2 text-center text-sm font-bold text-brand-700 shadow-clay-sm"
                    >
                      {group}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
