// lib/theme-utils.ts
import { InferredColors, RawTheme, Theme } from "@/types/theme";
import chroma from "chroma-js";

/**
 * Creates a URL-friendly slug from a theme name
 */
export function createSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

/**
 * Infers necessary colors from base Slack theme colors
 */
export function inferColors(
  systemNavigation: string,
  selectedItems: string
): InferredColors {
  return {
    // Text colors - use white or black based on contrast
    systemNavigationText:
      chroma.contrast(systemNavigation, "white") > 4.5 ? "#FFFFFF" : "#000000",
    selectedItemsText:
      chroma.contrast(selectedItems, "white") > 4.5 ? "#FFFFFF" : "#000000",

    // Sidebar states
    sidebarHover: chroma(systemNavigation).brighten(0.2).hex(),
    sidebarActive: chroma(systemNavigation).darken(0.1).hex(),
  };
}

/**
 * Creates gradient colors between two given colors
 */
export function createGradient(
  color1: string,
  color2: string
): {
  start: string;
  end: string;
} {
  return {
    start: chroma(color1).hex(),
    end: chroma(color2).hex(),
  };
}

/**
 * Processes a raw theme from CSV into our application format
 */
export function processTheme(rawTheme: RawTheme): Theme {
  const inferred = inferColors(
    rawTheme.systemNavigation,
    rawTheme.selectedItems
  );

  // Add gradient colors if enabled
  if (rawTheme.windowGradient) {
    const gradient = createGradient(
      rawTheme.systemNavigation,
      rawTheme.selectedItems
    );
    inferred.gradientStart = gradient.start;
    inferred.gradientEnd = gradient.end;
  }

  return {
    name: rawTheme.name,
    slug: createSlug(rawTheme.name),
    colors: {
      systemNavigation: rawTheme.systemNavigation,
      selectedItems: rawTheme.selectedItems,
      presenceIndication: rawTheme.presenceIndication,
      notifications: rawTheme.notifications,
      inferred,
    },
    windowGradient: rawTheme.windowGradient,
    darkerSidebars: rawTheme.darkerSidebars,
    submitter: rawTheme.submitterName
      ? {
          name: rawTheme.submitterName,
          link: rawTheme.submitterLink,
        }
      : undefined,
    tags: rawTheme.tags ? rawTheme.tags.map((tag) => tag.trim()) : [],
  };
}

/**
 * Builds a plain-language, crawlable description of a theme's colors.
 * Used for SEO content and structured data so search engines can index
 * each theme by name and palette.
 */
export function describeTheme(theme: Theme): string {
  const { systemNavigation, selectedItems, presenceIndication, notifications } =
    theme.colors;
  let description =
    `${theme.name} is a Slack theme with a ${systemNavigation} sidebar, ` +
    `${selectedItems} active item highlight, ` +
    `${presenceIndication} presence indicator, ` +
    `and ${notifications} notification badge.`;
  if (theme.windowGradient) {
    description += " Features a window gradient.";
  }
  if (theme.submitter) {
    description += ` Submitted by ${theme.submitter.name}.`;
  }
  return description;
}

const HUE_NAMES: [maxHue: number, name: string][] = [
  [15, "red"],
  [40, "orange"],
  [65, "yellow"],
  [150, "green"],
  [190, "teal"],
  [250, "blue"],
  [275, "indigo"],
  [320, "purple"],
  [345, "pink"],
  [360, "red"],
];

/**
 * Names a color in plain words (e.g. "dark teal") so descriptions read like
 * something a person would search for, rather than a list of hex codes.
 */
export function colorName(hex: string): string {
  const [hue, saturation, lightness] = chroma(hex).hsl();
  if (lightness < 0.12) return "black";
  if (lightness > 0.93) return "white";
  if (Number.isNaN(hue) || saturation < 0.12) {
    if (lightness < 0.35) return "charcoal";
    return lightness < 0.7 ? "gray" : "light gray";
  }

  const base = HUE_NAMES.find(([maxHue]) => hue < maxHue)?.[1] ?? "red";
  if (base === "orange" && lightness < 0.35) return "brown";
  if (lightness < 0.3) return `dark ${base}`;
  if (lightness > 0.75) return `light ${base}`;
  return base;
}

function withArticle(phrase: string): string {
  return /^[aeiou]/i.test(phrase) ? `an ${phrase}` : `a ${phrase}`;
}

/**
 * A short, human pitch for a theme, sized for a search-result snippet
 * (~160 chars). Search Console showed hex-only descriptions getting low
 * click-through; describeTheme keeps the exact hex values for the page body.
 */
export function themeMetaDescription(theme: Theme): string {
  const sidebar = colorName(theme.colors.systemNavigation);
  const accent = colorName(theme.colors.selectedItems);
  const look =
    sidebar === accent
      ? `${withArticle(sidebar)} sidebar with matching highlights`
      : `${withArticle(sidebar)} sidebar with ${accent} highlights`;
  return (
    `The ${theme.name} Slack theme: ${look}. ` +
    `Preview it live and copy the theme string to install it in seconds.`
  );
}

function colorDistance(a: Theme, b: Theme): number {
  // CIEDE2000 with the standard 1/1/1 weights (the typings require them).
  const deltaE = (x: string, y: string) => chroma.deltaE(x, y, 1, 1, 1);
  return (
    deltaE(a.colors.systemNavigation, b.colors.systemNavigation) +
    deltaE(a.colors.selectedItems, b.colors.selectedItems)
  );
}

/**
 * Picks themes to link from a theme's page: up to half from themes sharing a
 * distinctive tag (e.g. other NHL teams), the rest the closest by color.
 * Color proximity spreads links across the whole catalog instead of every page
 * pointing at the same alphabetical handful.
 */
export function relatedThemes(
  theme: Theme,
  catalog: Theme[],
  limit = 12
): Theme[] {
  // A tag carried by most of the catalog (like the import source) says
  // nothing about whether two themes are alike.
  const distinctiveTags = theme.tags.filter(
    (tag) =>
      catalog.filter((t) => t.tags.includes(tag)).length < catalog.length / 2
  );
  const byColor = catalog
    .filter((t) => t.slug !== theme.slug)
    .sort((a, b) => colorDistance(theme, a) - colorDistance(theme, b));

  const tagMates = byColor
    .filter((t) => t.tags.some((tag) => distinctiveTags.includes(tag)))
    .slice(0, Math.floor(limit / 2));
  const rest = byColor.filter((t) => !tagMates.includes(t));
  return [...tagMates, ...rest].slice(0, limit);
}

/**
 * Generates the theme string for Slack
 */
export function generateThemeString(theme: Theme): string {
  return `${theme.colors.systemNavigation},${theme.colors.selectedItems},${theme.colors.presenceIndication},${theme.colors.notifications}`;
}

/**
 * Mix two colors with a given ratio
 */
export function mixColors(
  color1: string,
  color2: string,
  ratio: number
): string {
  return chroma.mix(color1, color2, ratio, "rgb").hex();
}

/**
 * Add alpha channel to a color
 */
export function alphaColor(color: string, alpha: number): string {
  return chroma(color).alpha(alpha).css();
}
