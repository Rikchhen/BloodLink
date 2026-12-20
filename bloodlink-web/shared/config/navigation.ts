import type { TranslationKey } from "@/shared/i18n/translations";

export type NavLink = { href: string; label: string; key?: TranslationKey };

/** Shared by the site header and footer, so it lives outside any one feature. */
export const navLinks: NavLink[] = [
  { href: "#how-it-works", label: "How it works", key: "nav.howItWorks" },
  { href: "#features", label: "Features", key: "nav.features" },
  { href: "#why", label: "Why donate", key: "nav.whyDonate" },
  { href: "#get-started", label: "Get started", key: "nav.getStarted" },
];

/** Public reading pages, linked from the footer and from Account. */
export const supportLinks: NavLink[] = [
  { href: "/blood-compatibility", label: "Compatibility chart" },
  { href: "/help", label: "Help & support" },
  { href: "/contact", label: "Contact us" },
  { href: "/privacy", label: "Privacy policy" },
];
