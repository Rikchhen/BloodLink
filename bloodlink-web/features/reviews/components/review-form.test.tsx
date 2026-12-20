import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReviewForm } from "./review-form";
import { api } from "@/shared/api/client";

describe("ReviewForm", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("refuses to submit without a star rating, and says why", async () => {
    const user = userEvent.setup();
    const rate = vi.spyOn(api, "rateParticipant");
    const onDone = vi.fn();

    render(
      <ReviewForm requestId="r1" subjectId="d1" subjectName="Aarav" onDone={onDone} />,
    );

    await user.click(screen.getByRole("button", { name: /post review/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /choose a star rating/i,
    );
    expect(rate).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("submits the stars and comment, then reports done", async () => {
    const user = userEvent.setup();
    const rate = vi.spyOn(api, "rateParticipant").mockResolvedValue(undefined);
    const onDone = vi.fn();

    render(
      <ReviewForm requestId="r1" subjectId="d1" subjectName="Aarav" onDone={onDone} />,
    );

    await user.click(screen.getByRole("radio", { name: /5 stars/i }));
    await user.type(screen.getByLabelText(/add a comment/i), "Arrived quickly.");
    await user.click(screen.getByRole("button", { name: /post review/i }));

    expect(rate).toHaveBeenCalledWith("r1", "d1", {
      stars: 5,
      comment: "Arrived quickly.",
    });
    expect(onDone).toHaveBeenCalled();
  });

  it("surfaces a rejected review instead of failing silently", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "rateParticipant").mockRejectedValue(
      Object.assign(new Error("You have already reviewed this donation."), {
        name: "ApiError",
      }),
    );
    const onDone = vi.fn();

    render(
      <ReviewForm requestId="r1" subjectId="d1" subjectName="Aarav" onDone={onDone} />,
    );

    await user.click(screen.getByRole("radio", { name: /4 stars/i }));
    await user.click(screen.getByRole("button", { name: /post review/i }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("counts down the remaining characters", async () => {
    const user = userEvent.setup();
    render(<ReviewForm requestId="r1" subjectId="d1" subjectName="Aarav" onDone={vi.fn()} />);

    expect(screen.getByText(/500 characters left/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/add a comment/i), "Great");
    expect(screen.getByText(/495 characters left/i)).toBeInTheDocument();
  });
});
