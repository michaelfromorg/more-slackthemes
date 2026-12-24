// components/themes/ThemeGridMobile.tsx
import { RadioGroup } from "@/components/ui/radio-group";
import { useThemeAnalytics } from "@/hooks/useThemeAnalytics";
import useThemeStore from "@/store/theme-store";
import { useEffect, useState } from "react";
import { List } from "react-window";
import { GRID_GAP, ROW_HEIGHT, ThemeGridRow } from "./ThemeGridRow";

export function ThemeGridMobile() {
  const { trackThemeView } = useThemeAnalytics();
  const {
    filteredThemes,
    currentTheme,
    setCurrentTheme,
    setActiveTag,
    searchQuery,
  } = useThemeStore();

  const [containerWidth, setContainerWidth] = useState(0);
  const [columnCount, setColumnCount] = useState(1);
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);

  // Update column count based on screen size
  useEffect(() => {
    if (!containerRef) return;

    const updateLayout = () => {
      const width = containerRef.offsetWidth - 32; // Account for padding
      setContainerWidth(width);

      // Determine column count based on container width
      if (width < 600) setColumnCount(1);
      else if (width < 900) setColumnCount(2);
      else setColumnCount(3);
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(containerRef);
    return () => observer.disconnect();
  }, [containerRef]);

  if (filteredThemes.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        No themes found matching {`"`}
        {searchQuery}
        {`"`}
      </div>
    );
  }

  const rowCount = Math.ceil(filteredThemes.length / columnCount);
  const columnWidth =
    (containerWidth - GRID_GAP * (columnCount - 1)) / columnCount;

  return (
    <div ref={setContainerRef} className="px-4 h-full overflow-hidden">
      <RadioGroup
        value={currentTheme.slug}
        onValueChange={(value) => {
          const theme = filteredThemes.find((t) => t.slug === value);
          if (theme) {
            setCurrentTheme(theme);
            trackThemeView(theme);
          }
        }}
      >
        {containerWidth > 0 && (
          <List
            rowComponent={ThemeGridRow}
            rowCount={rowCount}
            rowHeight={ROW_HEIGHT}
            rowProps={{
              themes: filteredThemes,
              setActiveTag,
              columnWidth,
              columnCount,
            }}
            style={{
              height: window.innerHeight - 200, // Adjust based on your header/footer height
              width: containerWidth,
            }}
          />
        )}
      </RadioGroup>
    </div>
  );
}
