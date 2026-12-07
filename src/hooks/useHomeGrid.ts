import useThemeStore from "@/store/theme-store";
import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

/**
 * Channel and search filters only act on the home page's grid. On any other
 * page (e.g. a theme's detail page) they would change nothing visible, so
 * these navigate to the home grid with the filter applied instead.
 */
export function useHomeGrid() {
  const router = useRouter();
  const onHome = usePathname() === "/";
  const { setActiveTag, setSearchQuery } = useThemeStore();

  const showTag = useCallback(
    (tag: string) => {
      if (onHome) setActiveTag(tag);
      else router.push(tag === "general" ? "/" : `/?tag=${encodeURIComponent(tag)}`);
    },
    [onHome, router, setActiveTag]
  );

  const search = useCallback(
    (query: string) => {
      // The store keeps the query across the navigation, and the home page
      // applies it when it reads the URL on arrival.
      setSearchQuery(query);
      if (!onHome && query) router.push("/");
    },
    [onHome, router, setSearchQuery]
  );

  return { showTag, search };
}
