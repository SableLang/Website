import type { XuiCodeLine } from '@xui/code-block';
import { Marked, type Token, type Tokens, type TokensList } from 'marked';
import { highlight, languageLabel, languageOf } from '../code/highlight';

/*
 * The book's Markdown, rendered as the page is built (at prerender, so the static file carries the text) into a run of
 * blocks: prose as HTML, each code fence as an xui-code-block with Sable highlighting and a copy button, and each
 * `> **Note:**` quote as an xui-callout. Headings get anchors, tables a box that scrolls on its own, and links to other
 * pages keep their site-root path so the prose directive can route them inside the app.
 */

/** A heading's HTML as plain text: tags stripped and the entities the renderer escapes decoded, `&amp;` last. */
export function headingText(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, '&');
}

/** A heading's text as an anchor id: "Ownership & moves" → "ownership-moves". */
export function slugify(text: string): string {
  return (
    headingText(text)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || 'section'
  );
}

const escapeAttribute = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export interface Heading {
  readonly id: string;
  readonly text: string;
  readonly depth: number;
}

export type Block =
  | { readonly kind: 'prose'; readonly html: string }
  | {
      readonly kind: 'code';
      readonly code: string;
      readonly language?: string;
      readonly lines: readonly XuiCodeLine[];
    }
  | {
      readonly kind: 'callout';
      readonly color: 'primary' | 'secondary' | 'warning';
      readonly title: string;
      readonly html: string;
    };

export interface Rendered {
  readonly blocks: readonly Block[];
  /** The `##` and `###` headings, for the page's own contents. */
  readonly headings: readonly Heading[];
}

const CALLOUTS = {
  Note: 'secondary',
  Tip: 'primary',
  Warning: 'warning'
} as const;

/**
 * Renders `markdown` for the page at `path` (e.g. `docs/the-basics`): heading anchors point at that page so they work
 * with the site's `<base href="/">`.
 */
export function renderMarkdown(markdown: string, path: string): Rendered {
  const headings: Heading[] = [];
  const taken = new Set<string>();

  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }: Tokens.Heading): string {
        const html = this.parser.parseInline(tokens);
        let id = slugify(html);
        for (let n = 2; taken.has(id); n++) {
          id = `${slugify(html)}-${n}`;
        }
        taken.add(id);

        if (depth === 2 || depth === 3) {
          headings.push({ id, text: headingText(html), depth });
        }

        return (
          `<h${depth} id="${id}">${html}` +
          `<a class="anchor" href="/${path}#${id}" aria-label="Link to this section">#</a></h${depth}>\n`
        );
      },

      link({ href, title, tokens }: Tokens.Link): string {
        const text = this.parser.parseInline(tokens);
        const titleAttribute = title ? ` title="${escapeAttribute(title)}"` : '';
        // A link to another page of the site stays a plain path so it also works without JavaScript.
        const internal = href.startsWith('/') && !href.startsWith('//');
        const local = href.startsWith('#') ? `/${path}${href}` : href;
        const external = internal || href.startsWith('#') ? '' : ' target="_blank" rel="noreferrer noopener"';

        return `<a href="${escapeAttribute(local)}"${titleAttribute}${external}>${text}</a>`;
      },

      // A code fence nested inside a list or a quote, which cannot be a block of its own, is still highlighted.
      code({ text, lang }: Tokens.Code): string {
        const lines = highlight(text, languageOf(lang ?? ''));
        const body = lines
          .map(line => line.map(token => `<span class="${token.class}">${escapeAttribute(token.text)}</span>`).join(''))
          .join('\n');
        return `<pre class="nested-code"><code>${body}</code></pre>\n`;
      }
    }
  });

  const tokens = marked.lexer(markdown);
  const blocks: Block[] = [];
  let run: Token[] = [];

  const prose = (list: Token[]): string => {
    const all = Object.assign(list, { links: tokens.links }) as TokensList;
    // Tables sit in a box of their own that scrolls sideways on a phone.
    return marked
      .parser(all)
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, '</table></div>');
  };

  const flush = () => {
    if (run.some(token => token.type !== 'space')) {
      blocks.push({ kind: 'prose', html: prose(run) });
    }
    run = [];
  };

  for (const token of tokens) {
    if (token.type === 'code') {
      flush();
      const language = languageOf(token.lang ?? '');
      const text = token.text.replace(/\n+$/, '');
      blocks.push({ kind: 'code', code: text, language: languageLabel(language), lines: highlight(text, language) });
      continue;
    }

    if (token.type === 'blockquote') {
      const label = token.text.match(/^\*\*(Note|Tip|Warning):\*\*\s*/);

      if (label) {
        flush();
        const name = label[1] as keyof typeof CALLOUTS;
        const body = prose(marked.lexer(token.text.slice(label[0].length)));
        blocks.push({ kind: 'callout', color: CALLOUTS[name], title: name, html: body });
        continue;
      }
    }

    run.push(token);
  }

  flush();
  return { blocks, headings };
}
