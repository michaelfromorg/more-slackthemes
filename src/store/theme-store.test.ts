import { processTheme } from "@/lib/theme-utils";
import { RawTheme } from "@/types/theme";
import { describe, expect, it } from "vitest";
import useThemeStore, { filterThemes } from "./theme-store";

function buildTheme(overrides: Partial<RawTheme> = {}) {
  return processTheme({
    name: "Test Theme",
    systemNavigation: "#3F0E40",
    selectedItems: "#1164A3",
    presenceIndication: "#2BAC76",
    notifications: "#CD2553",
    windowGradient: false,
    darkerSidebars: false,
    tags: [],
    ...overrides,
  });
}

describe("filterThemes", () => {
  it("matches names regardless of case", () => {
    const themes = [buildTheme({ name: "Tokyo Night" }), buildTheme({ name: "Dracula" })];

    const names = filterThemes(themes, "TOKYO", "general").map((t) => t.name);

    expect(names).toEqual(["Tokyo Night"]);
  });

  it("keeps only themes with the tag", () => {
    const themes = [
      buildTheme({ name: "Boston Celtics", tags: ["nba"] }),
      buildTheme({ name: "Boston Bruins", tags: ["nhl"] }),
    ];

    const names = filterThemes(themes, "boston", "nba").map((t) => t.name);

    expect(names).toEqual(["Boston Celtics"]);
  });

  it("sorts by name, counting digits as numbers", () => {
    const themes = [
      buildTheme({ name: "Windows XP" }),
      buildTheme({ name: "Windows 95" }),
      buildTheme({ name: "Windows 3.1" }),
    ];

    const names = filterThemes(themes, "", "general").map((t) => t.name);

    expect(names).toEqual(["Windows 3.1", "Windows 95", "Windows XP"]);
  });

  it("leaves the catalog in its original order", () => {
    const themes = [buildTheme({ name: "Zebra" }), buildTheme({ name: "Aubergine" })];

    filterThemes(themes, "", "general");

    expect(themes.map((t) => t.name)).toEqual(["Zebra", "Aubergine"]);
  });
});

describe("setSearchQuery", () => {
  it("keeps the query as typed, capitals included", () => {
    useThemeStore.getState().setSearchQuery("Tokyo");

    expect(useThemeStore.getState().searchQuery).toBe("Tokyo");
  });
});
