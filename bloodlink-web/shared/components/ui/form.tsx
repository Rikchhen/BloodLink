"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const controlBase =
  "w-full min-h-11 rounded-control border border-line bg-white px-3.5 py-2.5 text-ink " +
  "placeholder:text-ink-soft/60 transition-colors outline-none " +
  "focus:border-brand-400 disabled:cursor-not-allowed disabled:opacity-60";

const invalidRing = "border-brand-600 bg-brand-50/40";

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: (props: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
};

/**
 * Pairs a visible label with its control and wires up error/hint text via
 * aria-describedby. Errors render next to the field, not only at the top.
 */
export function Field({ label, error, hint, required, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
        {required && (
          <span className="ml-1 text-brand-600" aria-hidden="true">
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>

      {children({ id, describedBy, invalid: Boolean(error) })}

      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-brand-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({
  invalid,
  className,
  ...props
}: { invalid?: boolean } & ComponentPropsWithoutRef<"input">) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(controlBase, invalid && invalidRing, className)}
      {...props}
    />
  );
}

export function Textarea({
  invalid,
  className,
  ...props
}: { invalid?: boolean } & ComponentPropsWithoutRef<"textarea">) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(controlBase, "min-h-24 resize-y", invalid && invalidRing, className)}
      {...props}
    />
  );
}

export function Select({
  invalid,
  className,
  children,
  ...props
}: { invalid?: boolean } & ComponentPropsWithoutRef<"select">) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(controlBase, "cursor-pointer pr-9", invalid && invalidRing, className)}
      {...props}
    >
      {children}
    </select>
  );
}

/** Radio-style segmented choice, used for "For myself / For someone else". */
export function ChoiceGroup<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
              className={cn(
                "min-h-11 cursor-pointer rounded-control px-4 text-sm font-semibold transition-colors",
                selected
                  ? "bg-brand-600 text-white"
                  : "bg-white text-ink-soft ring-1 ring-line hover:bg-brand-50",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * Password field with a show/hide toggle.
 *
 * People mistype passwords constantly, and on a phone they cannot see what
 * they typed at all. The toggle is a real button with an accessible name
 * that changes with its state, so it is usable by keyboard and screen
 * reader — not a decorative icon.
 */
export function PasswordInput({
  invalid,
  className,
  ...props
}: { invalid?: boolean } & Omit<ComponentPropsWithoutRef<"input">, "type">) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        invalid={invalid}
        className={cn("pr-12", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        // Deliberately outside the tab order after the field itself would be
        // odd; keep it reachable but never submit the form.
        className="absolute right-1 top-1/2 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-control text-ink-soft transition-colors hover:text-brand-700"
      >
        {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
      </button>
    </div>
  );
}
