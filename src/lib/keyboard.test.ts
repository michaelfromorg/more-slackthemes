// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { movesGridSelection } from "./keyboard";

function pressOn(element: Element, init: KeyboardEventInit) {
  let decision: boolean | undefined;
  document.addEventListener("keydown", (e) => (decision = movesGridSelection(e)), {
    once: true,
  });
  element.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, ...init }));
  return decision;
}

describe("movesGridSelection", () => {
  it("moves the selection on an arrow pressed on the page", () => {
    document.body.innerHTML = "<main></main>";

    expect(pressOn(document.querySelector("main")!, { key: "ArrowRight" })).toBe(true);
  });

  it("leaves arrows to the search box while typing", () => {
    document.body.innerHTML = '<input type="text" />';

    expect(pressOn(document.querySelector("input")!, { key: "ArrowLeft" })).toBe(false);
  });

  it("leaves arrows to an open dialog", () => {
    document.body.innerHTML = '<div role="dialog"><button>Close</button></div>';

    expect(pressOn(document.querySelector("button")!, { key: "ArrowDown" })).toBe(false);
  });

  it("ignores arrows with a modifier held", () => {
    document.body.innerHTML = "<main></main>";

    expect(
      pressOn(document.querySelector("main")!, { key: "ArrowRight", metaKey: true })
    ).toBe(false);
  });

  it("ignores keys other than arrows", () => {
    document.body.innerHTML = "<main></main>";

    expect(pressOn(document.querySelector("main")!, { key: "Enter" })).toBe(false);
  });
});
