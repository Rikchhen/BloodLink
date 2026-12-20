"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger within a group, in ms. */
  delay?: number;
  as?: ElementType;
};

/**
 * Fades content up the first time it scrolls into view.
 *
 * The visible class is written straight to the DOM node rather than held in
 * React state: this is synchronising with an external system (the element and
 * an IntersectionObserver), so it needs no re-render.
 *
 * Content is revealed immediately when the user prefers reduced motion or the
 * browser lacks IntersectionObserver, and globals.css only hides it in the
 * first place when scripting is enabled — so it can never get stranded at
 * opacity 0.
 */
export function Reveal({ children, className, delay = 0, as: Tag = "div" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const show = () => node.classList.add("is-visible");

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      show();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal=""
      className={className}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
