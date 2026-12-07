const ARROW_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

/**
 * Whether a keydown should move the theme grid's selection. Arrows belong
 * to whatever has focus while typing (e.g. the caret in the search box),
 * with a modifier held (text selection, browser shortcuts), or inside a
 * dialog.
 */
export function movesGridSelection(event: KeyboardEvent): boolean {
  if (!ARROW_KEYS.includes(event.key)) return false;
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)
    return false;
  const target = event.target instanceof Element ? event.target : null;
  return !target?.closest(
    "input, textarea, select, [contenteditable], [role=dialog]"
  );
}
