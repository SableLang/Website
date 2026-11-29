# Sable website

The website for the Sable programming language: a landing page and _The Sable Programming Language_, the book at
`/docs`. Angular 22, Tailwind CSS 4 and [xUI](https://xuijs.org), prerendered to static HTML at build time (no server).
It follows the Cathode website's design — a black stage, gradient display headlines, translucent glass cards — lit by
the same one accent colour, Cathode's electric blue. Code is coloured as on the Vixen site: xUI's token colours on its
default dark theme.

## Develop

```bash
pnpm install
pnpm start
```

`pnpm build` prerenders every route into `dist/website/browser`, ready for any static host, and writes `404.html` and
`sitemap.xml` (`tools/postbuild.mjs`). `pnpm format` uses the same Prettier settings as the Cathode website.

## Deploy (Cloudflare Workers)

The site is `https://sable.rikarin.io`. `wrangler.jsonc` deploys the prerendered pages as a Worker with static assets
only (no Worker code), and attaches that address to it as a custom domain (`rikarin.io` must be a zone in the same
Cloudflare account). Unknown paths get `404.html` with a real 404 status.

To connect the repository from the Cloudflare dashboard: **Workers & Pages → Create → Import a repository**, pick the
repository, then set

| Setting        | Value                 |
| -------------- | --------------------- |
| Root directory | `/`                   |
| Build command  | `pnpm build`          |
| Deploy command | `npx wrangler deploy` |

The project name in the dashboard must match `name` in `wrangler.jsonc` (`sable-website`). Every push to the
production branch then builds and deploys; other branches get preview URLs.

From a terminal instead: `pnpm exec wrangler login` once, then `pnpm deploy`. `pnpm preview` serves the build locally
the way Cloudflare does.

## The book

The book is laid out the way _The Swift Programming Language_ is:

- **Welcome to Sable** — about the language, getting started, and a tour of all of it.
- **Language Guide** — the language one idea at a time; each chapter uses only what came before it.
- **Language Reference** — every part of the language stated completely, ending with the grammar.

Each chapter is Markdown, `src/app/docs/book/<slug>.md`, listed in reading order with its title and description in
`src/app/docs/book/chapters.ts`. The sidebar, the contents page and previous/next links all follow that list exactly;
nothing is sorted. `docs/WRITING.md` is the style guide for chapters: where the facts come from (the language
repository's `spec/` and `docs/`), the voice, and the Markdown conventions.

`pnpm build` and `pnpm start` first run `tools/docs-index.mjs`, which writes two files that are not committed:
`content.generated.ts`, an import of every chapter that exists (a chapter not written yet leaves a gap rather than
breaking the build), and `search.generated.ts`, the headings of every chapter for the header's search (so search does
not carry the whole book to every page). After adding a chapter while `pnpm start` is running, run
`node tools/docs-index.mjs`.

In Markdown:

- link other chapters as `/docs/<slug>` and sections as `/docs/<slug>#<heading-id>`;
- tag code fences `sable`, `bash`, `text` (program output and diagnostics), `ebnf` or `json`;
- start a quote with `**Note:**`, `**Tip:**` or `**Warning:**` for a callout.

A page is rendered (`src/app/docs/markdown.ts`) into a run of blocks: prose, code fences as `xui-code-block` with a
copy button, and callouts as `xui-callout`. Sable is highlighted by `src/app/code/highlight.ts`, a small tokeniser
that runs at prerender and in the browser alike; its colours are the `tk-*` classes in `src/styles.css`.

## Site

- `src/app/content.ts`: everything the landing page lists and its code samples. Keep them in step with the language.
- `src/app/site.ts`: the site's address and outbound links. `public/robots.txt` and the custom domain in
  `wrangler.jsonc` repeat `SITE_URL`, so change all three together.
- `src/styles.css`: the stage's colours, xUI's tokens retuned for it, the glass surfaces, and the prose and code styles.
- `public/icon.png` and `public/logo.svg` are the VS Code extension's icons (`editors/vscode/images` in the language
  repository).
