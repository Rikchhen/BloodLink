import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  // 6.4:1 against white — passes AA for both the label and the button edge.
  primary:
    "bg-brand-600 text-white shadow-clay hover:bg-brand-700 hover:shadow-clay-lg active:scale-[0.98]",
  secondary:
    "bg-white text-brand-700 ring-1 ring-brand-200 shadow-clay-sm hover:bg-brand-50 hover:ring-brand-300 active:scale-[0.98]",
  ghost: "text-ink-soft hover:bg-brand-50 hover:text-brand-700",
};

const sizes: Record<Size, string> = {
  // min-h keeps every control at or above the 44px touch target.
  md: "min-h-11 px-5 py-2.5 text-[0.95rem]",
  lg: "min-h-13 px-7 py-3.5 text-base",
};

function classesFor(variant: Variant, size: Size, className?: string) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-control font-semibold",
    "transition-[background-color,box-shadow,transform,color] duration-200 ease-out",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
} & ComponentPropsWithoutRef<"button">;

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={classesFor(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className">;

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonLinkProps & { className?: string }) {
  return (
    <Link href={href} className={classesFor(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
