import type { ReactNode } from "react";
import { SiteHeader } from "@/shared/components/layout/site-header";
import { SiteFooter } from "@/shared/components/layout/site-footer";

/**
 * Frame for the public reading pages (privacy, help, contact): the marketing
 * header and footer around a single readable column.
 */
export function ContentPage({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro?: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1 bg-white">
        <div className="mx-auto max-w-3xl px-5 py-14 lg:px-8 lg:py-20">
          <h1 className="text-balance text-4xl font-extrabold tracking-tight text-ink">
            {title}
          </h1>
          {intro && <p className="mt-5 text-lg leading-relaxed text-ink-soft">{intro}</p>}
          {updated && (
            <p className="mt-4 text-sm text-ink-soft">Last updated {updated}</p>
          )}

          {/*
            Line length is capped by max-w-3xl so paragraphs stay in the
            readable 60-75 character range.
          */}
          <div className="prose-bloodlink mt-10">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 first:mt-0">
      <h2 className="text-xl font-extrabold tracking-tight text-ink">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}
