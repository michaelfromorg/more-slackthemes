// Plain JS so the OG image script (scripts/generate-og.mjs) can import it
// directly and stay in step with the app's URLs.

/**
 * URL slug for a theme name: "WillowTree - Dark" -> "willowtree-dark".
 * @param {string} name
 * @returns {string}
 */
export function createSlug(name) {
  return legacySlug(name).replace(/-+/g, "-").replace(/^-|-$/g, "");
}

/**
 * The slug format used before runs of dashes were collapsed
 * ("WillowTree - Dark" -> "willowtree---dark"). Search engines indexed these,
 * so their old URLs still get a redirect page.
 * @param {string} name
 * @returns {string}
 */
export function legacySlug(name) {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}
