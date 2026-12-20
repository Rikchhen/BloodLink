"use client";

import { cn } from "@/shared/lib/utils";

export type TabItem<T extends string> = { value: T; label: string; count?: number };

/**
 * Accessible tab strip following the ARIA tabs pattern: arrow keys move
 * between tabs, and only the active tab is in the page tab order.
 */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.value === value);
    if (e.key === "ArrowRight") onChange(tabs[(i + 1) % tabs.length].value);
    else if (e.key === "ArrowLeft") onChange(tabs[(i - 1 + tabs.length) % tabs.length].value);
    else return;
    e.preventDefault();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="flex gap-1 overflow-x-auto rounded-control bg-cream p-1"
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            role="tab"
            type="button"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            className={cn(
              "min-h-11 flex-1 cursor-pointer whitespace-nowrap rounded-[0.6rem] px-4 text-sm font-semibold transition-colors",
              active
                ? "bg-white text-brand-700 shadow-clay-sm"
                : "text-ink-soft hover:text-brand-700",
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className={cn("ml-1.5", active ? "text-brand-500" : "text-ink-soft/70")}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
