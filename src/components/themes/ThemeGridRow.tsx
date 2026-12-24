import { Theme } from "@/types/theme";
import type { RowComponentProps } from "react-window";
import { ThemePreview } from "./ThemePreview";

const THEME_CARD_HEIGHT = 180;
export const GRID_GAP = 16;

/** Each row includes the gap above its cards, so it also pads the list's top. */
export const ROW_HEIGHT = THEME_CARD_HEIGHT + GRID_GAP;

export interface ThemeGridRowProps {
  themes: Theme[];
  setActiveTag: (tag: string) => void;
  columnWidth: number;
  columnCount: number;
}

export function ThemeGridRow({
  ariaAttributes,
  index,
  style,
  themes,
  setActiveTag,
  columnWidth,
  columnCount,
}: RowComponentProps<ThemeGridRowProps>) {
  const startIndex = index * columnCount;
  const rowThemes = themes.slice(startIndex, startIndex + columnCount);

  return (
    <div
      {...ariaAttributes}
      style={{ ...style, display: "flex", gap: GRID_GAP, paddingTop: GRID_GAP }}
    >
      {rowThemes.map((theme) => (
        <div
          key={theme.slug}
          style={{ width: columnWidth, height: THEME_CARD_HEIGHT }}
        >
          <ThemePreview theme={theme} setActiveTag={setActiveTag} />
        </div>
      ))}
    </div>
  );
}
