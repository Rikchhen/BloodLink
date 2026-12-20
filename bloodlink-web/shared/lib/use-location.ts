"use client";

import { useCallback, useEffect, useState } from "react";
import type { Coordinates } from "@/shared/api/types";

type Status = "idle" | "prompting" | "granted" | "denied" | "unavailable";

const STORAGE_KEY = "bloodlink.location";

/**
 * The viewer's location, used only to sort requests by how far away they are.
 *
 * Nothing is requested until the user asks for it: a permission prompt on
 * page load gets refused, and a refusal is sticky. The last fix is cached so
 * a refresh does not re-prompt, and it never leaves the browser.
 */
export function useLocation() {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    let cancelled = false;

    // Deferred to a microtask so no state is written synchronously inside
    // the effect body, which would cascade an extra render on every mount.
    void Promise.resolve().then(() => {
      if (cancelled) return;

      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setStatus("unavailable");
        return;
      }
      try {
        const cached = window.localStorage.getItem(STORAGE_KEY);
        if (cached) {
          setCoords(JSON.parse(cached) as Coordinates);
          setStatus("granted");
        }
      } catch {
        /* no cached fix */
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const request = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      return;
    }

    setStatus("prompting");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next: Coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setCoords(next);
        setStatus("granted");
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* not fatal — distances just won't survive a refresh */
        }
      },
      () => setStatus("denied"),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 5 * 60_000 },
    );
  }, []);

  const clear = useCallback(() => {
    setCoords(null);
    setStatus("idle");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nothing to clear */
    }
  }, []);

  return { coords, status, request, clear };
}
