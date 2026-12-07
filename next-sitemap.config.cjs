const { readFileSync } = require("node:fs");
const { join } = require("node:path");

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: "https://slack.michaeldemar.co",
  // Write into the static-export dir (out/), which is what GitHub Pages
  // deploys. The default (public/) is copied into out/ during `next build`,
  // i.e. before this runs in postbuild, so it would never reach the artifact.
  outDir: "./out",
  generateRobotsTxt: false,
  changefreq: "weekly",
  priority: 0.7,
  sitemapSize: 7000,
  exclude: ["/api/*", "/_next/*", "/static/*", "/404", "/500"],
  // Leave out the meta-refresh pages for old theme URLs (see
  // src/app/themes/[slug]/page.tsx); only their targets belong in the sitemap.
  transform: async (config, path) => {
    const html = path.startsWith("/themes/")
      ? readFileSync(join(__dirname, "out", `${path}.html`), "utf8")
      : "";
    if (html.includes('http-equiv="refresh"')) return null;
    return {
      loc: path,
      changefreq: config.changefreq,
      priority: config.priority,
      lastmod: config.autoLastmod ? new Date().toISOString() : undefined,
    };
  },
  generateIndexSitemap: false,
};
