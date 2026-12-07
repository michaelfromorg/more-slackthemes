// Plain JS so the OG image script (scripts/generate-og.mjs) can import it
// directly and stay in step with the app's URLs.

/**
 * URL slug for a theme name: "WillowTree - Dark" -> "willowtree-dark",
 * "Rosé Pine" -> "rose-pine".
 * @param {string} name
 * @returns {string}
 */
export function createSlug(name) {
  return legacySlug(name.normalize("NFD").replace(/[̀-ͯ]/g, ""))
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Themes renamed in Notion, keyed by current name. Their old URLs were
// indexed, so they keep redirect pages.
const RENAMED_FROM = {
  "Utah Mammoth": ["Utah Hockey Club"],
};

/**
 * Every slug this theme was published under before its current one, so each
 * can get a redirect page. Covers renames and older slug formats.
 * @param {string} name
 * @returns {string[]}
 */
export function previousSlugs(name) {
  const current = createSlug(name);
  const names = [name, ...(RENAMED_FROM[name] ?? [])];
  const slugs = names.flatMap((n) => [legacySlug(n), createSlug(n)]);
  return [...new Set(slugs)].filter((slug) => slug !== current);
}

/**
 * The slug format used before runs of dashes were collapsed and accents were
 * stripped ("WillowTree - Dark" -> "willowtree---dark", "München" ->
 * "mnchen").
 * @param {string} name
 * @returns {string}
 */
function legacySlug(name) {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}
