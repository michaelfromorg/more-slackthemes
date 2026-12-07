import { describe, expect, it } from "vitest";
import { parseThemeRow } from "./notion-rows.mjs";

const text = (value) => ({ rich_text: value ? [{ plain_text: value }] : [] });

function buildPage(overrides = {}) {
  return {
    properties: {
      "Theme Name": { title: [{ plain_text: "Christmas" }] },
      "System Navigation": text("#1B5E48"),
      "Selected Items": text("#db2e3f"),
      "Presence Indication": text("#F2C14E"),
      Notifications: text("#DB2E3F"),
      "Window Gradient": { checkbox: false },
      "Darker Sidebars": { checkbox: true },
      "Submitter Name": text("paracycle"),
      "Submitter Link": { url: "https://github.com/paracycle/slackthemes" },
      Tags: { multi_select: [{ name: "paracycle" }] },
      ...overrides,
    },
  };
}

describe("parseThemeRow", () => {
  it("maps a valid row to a theme", () => {
    expect(parseThemeRow(buildPage())).toEqual({
      theme: {
        name: "Christmas",
        systemNavigation: "#1B5E48",
        selectedItems: "#db2e3f",
        presenceIndication: "#F2C14E",
        notifications: "#DB2E3F",
        windowGradient: false,
        darkerSidebars: true,
        submitterName: "paracycle",
        submitterLink: "https://github.com/paracycle/slackthemes",
        tags: ["paracycle"],
      },
    });
  });

  it("trims whitespace around a pasted color", () => {
    const row = parseThemeRow(buildPage({ "Selected Items": text(" #db2e3f ") }));

    expect(row.theme.selectedItems).toBe("#db2e3f");
  });

  it("skips a row with a color that isn't a 6-digit hex", () => {
    const row = parseThemeRow(buildPage({ Notifications: text("red") }));

    expect(row).toEqual({
      skipped: '"Christmas" has an invalid Notifications color: "red"',
    });
  });

  it("skips a row with an empty color", () => {
    const row = parseThemeRow(buildPage({ "System Navigation": text("") }));

    expect(row).toEqual({
      skipped: '"Christmas" has an invalid System Navigation color: ""',
    });
  });

  it("skips a row without a name", () => {
    const row = parseThemeRow(buildPage({ "Theme Name": { title: [] } }));

    expect(row).toEqual({ skipped: "missing a theme name" });
  });
});
