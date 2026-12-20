import Image from "next/image";
import Link from "next/link";
import { navLinks, supportLinks } from "@/shared/config/navigation";

/**
 * Deliberately a constant rather than `new Date()`. Reading the clock while
 * prerendering forces the whole page to render per-request, which is a poor
 * trade for a copyright line. Bump this when the year rolls over.
 */
const COPYRIGHT_YEAR = 2026;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-cream">
      <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-control">
              <Image
                src="/bloodlink-logo.png"
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 object-contain"
              />
              <span className="text-lg font-extrabold tracking-tight text-brand-700">
                Blood Link
              </span>
            </Link>
            <p className="mt-4 leading-relaxed text-ink-soft">
              Connecting blood donors, recipients and hospitals — so the right donor is
              found before time runs out.
            </p>
          </div>

          <nav aria-label="Footer" className="flex gap-12">
            <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-ink">
              Explore
            </h2>
            {/* No extra gap: each link already carries a 44px touch height. */}
            <ul className="mt-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center rounded-control text-ink-soft transition-colors hover:text-brand-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-ink">
                Support
              </h2>
              <ul className="mt-2">
                {supportLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center whitespace-nowrap rounded-control text-ink-soft transition-colors hover:text-brand-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-7 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {COPYRIGHT_YEAR} Blood Link. All rights reserved.</p>
          <p>
            In an emergency, always contact your hospital or local blood bank directly.
          </p>
        </div>
      </div>
    </footer>
  );
}
