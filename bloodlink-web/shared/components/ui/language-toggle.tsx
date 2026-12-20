"use client";

import { Languages } from "lucide-react";
import { useLanguage } from "@/shared/i18n/language-provider";
import { languageNames } from "@/shared/i18n/translations";
import { cn } from "@/shared/lib/utils";

/**
 * Switches between English and Nepali.
 *
 * The button is labelled in the language it switches TO, and always shows
 * that language's own name in its own script — someone who cannot read the
 * current language can still find their way out.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { language, toggle } = useLanguage();
  const next = language === "en" ? "ne" : "en";

  return (
    <button
      type="button"
      onClick={toggle}
      lang={next}
      aria-label={
        next === "ne" ? "नेपालीमा बदल्नुहोस् — switch to Nepali" : "Switch to English"
      }
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-control px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700",
        className,
      )}
    >
      <Languages className="size-4 shrink-0" aria-hidden="true" />
      {languageNames[next]}
    </button>
  );
}
