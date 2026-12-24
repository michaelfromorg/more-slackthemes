import { RadioGroup } from "@/components/ui/radio-group";
import { useThemeAnalytics } from "@/hooks/useThemeAnalytics";
import { movesGridSelection } from "@/lib/keyboard";
import useThemeStore from "@/store/theme-store";
import { useCallback, useEffect, useState } from "react";
import { List, useListRef } from "react-window";
import { GRID_GAP, ROW_HEIGHT, ThemeGridRow } from "./ThemeGridRow";

/** Blank space below the last row, on top of its own height. */
const LIST_BOTTOM_PADDING = 32;

export function ThemeGrid() {
  const { trackThemeView } = useThemeAnalytics();

  const {
    filteredThemes,
    currentTheme,
    setCurrentTheme,
    setActiveTag,
    searchQuery,
  } = useThemeStore();

  const [columnCount, setColumnCount] = useState(4);
  const [containerWidth, setContainerWidth] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);
  const listRef = useListRef(null);

  // Find the current theme's index in the filtered themes
  const currentIndex = filteredThemes.findIndex(
    (theme) => theme.slug === currentTheme.slug
  );

  const scrollToTheme = useCallback(
    (index: number) => {
      if (!listRef.current) return;
      const row = Math.floor(index / columnCount);
      listRef.current.scrollToRow({ index: row, align: "smart" });
    },
    [columnCount, listRef]
  );

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!movesGridSelection(e)) return;

      e.preventDefault(); // Prevent page scrolling

      let newIndex = currentIndex;
      const lastIndex = filteredThemes.length - 1;
      const isLastRow =
        Math.floor(currentIndex / columnCount) ===
        Math.floor(lastIndex / columnCount);
      // const remainingInLastRow = filteredThemes.length % columnCount || columnCount;

      switch (e.key) {
        case "ArrowLeft":
          newIndex = Math.max(0, currentIndex - 1);
          break;
        case "ArrowRight":
          // Don't go beyond the last theme
          newIndex = Math.min(lastIndex, currentIndex + 1);
          break;
        case "ArrowUp":
          // Move up one row if possible
          if (currentIndex >= columnCount) {
            newIndex = currentIndex - columnCount;
          }
          break;
        case "ArrowDown":
          // Move down one row if possible
          const nextRowIndex = currentIndex + columnCount;

          // Check if we're moving to the last row (which might be partial)
          if (isLastRow) {
            newIndex = currentIndex; // Stay in current position
          } else if (
            Math.floor(nextRowIndex / columnCount) ===
            Math.floor(lastIndex / columnCount)
          ) {
            // Moving to last row - ensure we don't exceed the actual last theme
            newIndex = Math.min(nextRowIndex, lastIndex);
          } else {
            // Normal down movement
            newIndex = nextRowIndex;
          }
          break;
      }

      if (
        newIndex !== currentIndex &&
        newIndex >= 0 &&
        newIndex < filteredThemes.length
      ) {
        setCurrentTheme(filteredThemes[newIndex]);
        scrollToTheme(newIndex);
      }
    },
    [currentIndex, columnCount, filteredThemes, setCurrentTheme, scrollToTheme]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!containerRef) return;

    const updateColumnCount = () => {
      const width = containerRef.offsetWidth - 32;
      setContainerWidth(width);
      setContainerHeight(containerRef.offsetHeight);

      if (width < 768) setColumnCount(1);
      else if (width < 1024) setColumnCount(2);
      else if (width < 1280) setColumnCount(3);
      else if (width < 1536) setColumnCount(4);
      else setColumnCount(5);
    };

    updateColumnCount();
    const observer = new ResizeObserver(updateColumnCount);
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
    <div ref={setContainerRef} className="px-4 h-full">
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
            listRef={listRef}
            rowComponent={ThemeGridRow}
            rowCount={rowCount}
            rowHeight={(index) =>
              index === rowCount - 1
                ? ROW_HEIGHT + LIST_BOTTOM_PADDING
                : ROW_HEIGHT
            }
            rowProps={{
              themes: filteredThemes,
              setActiveTag,
              columnWidth,
              columnCount,
            }}
            style={{ height: containerHeight, width: containerWidth }}
            overscanCount={5}
          />
        )}
      </RadioGroup>
    </div>
  );
}
