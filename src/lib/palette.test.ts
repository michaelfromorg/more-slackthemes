import { themes } from "@/data/themes";
import { describe, expect, it } from "vitest";
import {
  colorsByFrequency,
  paletteFromColors,
  paletteProblems,
  repairPalette,
} from "./palette";

describe("paletteProblems", () => {
  it("passes every theme in the catalog", () => {
    const failing = themes
      .map((t) => ({ name: t.name, problems: paletteProblems(t.colors) }))
      .filter((t) => t.problems.length > 0);

    expect(failing).toEqual([]);
  });

  it("flags an online dot the same color as the sidebar", () => {
    const problems = paletteProblems({
      systemNavigation: "#1B5E48",
      selectedItems: "#DB2E3F",
      presenceIndication: "#1B5E48",
      notifications: "#DB2E3F",
    });

    expect(problems).toEqual(["Online dot blends into the sidebar"]);
  });
});

describe("repairPalette", () => {
  it("fixes a pale palette with a white badge, like the one the old generator made", () => {
    const repaired = repairPalette({
      systemNavigation: "#749D90",
      selectedItems: "#CFDDD8",
      presenceIndication: "#CDDCD7",
      notifications: "#FFFFFF",
    });

    expect(paletteProblems(repaired)).toEqual([]);
  });

  it("leaves a palette with no problems unchanged", () => {
    const christmas = {
      systemNavigation: "#1B5E48",
      selectedItems: "#DB2E3F",
      presenceIndication: "#F2C14E",
      notifications: "#DB2E3F",
    };

    expect(repairPalette(christmas)).toEqual(christmas);
  });
});

describe("paletteFromColors", () => {
  it("uses the main brand color for the sidebar, not a white background", () => {
    const palette = paletteFromColors(["#FFFFFF", "#4A154B", "#ECB22E", "#36C5F0"]);

    expect(palette.systemNavigation).toBe("#4A154B");
  });

  it("makes a readable palette from a single-color logo", () => {
    const palette = paletteFromColors(["#FF0000"]);

    expect(paletteProblems(palette)).toEqual([]);
  });
});

describe("colorsByFrequency", () => {
  it("skips transparent pixels instead of counting them as black", () => {
    const transparent = [0, 0, 0, 0];
    const purple = [74, 21, 75, 255];
    const rgba = [...transparent, ...transparent, ...transparent, ...purple];

    expect(colorsByFrequency(rgba)).toEqual(["#501050"]);
  });

  it("puts the most common color first", () => {
    const red = [224, 30, 90, 255];
    const blue = [54, 197, 240, 255];
    const rgba = [...blue, ...red, ...red];

    expect(colorsByFrequency(rgba)).toEqual(["#E02060", "#30C0F0"]);
  });
});
