// lib/palette.ts
import chroma from "chroma-js";

/** The four colors Slack takes in a custom theme string. */
export interface Palette {
  systemNavigation: string;
  selectedItems: string;
  presenceIndication: string;
  notifications: string;
}

// Thresholds from the theme audit: CIEDE2000 distance below which two colors
// read as the same at sidebar size, and the WCAG AA text contrast ratio.
const MIN_SELECTED_DISTANCE = 8;
const MIN_DOT_DISTANCE = 12;
const MIN_TEXT_CONTRAST = 4.5;

const distance = (a: string, b: string) => chroma.deltaE(a, b, 1, 1, 1);
const hex = (color: chroma.Color) => color.hex().toUpperCase();

/** Contrast against whichever of white or black text reads better. */
function textContrast(background: string): number {
  return Math.max(
    chroma.contrast(background, "white"),
    chroma.contrast(background, "black"),
  );
}

/**
 * Plain-language problems that make a palette hard to use in Slack, or an
 * empty list. Every theme in the catalog passes; see palette.test.ts.
 */
export function paletteProblems(palette: Palette): string[] {
  const { systemNavigation, selectedItems, presenceIndication, notifications } =
    palette;
  const problems: string[] = [];
  if (textContrast(systemNavigation) < MIN_TEXT_CONTRAST)
    problems.push("Sidebar text is hard to read");
  if (textContrast(selectedItems) < MIN_TEXT_CONTRAST)
    problems.push("Active channel text is hard to read");
  if (distance(selectedItems, systemNavigation) < MIN_SELECTED_DISTANCE)
    problems.push("Active channel blends into the sidebar");
  if (distance(presenceIndication, systemNavigation) < MIN_DOT_DISTANCE)
    problems.push("Online dot blends into the sidebar");
  if (distance(notifications, systemNavigation) < MIN_DOT_DISTANCE)
    problems.push("Notification badge blends into the sidebar");
  return problems;
}

/** Darkens or brightens a color, least first, until `accept` passes. */
function nudge(color: string, accept: (candidate: string) => boolean): string {
  if (accept(color)) return hex(chroma(color));
  for (let step = 0.1; step <= 3; step += 0.1) {
    for (const candidate of [
      hex(chroma(color).darken(step)),
      hex(chroma(color).brighten(step)),
    ]) {
      if (accept(candidate)) return candidate;
    }
  }
  return hex(chroma(color));
}

// Slack's own accents, tried in order when a dot needs replacing.
const DOT_FALLBACKS = ["#2BAC76", "#ECB22E", "#E01E5A", "#36C5F0", "#FFFFFF"];

function visibleDot(color: string, sidebar: string): string {
  if (distance(color, sidebar) >= MIN_DOT_DISTANCE) return color;
  return (
    DOT_FALLBACKS.find((fallback) => distance(fallback, sidebar) >= 25) ??
    "#FFFFFF"
  );
}

/**
 * Adjusts a palette as little as possible so paletteProblems finds nothing:
 * nudges the sidebar and active colors' lightness until text on them is
 * readable and they stand apart, and swaps an invisible dot for a Slack
 * accent that shows up on the sidebar.
 */
export function repairPalette(palette: Palette): Palette {
  const systemNavigation = nudge(
    palette.systemNavigation,
    (c) => textContrast(c) >= MIN_TEXT_CONTRAST,
  );
  const selectedItems = nudge(
    palette.selectedItems,
    (c) =>
      textContrast(c) >= MIN_TEXT_CONTRAST &&
      distance(c, systemNavigation) >= 15,
  );
  return {
    systemNavigation,
    selectedItems,
    presenceIndication: visibleDot(
      palette.presenceIndication,
      systemNavigation,
    ),
    notifications: visibleDot(palette.notifications, systemNavigation),
  };
}

/** A color with a visible hue, as opposed to white, black or gray. */
function isColorful(color: string): boolean {
  const [, saturation, lightness] = chroma(color).hsl();
  return saturation >= 0.25 && lightness >= 0.12 && lightness <= 0.88;
}

/**
 * Builds a palette from a logo's colors, most common first. The sidebar is
 * the most common colorful one (so a logo's white or transparent
 * background doesn't become the sidebar), and the next colors that look
 * different from it fill the other slots. repairPalette then makes the
 * result readable.
 */
export function paletteFromColors(colorsByFrequency: string[]): Palette {
  const sidebar =
    colorsByFrequency.find(isColorful) ?? colorsByFrequency[0] ?? "#1A1D21";
  const others = colorsByFrequency.filter((c) => distance(c, sidebar) >= 15);
  const [selected = sidebar, ...accents] = others;
  const [presence = "#2BAC76", notification = "#E01E5A"] = accents.filter(
    (c) => distance(c, selected) >= 15,
  );
  return repairPalette({
    systemNavigation: sidebar,
    selectedItems: selected,
    presenceIndication: presence,
    notifications: notification,
  });
}

/**
 * Counts an image's colors from canvas RGBA data, most common first.
 * Mostly transparent pixels are skipped (they read as black otherwise), and
 * channels are rounded to steps of 16 so anti-aliased edges count toward
 * the color they blend from instead of as hundreds of one-off shades.
 */
export function colorsByFrequency(rgba: ArrayLike<number>): string[] {
  const counts = new Map<string, number>();
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue;
    const round = (channel: number) =>
      Math.min(255, Math.round(channel / 16) * 16);
    const color = hex(
      chroma(round(rgba[i]), round(rgba[i + 1]), round(rgba[i + 2])),
    );
    counts.set(color, (counts.get(color) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([color]) => color);
}
