"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { api } from "@/shared/api/client";
import { ApiError, type User } from "@/shared/api/types";
import { Avatar, Spinner } from "@/shared/components/ui/display";

/**
 * Profile photo picker, matching the mobile app's tap-to-change avatar.
 *
 * The whole control is a label wrapping a file input, so it is reachable by
 * keyboard and announced properly — a click handler on the image would be
 * invisible to assistive technology.
 */
export function AvatarUpload({
  user,
  onUploaded,
}: {
  user: User;
  onUploaded: (user: User) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setError("");
    try {
      onUploaded(await api.uploadProfileImage(file));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not upload that image.");
    } finally {
      setBusy(false);
      // Clear the input so picking the same file again still fires onChange.
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <label className="group relative mx-auto block w-fit cursor-pointer rounded-full">
        <Avatar name={user.fullName} src={user.profileImageUrl} size={88} />

        <span className="absolute -bottom-1 -right-1 inline-flex size-9 items-center justify-center rounded-full bg-brand-600 text-white ring-4 ring-white transition-colors group-hover:bg-brand-700">
          {busy ? (
            <Spinner className="size-4 text-white" />
          ) : (
            <Camera className="size-4" aria-hidden="true" />
          )}
        </span>

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onPick}
          disabled={busy}
          className="sr-only"
        />
        <span className="sr-only">
          {busy ? "Uploading your photo" : "Change your profile photo"}
        </span>
      </label>

      {error ? (
        <p role="alert" className="mt-3 text-center text-sm font-medium text-brand-700">
          {error}
        </p>
      ) : (
        <p className="mt-3 text-center text-xs text-ink-soft">
          PNG, JPEG or WebP, up to 5 MB
        </p>
      )}
    </div>
  );
}
