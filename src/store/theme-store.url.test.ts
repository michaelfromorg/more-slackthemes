// @vitest-environment jsdom
import { themes } from "@/data/themes";
import { processTheme } from "@/lib/theme-utils";
import { describe, expect, it } from "vitest";
import useThemeStore from "./theme-store";

// These cover the store's URL syncing, which only runs in a browser.

describe("setCurrentTheme", () => {
  it("links a catalog theme with ?theme=", () => {
    window.history.replaceState({}, "", "/");
    const christmas = themes.find((t) => t.slug === "christmas")!;

    useThemeStore.getState().setCurrentTheme(christmas);

    expect(window.location.search).toBe("?theme=christmas");
  });

  it("drops ?theme= for a generated theme, which no link can load", () => {
    window.history.replaceState({}, "", "/?theme=christmas");
    const generated = processTheme({
      name: "Generated Theme",
      systemNavigation: "#1A1D21",
      selectedItems: "#1164A3",
      presenceIndication: "#2BAC76",
      notifications: "#CD2553",
      windowGradient: false,
      darkerSidebars: false,
      tags: ["generated"],
    });

    useThemeStore.getState().setCurrentTheme(generated);

    expect(window.location.search).toBe("");
  });
});

describe("setActiveTag", () => {
  it("adds ?tag= for a channel", () => {
    window.history.replaceState({}, "", "/");

    useThemeStore.getState().setActiveTag("holiday");

    expect(window.location.search).toBe("?tag=holiday");
  });

  it("removes ?tag= for #general", () => {
    window.history.replaceState({}, "", "/?tag=holiday");

    useThemeStore.getState().setActiveTag("general");

    expect(window.location.search).toBe("");
  });
});

describe("initializeFromUrl", () => {
  it("themes the chrome from a /themes/<slug> page", () => {
    window.history.replaceState({}, "", "/themes/thanksgiving");

    useThemeStore.getState().initializeFromUrl();

    expect(useThemeStore.getState().currentTheme.slug).toBe("thanksgiving");
  });

  it("applies ?tag= from the URL", () => {
    window.history.replaceState({}, "", "/?tag=nba");

    useThemeStore.getState().initializeFromUrl();

    expect(useThemeStore.getState().activeTag).toBe("nba");
  });
});
