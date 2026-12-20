"use client";

import { useState } from "react";
import { api } from "@/shared/api/client";
import { ApiError } from "@/shared/api/types";
import { Button } from "@/shared/components/ui/button";
import { ErrorState, Spinner } from "@/shared/components/ui/display";
import { Field, Textarea } from "@/shared/components/ui/form";
import { StarInput } from "./star-input";

const MAX_COMMENT = 500;

/**
 * Leave a star score and optional words about the other participant, after
 * a donation completes. Words are optional on purpose: insisting on them
 * costs you most of your ratings.
 */
export function ReviewForm({
  requestId,
  subjectId,
  subjectName,
  onDone,
}: {
  requestId: string;
  subjectId: string;
  subjectName: string;
  onDone: () => void;
}) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [starError, setStarError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (stars === 0) {
      setStarError("Choose a star rating first.");
      return;
    }
    setStarError("");
    setError("");
    setBusy(true);
    try {
      await api.rateParticipant(requestId, subjectId, { stars, comment });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save your review.");
    } finally {
      setBusy(false);
    }
  }

  const remaining = MAX_COMMENT - comment.length;

  return (
    <div>
      {error && (
        <div className="mb-4">
          <ErrorState message={error} />
        </div>
      )}

      <fieldset>
        <legend className="text-sm font-semibold text-ink">
          How was your experience with {subjectName}?
        </legend>
        <div className="mt-2">
          <StarInput value={stars} onChange={setStars} />
        </div>
        {starError && (
          <p role="alert" className="text-sm font-medium text-brand-700">
            {starError}
          </p>
        )}
      </fieldset>

      <div className="mt-5">
        <Field
          label="Add a comment"
          hint="Optional. What should the next person know?"
        >
          {({ id, describedBy }) => (
            <Textarea
              id={id}
              value={comment}
              maxLength={MAX_COMMENT}
              aria-describedby={describedBy}
              placeholder="Turned up on time, stayed until it was done…"
              onChange={(e) => setComment(e.target.value)}
            />
          )}
        </Field>
        <p
          aria-live="polite"
          className={
            remaining < 50
              ? "mt-1 text-right text-sm font-medium text-brand-700"
              : "mt-1 text-right text-sm text-ink-soft"
          }
        >
          {remaining} characters left
        </p>
      </div>

      <div className="mt-5 flex justify-end">
        <Button onClick={submit} disabled={busy}>
          {busy ? (
            <>
              <Spinner className="text-white" />
              Posting…
            </>
          ) : (
            "Post review"
          )}
        </Button>
      </div>
    </div>
  );
}
