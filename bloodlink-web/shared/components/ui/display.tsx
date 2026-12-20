import type { ReactNode } from "react";
import { AlertCircle, Loader2, Star } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article" | "section";
}) {
  return (
    <Tag className={cn("rounded-card bg-white p-5 shadow-clay-sm ring-1 ring-line", className)}>
      {children}
    </Tag>
  );
}

const badgeTones = {
  brand: "bg-brand-50 text-brand-700 ring-brand-100",
  neutral: "bg-cream text-ink-soft ring-line",
  success: "bg-emerald-50 text-emerald-800 ring-emerald-100",
  warning: "bg-amber-50 text-amber-900 ring-amber-100",
  danger: "bg-brand-600 text-white ring-brand-700",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Profile picture with initials fallback, matching the mobile app. */
export function Avatar({
  name,
  src,
  size = 44,
  className,
}: {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <span
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-brand-100 font-bold text-brand-700",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {src ? (
        // Avatars come from arbitrary backend hosts, so next/image is not used here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{initials || "?"}</span>
      )}
    </span>
  );
}

export function StarRating({
  value,
  count,
  className,
}: {
  value: number;
  count?: number;
  className?: string;
}) {
  const label =
    count === undefined
      ? `Rated ${value.toFixed(1)} out of 5`
      : `Rated ${value.toFixed(1)} out of 5 from ${count} ratings`;

  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-ink-soft">({count})</span>}
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2
      className={cn("size-5 animate-spin text-brand-600", className)}
      aria-hidden="true"
    />
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink-soft" role="status">
      <Spinner />
      {label}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon: Icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-card border border-dashed border-line bg-cream/60 px-6 py-14 text-center">
      {Icon && (
        <span className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-blob bg-brand-50 text-brand-600">
          <Icon className="size-6" />
        </span>
      )}
      <p className="font-bold text-ink">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-sm text-ink-soft">{description}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

/** Inline error with a retry affordance — never a dead end. */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-card bg-brand-50 p-5 ring-1 ring-brand-100 sm:flex-row sm:items-center"
    >
      <AlertCircle className="size-5 shrink-0 text-brand-700" aria-hidden="true" />
      <p className="flex-1 font-medium text-brand-800">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-11 cursor-pointer rounded-control bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          Try again
        </button>
      )}
    </div>
  );
}
