// @vitest-environment jsdom
import useThemeStore from "@/store/theme-store";
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useHomeGrid } from "./useHomeGrid";

// The router is the boundary here: whether the hook navigates, and where
// to, is the behavior under test.
const navigation = vi.hoisted(() => ({ pathname: "/", pushed: [] as string[] }));
vi.mock("next/navigation", () => ({
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: (href: string) => navigation.pushed.push(href) }),
}));

afterEach(() => {
  navigation.pushed = [];
});

describe("useHomeGrid", () => {
  it("opens the home grid filtered to a channel picked on a theme page", () => {
    navigation.pathname = "/themes/christmas";
    const { result } = renderHook(() => useHomeGrid());

    result.current.showTag("nba");

    expect(navigation.pushed).toEqual(["/?tag=nba"]);
  });

  it("filters in place on the home page", () => {
    navigation.pathname = "/";
    const { result } = renderHook(() => useHomeGrid());

    result.current.showTag("holiday");

    expect(useThemeStore.getState().activeTag).toBe("holiday");
  });

  it("takes a search typed on a theme page to the home grid", () => {
    navigation.pathname = "/themes/christmas";
    const { result } = renderHook(() => useHomeGrid());

    result.current.search("Tokyo");

    expect(navigation.pushed).toEqual(["/"]);
  });
});
