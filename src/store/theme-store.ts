// store/theme-store.ts
import { defaultTheme, themes as defaultThemes } from "@/data/themes";
import { Theme } from "@/types/theme";
import { create } from "zustand";

interface ThemeStore {
  themes: Theme[];
  currentTheme: Theme;
  searchQuery: string;
  activeTag: string;
  filteredThemes: Theme[];

  // Actions
  setCurrentTheme: (theme: Theme) => void;
  setSearchQuery: (query: string) => void;
  setActiveTag: (tag: string) => void;
  getCurrentThemeString: () => string;
  initializeFromUrl: () => void;
  getAllTags: () => string[];
  getTagCount: (tag: string) => number;
}

/**
 * The themes shown in the grid: those whose name contains the query (any
 * case) and that carry the tag ("general" means every theme), sorted by
 * name. Returns a new array; the catalog itself is never reordered.
 */
export function filterThemes(
  themes: Theme[],
  query: string,
  tag: string
): Theme[] {
  const needle = query.trim().toLowerCase();
  return themes
    .filter(
      (theme) =>
        theme.name.toLowerCase().includes(needle) &&
        (tag === "general" || theme.tags?.includes(tag))
    )
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

const useThemeStore = create<ThemeStore>((set, get) => ({
  themes: defaultThemes,
  currentTheme: defaultTheme,
  searchQuery: "",
  activeTag: "general",
  filteredThemes: filterThemes(defaultThemes, "", "general"),

  setCurrentTheme: (theme: Theme) => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      // A theme made by the generator isn't in the catalog, so a ?theme=
      // link to it would load the default theme instead.
      if (get().themes.some((t) => t.slug === theme.slug)) {
        url.searchParams.set("theme", theme.slug);
      } else {
        url.searchParams.delete("theme");
      }
      window.history.replaceState({}, "", url.toString());
    }
    set({ currentTheme: theme });
  },

  setActiveTag: (tag: string) => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (tag === "general") {
        url.searchParams.delete("tag");
      } else {
        url.searchParams.set("tag", tag);
      }
      window.history.replaceState({}, "", url.toString());
    }

    set((state) => ({
      activeTag: tag,
      filteredThemes: filterThemes(state.themes, state.searchQuery, tag),
    }));
  },

  // Stores the query exactly as typed, since it is also the search box's
  // value; filterThemes does the case-insensitive matching.
  setSearchQuery: (searchQuery: string) => {
    set((state) => ({
      searchQuery,
      filteredThemes: filterThemes(state.themes, searchQuery, state.activeTag),
    }));
  },

  getCurrentThemeString: () => {
    const { colors, windowGradient } = get().currentTheme;
    return [
      colors.systemNavigation,
      colors.selectedItems,
      colors.presenceIndication,
      colors.notifications,
      ...(windowGradient ? ["gradient"] : []),
    ].join(",");
  },

  initializeFromUrl: () => {
    if (typeof window === "undefined") return;

    const url = new URL(window.location.href);
    // On a /themes/<slug> detail page, theme the chrome to that theme;
    // otherwise fall back to the ?theme= query param used on the home page.
    const pathMatch = url.pathname.match(/^\/themes\/([^/]+)/);
    const themeSlug = pathMatch ? pathMatch[1] : url.searchParams.get("theme");
    const tag = url.searchParams.get("tag") || "general";

    if (themeSlug) {
      const theme = get().themes.find((t) => t.slug === themeSlug);
      if (theme) {
        set({ currentTheme: theme });
      }
    }

    get().setActiveTag(tag);
  },

  getAllTags: () => {
    const { themes } = get();
    const tagsSet = new Set<string>();
    themes.forEach((theme) => {
      theme.tags?.forEach((tag) => tagsSet.add(tag));
    });
    return Array.from(tagsSet).sort();
  },

  getTagCount: (tag: string) => {
    const { themes } = get();
    if (tag === "general") return themes.length;
    return themes.filter((theme) => theme.tags?.includes(tag)).length;
  },
}));

export default useThemeStore;
