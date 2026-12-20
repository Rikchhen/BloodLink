import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LocationPrompt } from "./location-prompt";

describe("LocationPrompt", () => {
  const noop = () => {};

  it("asks before requesting, and explains where the location goes", () => {
    render(<LocationPrompt status="idle" onRequest={noop} onClear={noop} />);
    expect(screen.getByText(/never sent to us/i)).toBeInTheDocument();
  });

  it("only requests location when the user asks", async () => {
    const user = userEvent.setup();
    const onRequest = vi.fn();
    render(<LocationPrompt status="idle" onRequest={onRequest} onClear={noop} />);

    expect(onRequest).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: /use my location/i }));
    expect(onRequest).toHaveBeenCalledOnce();
  });

  it("offers a way back out once granted", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<LocationPrompt status="granted" onRequest={noop} onClear={onClear} />);

    await user.click(screen.getByRole("button", { name: /stop using my location/i }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("explains how to recover when blocked, rather than nagging", () => {
    render(<LocationPrompt status="denied" onRequest={noop} onClear={noop} />);
    expect(screen.getByText(/site settings/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /use my location/i })).toBeNull();
  });

  it("renders nothing when the browser has no geolocation", () => {
    const { container } = render(
      <LocationPrompt status="unavailable" onRequest={noop} onClear={noop} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
