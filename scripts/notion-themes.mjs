import { parseThemeRow } from "./notion-rows.mjs";

/**
 * Notion queries go to a data source inside a database, not the database
 * itself. The Theme Suggestions database has one; if a second is ever added,
 * stop instead of publishing whichever comes first.
 */
async function getOnlyDataSourceId(notion, databaseId) {
  const database = await notion.databases.retrieve({ database_id: databaseId });
  if (database.data_sources.length !== 1) {
    throw new Error(
      `Expected 1 data source in the database, found ${database.data_sources.length}`
    );
  }
  return database.data_sources[0].id;
}

/** Fetches every approved theme, sorted by name. */
export async function fetchAllThemes(notion, databaseId) {
  const dataSourceId = await getOnlyDataSourceId(notion, databaseId);

  const allThemes = [];
  let startCursor = undefined;
  let hasMore = true;

  while (hasMore) {
    const response = await notion.dataSources.query({
      data_source_id: dataSourceId,
      start_cursor: startCursor,
      page_size: 100, // Maximum allowed by Notion
      sorts: [{ property: "Theme Name", direction: "ascending" }],
      // The suggestion form is public: only publish rows marked Approved.
      filter: { property: "Status", status: { equals: "Approved" } },
    });

    const themes = [];
    for (const page of response.results) {
      const row = parseThemeRow(page);
      if (row.theme) themes.push(row.theme);
      else console.warn(`Skipping ${page.url}: ${row.skipped}`);
    }

    allThemes.push(...themes);

    hasMore = response.has_more;
    startCursor = response.next_cursor;

    console.log(`Fetched ${themes.length} themes (total: ${allThemes.length})`);
  }

  return allThemes;
}
