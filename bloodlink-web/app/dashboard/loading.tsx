import { LoadingBlock } from "@/shared/components/ui/display";

/**
 * Instant fallback for the dashboard segment. Without it, Next 16's Cache
 * Components validation complains that these routes cannot render instantly,
 * because everything under /dashboard depends on the signed-in session.
 */
export default function DashboardLoading() {
  return <LoadingBlock label="Loading…" />;
}
