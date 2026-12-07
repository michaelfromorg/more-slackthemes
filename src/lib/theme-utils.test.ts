import { RawTheme } from "@/types/theme";
import { previousSlugs } from "./slug.mjs";
import { describe, expect, it } from "vitest";
import {
  colorName,
  processTheme,
  relatedThemes,
  themeMetaDescription,
} from "./theme-utils";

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

describe("colorName", () => {
  it("names near-black as black", () => {
    expect(colorName("#0a0a0a")).toBe("black");
  });

  it("names near-white as white", () => {
    expect(colorName("#fafafa")).toBe("white");
  });

  it("names unsaturated mid tones as gray", () => {
    expect(colorName("#808080")).toBe("gray");
  });

  it("names a mid teal as teal", () => {
    expect(colorName("#16a085")).toBe("teal");
  });

  it("names Slack's aubergine as dark purple", () => {
    expect(colorName("#3F0E40")).toBe("dark purple");
  });

  it("names a dark orange as brown", () => {
    expect(colorName("#5c3a12")).toBe("brown");
  });

  it("names a pale blue as light blue", () => {
    expect(colorName("#cfe2f3")).toBe("light blue");
  });

  it("wraps hues just under 360 back to red", () => {
    expect(colorName("#9c2e33")).toBe("red");
  });
});

describe("themeMetaDescription", () => {
  it("describes the sidebar and highlight colors in words", () => {
    const theme = buildTheme({
      name: "Halloween",
      systemNavigation: "#000000",
      selectedItems: "#ffffff",
    });

    expect(themeMetaDescription(theme)).toBe(
      "The Halloween Slack theme: a black sidebar with white highlights. " +
        "Preview it live and copy the theme string to install it in seconds."
    );
  });

  it("uses 'an' before a vowel and 'matching' when both colors share a name", () => {
    const theme = buildTheme({
      name: "Citrus",
      systemNavigation: "#e67e22",
      selectedItems: "#d35400",
    });

    expect(themeMetaDescription(theme)).toBe(
      "The Citrus Slack theme: an orange sidebar with matching highlights. " +
        "Preview it live and copy the theme string to install it in seconds."
    );
  });
});

describe("relatedThemes", () => {
  it("orders untagged themes by color closeness", () => {
    const pink = buildTheme({ name: "Pink", systemNavigation: "#ff2a68", selectedItems: "#ff2a68" });
    const rose = buildTheme({ name: "Rose", systemNavigation: "#f0306a", selectedItems: "#f0306a" });
    const navy = buildTheme({ name: "Navy", systemNavigation: "#001f3f", selectedItems: "#001f3f" });
    const lime = buildTheme({ name: "Lime", systemNavigation: "#7fff00", selectedItems: "#7fff00" });

    const related = relatedThemes(pink, [lime, navy, rose, pink], 2);

    expect(related.map((t) => t.name)).toEqual(["Rose", "Navy"]);
  });

  it("puts themes sharing a distinctive tag first, capped at half the limit", () => {
    const flames = buildTheme({ name: "Flames", systemNavigation: "#c8102e", tags: ["nhl"] });
    const oilers = buildTheme({ name: "Oilers", systemNavigation: "#041e42", tags: ["nhl"] });
    const crimson = buildTheme({ name: "Crimson", systemNavigation: "#c8102f" });
    const scarlet = buildTheme({ name: "Scarlet", systemNavigation: "#ff2400" });
    const ruby = buildTheme({ name: "Ruby", systemNavigation: "#9b111e" });

    const related = relatedThemes(flames, [flames, oilers, crimson, scarlet, ruby], 2);

    expect(related.map((t) => t.name)).toEqual(["Oilers", "Crimson"]);
  });

  it("ignores a tag that most of the catalog shares", () => {
    const red = buildTheme({ name: "Red", systemNavigation: "#ff0000", selectedItems: "#ff0000", tags: ["paracycle"] });
    const blue = buildTheme({ name: "Blue", systemNavigation: "#0000ff", selectedItems: "#0000ff", tags: ["paracycle"] });
    const scarlet = buildTheme({ name: "Scarlet", systemNavigation: "#fe0101", selectedItems: "#fe0101" });

    const related = relatedThemes(red, [red, blue, scarlet], 1);

    expect(related.map((t) => t.name)).toEqual(["Scarlet"]);
  });
});

describe("slugs", () => {
  it("collapses the dashes around a spaced hyphen", () => {
    expect(buildTheme({ name: "WillowTree - Dark" }).slug).toBe("willowtree-dark");
  });

  it("drops punctuation and trims edge dashes", () => {
    expect(buildTheme({ name: "-Tokyo Night!-" }).slug).toBe("tokyo-night");
  });
});

describe("accented names", () => {
  it("strips accents instead of dropping the letter", () => {
    expect(buildTheme({ name: "Rosé Pine" }).slug).toBe("rose-pine");
  });
});

describe("previousSlugs", () => {
  it("lists the accent-dropping slug an accented theme used to have", () => {
    expect(previousSlugs("FC Bayern München")).toEqual(["fc-bayern-mnchen"]);
  });

  it("lists the triple-dash slug of a spaced hyphen", () => {
    expect(previousSlugs("WillowTree - Dark")).toEqual(["willowtree---dark"]);
  });

  it("lists the slug of a renamed theme's old name", () => {
    expect(previousSlugs("Utah Mammoth")).toEqual(["utah-hockey-club"]);
  });

  it("is empty for a theme whose slug never changed", () => {
    expect(previousSlugs("Dracula")).toEqual([]);
  });
});

describe("colorName greens", () => {
  it("names the Christmas sidebar dark green, not dark teal", () => {
    expect(colorName("#1B5E48")).toBe("dark green");
  });
});
