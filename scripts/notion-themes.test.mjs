import { Client } from "@notionhq/client";
import { expect, it } from "vitest";
import { fetchAllThemes } from "./notion-themes.mjs";

const text = (value) => ({ rich_text: [{ plain_text: value }] });

function buildPage(name) {
  return {
    object: "page",
    url: `https://notion.test/${name}`,
    properties: {
      "Theme Name": { title: [{ plain_text: name }] },
      "System Navigation": text("#1B5E48"),
      "Selected Items": text("#DB2E3F"),
      "Presence Indication": text("#F2C14E"),
      Notifications: text("#DB2E3F"),
    },
  };
}

// The real client talking to a stand-in for Notion's HTTP API, which answers
// only the documented routes and pages through `pages` one row at a time.
function buildClient({ dataSources, pages }) {
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status });

  return new Client({
    auth: "test",
    retry: false,
    fetch: async (url, { method, body }) => {
      const route = `${method.toUpperCase()} ${new URL(url).pathname}`;
      if (route === "GET /v1/databases/db") {
        return json({ object: "database", id: "db", data_sources: dataSources });
      }
      if (route === "POST /v1/data_sources/themes/query") {
        const index = Number(JSON.parse(body).start_cursor ?? 0);
        const hasMore = index + 1 < pages.length;
        return json({
          object: "list",
          results: [pages[index]],
          has_more: hasMore,
          next_cursor: hasMore ? String(index + 1) : null,
        });
      }
      return json({ object: "error", code: "object_not_found" }, 404);
    },
  });
}

it("collects themes from every page of results", async () => {
  const notion = buildClient({
    dataSources: [{ id: "themes", name: "Theme Suggestions" }],
    pages: [buildPage("Aurora"), buildPage("Basil"), buildPage("Cocoa")],
  });

  const themes = await fetchAllThemes(notion, "db");

  expect(themes.map((theme) => theme.name)).toEqual([
    "Aurora",
    "Basil",
    "Cocoa",
  ]);
});

it("fails when the database has more than one data source", async () => {
  const notion = buildClient({
    dataSources: [
      { id: "themes", name: "Theme Suggestions" },
      { id: "other", name: "Other" },
    ],
    pages: [buildPage("Aurora")],
  });

  await expect(fetchAllThemes(notion, "db")).rejects.toThrow(
    "Expected 1 data source in the database, found 2"
  );
});
