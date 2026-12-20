"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import {
  Clock,
  Home,
  LogOut,
  Droplet,
  History,
  Search,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { useSession } from "@/features/auth";
import { LanguageToggle } from "@/shared/components/ui/language-toggle";
import { useT } from "@/shared/i18n/language-provider";
import { Avatar, LoadingBlock } from "@/shared/components/ui/display";
import { cn } from "@/shared/lib/utils";

/**
 * Five items: the two intents (donate / find a donor) each get a top-level
 * slot rather than one being a tab inside the other. Five is the ceiling for
 * a bottom bar, so labels stay short enough to read at 375px.
 */
const navItems = [
  { href: "/dashboard", key: "dash.home" as const, icon: Home },
  { href: "/dashboard/requests", key: "dash.donate" as const, icon: Droplet },
  { href: "/dashboard/find-donors", key: "dash.donors" as const, icon: Search },
  { href: "/dashboard/history", key: "dash.history" as const, icon: History },
  { href: "/dashboard/account", key: "dash.account" as const, icon: UserIcon },
];

/**
 * Signed-in frame: a sidebar on desktop and a bottom bar on mobile, mirroring
 * the mobile app's four-tab dashboard. Also guards the routes beneath it.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, loading, signOut } = useSession();
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  // The web stand-in for the splash screen: hold while the token is checked.
  if (loading) {
    return (
      <main id="main" className="flex min-h-dvh items-center justify-center">
        <LoadingBlock label="Loading your account…" />
      </main>
    );
  }

  if (!user) return null;

  // Admin is appended rather than taking a bottom-bar slot: five is the
  // ceiling there, and it is desk work most people never need.
  const items = user.isAdmin
    ? [...navItems, { href: "/dashboard/admin", key: "dash.admin" as const, icon: Shield }]
    : navItems;

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <div className="flex min-h-dvh flex-col bg-cream lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-white lg:flex lg:flex-col">
        <Link href="/" className="flex items-center gap-2.5 rounded-control px-6 py-5">
          <Image
            src="/bloodlink-logo.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
          <span className="whitespace-nowrap text-lg font-extrabold tracking-tight text-brand-700">
            Blood Link
          </span>
        </Link>

        <nav aria-label="Dashboard" className="flex-1 px-3">
          <ul className="space-y-1">
            {items.map(({ href, key, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-control px-3 font-semibold transition-colors",
                    isActive(href)
                      ? "bg-brand-600 text-white"
                      : "text-ink-soft hover:bg-brand-50 hover:text-brand-700",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {t(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={signOut}
          className="m-3 flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-3 font-semibold text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700"
        >
          <LogOut className="size-5" aria-hidden="true" />
          {t("dash.logout")}
        </button>
      </aside>

      <div className="flex flex-1 flex-col">
        {/* Top bar: greeting, current-donation shortcut, avatar */}
        <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-5 py-3 lg:px-8">
            <div className="min-w-0">
              <p className="text-sm text-ink-soft">{t("dash.welcomeBack")}</p>
              <p className="truncate font-bold text-ink">{user.fullName}</p>
            </div>

            <div className="flex items-center gap-1">
              <LanguageToggle className="hidden sm:inline-flex" />
              <Link
                href="/dashboard/donation"
                aria-label={t("dash.currentDonation")}
                title={t("dash.currentDonation")}
                className="inline-flex size-11 items-center justify-center rounded-control text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700"
              >
                <Clock className="size-5" aria-hidden="true" />
              </Link>
              <Link href="/dashboard/account" className="rounded-full">
                <Avatar name={user.fullName} src={user.profileImageUrl} size={40} />
                <span className="sr-only">Your account</span>
              </Link>
            </div>
          </div>
        </header>

        <main id="main" className="flex-1 px-5 pb-28 pt-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation — four items, labelled, 44px targets */}
      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto flex max-w-lg">
          {navItems.map(({ href, key, icon: Icon }) => (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors",
                  isActive(href) ? "text-brand-600" : "text-ink-soft",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
