// Plain JS so the OG image script (scripts/generate-og.mjs) can import it
// directly and stay in step with the app's URLs.

/**
 * URL slug for a theme name: "WillowTree - Dark" -> "willowtree-dark",
 * "Rosé Pine" -> "rose-pine".
 * @param {string} name
 * @returns {string}
 */
export function createSlug(name) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Slugs that were published (and indexed) before a theme's current one,
// keyed by current name. Each gets a redirect page, so add an entry whenever
// a theme is renamed in Notion or the slug format changes.
const PREVIOUS_SLUGS = {
  // Before runs of dashes were collapsed.
  "WillowTree - Dark": ["willowtree---dark"],
  "WillowTree - Light": ["willowtree---light"],
  // Before accents were stripped (the letter was dropped).
  "FC Bayern München": ["fc-bayern-mnchen"],
  // Renamed in 2025.
  "Utah Mammoth": ["utah-hockey-club"],
};

/**
 * Slugs this theme was published under before its current one.
 * @param {string} name
 * @returns {string[]}
 */
export function previousSlugs(name) {
  return PREVIOUS_SLUGS[name] ?? [];
}
