import { Suspense } from "react";
import { DashboardShell } from "@/features/dashboard";
import { LoadingBlock } from "@/shared/components/ui/display";

/**
 * The shell reads the current URL to highlight the active tab, which is only
 * known at request time. Suspense lets Next render the fallback and stream the
 * signed-in UI in, rather than blocking the whole route.
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense
      fallback={
        <main id="main" className="flex min-h-dvh items-center justify-center">
          <LoadingBlock label="Loading your account…" />
        </main>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
