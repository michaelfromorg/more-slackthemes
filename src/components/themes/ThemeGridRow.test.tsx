// @vitest-environment jsdom
import { RadioGroup } from "@/components/ui/radio-group";
import { processTheme } from "@/lib/theme-utils";
import { cleanup, render, screen } from "@testing-library/react";
import { List } from "react-window";
import { afterEach, expect, it } from "vitest";
import { ROW_HEIGHT, ThemeGridRow } from "./ThemeGridRow";

afterEach(cleanup);

function buildTheme(name: string) {
  return processTheme({
    name,
    systemNavigation: "#1B5E48",
    selectedItems: "#DB2E3F",
    presenceIndication: "#F2C14E",
    notifications: "#DB2E3F",
    windowGradient: false,
    darkerSidebars: false,
  });
}

function renderList(names: string[], height: number) {
  render(
    <RadioGroup>
      <List
        rowComponent={ThemeGridRow}
        rowCount={Math.ceil(names.length / 2)}
        rowHeight={ROW_HEIGHT}
        rowProps={{
          themes: names.map(buildTheme),
          setActiveTag: () => {},
          columnWidth: 300,
          columnCount: 2,
        }}
        style={{ height }}
        overscanCount={0}
      />
    </RadioGroup>
  );
  return screen
    .getAllByRole("listitem")
    .map((row) =>
      [...row.querySelectorAll("label")].map((label) => label.textContent)
    );
}

it("splits themes into rows, leaving the last one partly filled", () => {
  const rows = renderList(["Ant", "Bee", "Cat", "Dog", "Elk"], 1000);

  expect(rows).toEqual([["Ant", "Bee"], ["Cat", "Dog"], ["Elk"]]);
});

it("renders only the rows that fit in the list", () => {
  const rows = renderList(["Ant", "Bee", "Cat", "Dog", "Elk"], 100);

  expect(rows).toEqual([["Ant", "Bee"]]);
});
