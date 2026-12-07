// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyThemeButton } from "./CopyThemeButton";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// The clipboard is a browser boundary jsdom doesn't provide; the stub
// records what was written so the test can check it.
function stubClipboard() {
  const written: string[] = [];
  vi.stubGlobal("navigator", {
    clipboard: { writeText: async (text: string) => void written.push(text) },
  });
  return written;
}

describe("CopyThemeButton", () => {
  it("copies the theme string", async () => {
    const written = stubClipboard();
    render(<CopyThemeButton themeString="#1B5E48,#DB2E3F,#F2C14E,#DB2E3F" />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });

    expect(written).toEqual(["#1B5E48,#DB2E3F,#F2C14E,#DB2E3F"]);
  });

  it("goes back to its label two seconds after copying", async () => {
    stubClipboard();
    vi.useFakeTimers();
    render(<CopyThemeButton themeString="#1B5E48,#DB2E3F,#F2C14E,#DB2E3F" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByRole("button").textContent).toBe("Copy & open Slack");
  });
});
