// Turns Notion "Theme Suggestions" rows into RawTheme objects for themes.json.
// The suggestion form is public and doesn't validate input, so a row that
// would break the build (missing name, non-hex color) is dropped, not
// published.

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const COLOR_FIELDS = {
  systemNavigation: "System Navigation",
  selectedItems: "Selected Items",
  presenceIndication: "Presence Indication",
  notifications: "Notifications",
};

const plainText = (property) =>
  (property?.title ?? property?.rich_text ?? [])
    .map((part) => part.plain_text)
    .join("")
    .trim();

/**
 * @returns {{ theme: object } | { skipped: string }}
 */
export function parseThemeRow(page) {
  const props = page.properties;
  const name = plainText(props["Theme Name"]);
  if (!name) return { skipped: "missing a theme name" };

  const colors = {};
  for (const [key, label] of Object.entries(COLOR_FIELDS)) {
    const value = plainText(props[label]);
    if (!HEX_COLOR.test(value)) {
      return { skipped: `"${name}" has an invalid ${label} color: "${value}"` };
    }
    colors[key] = value;
  }

  return {
    theme: {
      name,
      ...colors,
      windowGradient: props["Window Gradient"]?.checkbox ?? false,
      darkerSidebars: props["Darker Sidebars"]?.checkbox ?? false,
      submitterName: plainText(props["Submitter Name"]),
      submitterLink: props["Submitter Link"]?.url || "",
      tags: (props["Tags"]?.multi_select ?? []).map((tag) => tag.name),
    },
  };
}
