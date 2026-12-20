"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { ButtonLink } from "@/shared/components/ui/button";
import { navLinks } from "@/shared/config/navigation";
import { LanguageToggle } from "@/shared/components/ui/language-toggle";
import { useT } from "@/shared/i18n/language-provider";
import { cn } from "@/shared/lib/utils";

export function SiteHeader() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile sheet on Escape so keyboard users always have an exit.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-300",
        scrolled || open
          ? "border-line bg-white/85 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 lg:px-8"
      >
        <Link href="/" className="flex items-center gap-2.5 rounded-control">
          <Image
            src="/bloodlink-logo.png"
            alt=""
            width={44}
            height={44}
            priority
            className="h-11 w-11 object-contain"
          />
          <span className="whitespace-nowrap text-lg font-extrabold tracking-tight text-brand-700">
            Blood Link
          </span>
        </Link>

        {/* Switches at lg, not md: the nav plus two actions needs more room
            than a tablet width gives before the labels start wrapping. */}
        <ul className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-11 items-center whitespace-nowrap rounded-control px-3.5 text-[0.95rem] font-medium text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                {link.key ? t(link.key) : link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-1 lg:flex">
          <LanguageToggle />
          <ButtonLink href="/login" variant="ghost" className="whitespace-nowrap">
            {t("nav.login")}
          </ButtonLink>
          <ButtonLink href="/signup" className="whitespace-nowrap">
            {t("nav.becomeDonor")}
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-control text-ink transition-colors hover:bg-brand-50 lg:hidden"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-t border-line bg-white px-5 pb-5 pt-2 lg:hidden"
      >
        <ul className="flex flex-col">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-control px-3 py-3 font-medium text-ink transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                {link.key ? t(link.key) : link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-col gap-2">
          <LanguageToggle className="w-full justify-center ring-1 ring-line" />
          <ButtonLink
            href="/signup"
            size="lg"
            className="w-full"
            onClick={() => setOpen(false)}
          >
            {t("nav.becomeDonor")}
          </ButtonLink>
          <ButtonLink
            href="/login"
            size="lg"
            variant="secondary"
            className="w-full"
            onClick={() => setOpen(false)}
          >
            {t("nav.login")}
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
