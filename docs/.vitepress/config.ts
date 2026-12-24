// The handbook as a site: `bun run docs` to read it while you write, `bun run
// docs:build` to build it, which fails on a link to a page that isn't there.
// The pages are docs/'s own Markdown, so they read the same on GitHub. What
// isn't the handbook (WORKING) stays out, and a link to it, or to a file
// outside docs/, goes to GitHub instead.

import { posix } from "node:path";
import { defineConfig } from "vitepress";

const REPO = "https://github.com/sixthshift/expecting";

/** Where the site is served from: a folder on GitHub Pages (.github/workflows/docs.yml sets it), the root here. */
const BASE = process.env.DOCS_BASE ?? "/";

/** In docs/, but working material rather than the handbook. */
const WORKING = ["library-critique/", "design-system/", "plan-extras.md"];

/** Where a page's Markdown link goes on the site: another page, or the file on GitHub. */
function linkTo(href: string, page: string): string {
  if (/^([a-z]+:|\/|#)/i.test(href)) return href;
  const [path = "", hash] = href.split("#");
  const target = posix.normalize(posix.join(posix.dirname(page), path));
  const anchor = hash ? `#${hash}` : "";
  const outside = target.startsWith("../");
  if (outside || WORKING.some((w) => target.startsWith(w))) {
    return `${REPO}/blob/main/${outside ? target.slice(3) : `docs/${target}`}${anchor}`;
  }
  // A folder's README is its index here.
  return `/${target.replace(/(^|\/)README\.md$/, "$1index.md")}${anchor}`;
}

/** A heading's address, as GitHub makes it, so a link to one works in both places. */
const slugify = (heading: string) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, "")
    .replace(/ /g, "-");

/**
 * VitePress says dark with a class, the app's tokens with `data-theme`
 * (theme/style.css): this keeps the second in step with the first. Inline in
 * the head, so it's there before the first paint.
 */
const THEME_SCRIPT = `(() => {
  const html = document.documentElement;
  const follow = () => html.setAttribute("data-theme", html.classList.contains("dark") ? "dark" : "light");
  follow();
  new MutationObserver(follow).observe(html, { attributes: true, attributeFilter: ["class"] });
})()`;

export default defineConfig({
  title: "Expecting",
  description: "The handbook for Expecting, a self-hosted pregnancy companion for two parents in Australia.",
  lang: "en-AU",
  base: BASE,
  cleanUrls: true,
  // Every other dead link fails the build.
  ignoreDeadLinks: "localhostLinks",
  srcExclude: WORKING.map((w) => (w.endsWith("/") ? `${w}**` : w)),
  rewrites: { "README.md": "index.md", "product/README.md": "product/index.md" },
  head: [
    ["link", { rel: "icon", href: `${BASE}icon.svg` }],
    ["script", {}, THEME_SCRIPT],
  ],
  // 9964 is the docs' port; the app's is 9966, and e2e has 9965 and 9967 up.
  vite: { server: { port: 9964, strictPort: true, host: true } },
  markdown: {
    anchor: { slugify },
    config(md) {
      md.core.ruler.push("handbook-links", (state) => {
        for (const token of state.tokens)
          for (const child of token.children ?? []) {
            const href = child.type === "link_open" ? child.attrGet("href") : null;
            if (href) child.attrSet("href", linkTo(href, state.env.relativePath));
          }
      });
    },
  },
  themeConfig: {
    logo: "/icon.svg",
    search: { provider: "local" },
    outline: [2, 3],
    socialLinks: [{ icon: "github", link: REPO }],
    nav: [
      { text: "Install", link: "/getting-started/install" },
      { text: "What each part does", link: "/product/" },
      { text: "Architecture", link: "/architecture" },
    ],
    sidebar: [
      {
        text: "Start here",
        items: [
          { text: "The handbook", link: "/" },
          { text: "Install Expecting", link: "/getting-started/install" },
          { text: "On your phones", link: "/getting-started/phone" },
        ],
      },
      {
        text: "Looking after it",
        items: [
          { text: "Back up and restore", link: "/guides/backup" },
          { text: "Updates and lockouts", link: "/guides/maintenance" },
          { text: "Connect Claude", link: "/guides/connect-claude" },
        ],
      },
      {
        text: "What each part does",
        items: [
          { text: "Overview", link: "/product/" },
          { text: "Home", link: "/product/home" },
          { text: "The Planner", link: "/product/planner" },
          { text: "The Library", link: "/product/library" },
          { text: "The Journal", link: "/product/journal" },
          { text: "The Drawer", link: "/product/drawer" },
          { text: 'The "+"', link: "/product/capture" },
          { text: "The whole pregnancy", link: "/product/timeline" },
          { text: "Emergency info", link: "/product/emergency" },
          { text: "It's time", link: "/product/its-time" },
          { text: "Extras", link: "/product/extras" },
          { text: "Something has happened", link: "/product/quiet" },
          { text: "Claude", link: "/product/mcp" },
        ],
      },
      {
        text: "Changing Expecting",
        items: [
          { text: "Why it exists", link: "/intent" },
          { text: "Development", link: "/development" },
          {
            text: "Architecture",
            link: "/architecture",
            collapsed: true,
            items: [
              { text: "Access", link: "/architecture/access" },
              { text: "Code and data flow", link: "/architecture/code" },
              { text: "Layout", link: "/architecture/layout" },
              { text: "The pillars, in code", link: "/architecture/pillars" },
              { text: "Content and tailoring", link: "/architecture/content" },
              { text: "Storage", link: "/architecture/storage" },
              { text: "Offline", link: "/architecture/offline" },
              { text: "Claude", link: "/architecture/claude" },
              { text: "Look and motion", link: "/architecture/look" },
            ],
          },
        ],
      },
    ],
  },
});
