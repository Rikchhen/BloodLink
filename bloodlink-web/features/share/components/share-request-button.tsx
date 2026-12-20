"use client";

import { useRef, useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { siteUrl } from "@/shared/config/site";

type State = "idle" | "copied" | "manual";

/**
 * Copies (or opens the OS share sheet for) the public link to a request.
 *
 * Blood requests already spread through WhatsApp and Facebook groups; this
 * gives people a real page to send instead of a retyped message, and every
 * share routes back into the matching flow.
 *
 * Clipboard access fails in plenty of ordinary situations — insecure origins,
 * sandboxed frames, browsers that refuse without a trusted gesture. When it
 * does, the link is shown in a selectable field. It must never be window.prompt:
 * that throws outright in sandboxed contexts, losing the link entirely.
 */
export function ShareRequestButton({ requestId }: { requestId: string }) {
  const [state, setState] = useState<State>("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const url = `${siteUrl}/r/${requestId}`;

  function showManualFallback() {
    setState("manual");
    // Pre-select the text so one keystroke copies it.
    requestAnimationFrame(() => inputRef.current?.select());
  }

  async function share() {
    const shareData = {
      title: "Blood needed. Blood Link",
      text: "Someone needs blood. If you can help, or know someone who can, please open this.",
      url,
    };

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        /* dismissed or unavailable — fall through to copying */
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
      setTimeout(() => setState("idle"), 2500);
    } catch {
      showManualFallback();
    }
  }

  if (state === "manual") {
    return (
      <div className="flex w-full flex-col gap-2">
        <label htmlFor="share-url" className="text-sm font-semibold text-ink">
          Copy this link
        </label>
        <input
          id="share-url"
          ref={inputRef}
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="min-h-11 w-full rounded-control border border-line bg-cream px-3 font-mono text-sm text-ink"
        />
      </div>
    );
  }

  return (
    <Button variant="secondary" onClick={share}>
      {state === "copied" ? (
        <>
          <Check className="size-4" aria-hidden="true" />
          Link copied
        </>
      ) : (
        <>
          <Share2 className="size-4" aria-hidden="true" />
          Share
        </>
      )}
      <span aria-live="polite" className="sr-only">
        {state === "copied" ? "Link copied to clipboard" : ""}
      </span>
    </Button>
  );
}
