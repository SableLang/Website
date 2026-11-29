import { CHAPTERS } from './book/chapters';
import { BOOK_TEXT } from './content.generated';
import type { Chapter } from './types';

/*
 * The book's data: each chapter joined with its Markdown. Computed once; the pages only read it. A chapter whose
 * Markdown is not written yet is still listed, and its page says so instead of failing.
 */

export interface BookChapter extends Chapter {
  /** The chapter's Markdown, or undefined while it is not written. */
  readonly text?: string;
}

export const BOOK: readonly BookChapter[] = CHAPTERS.map(chapter => ({
  ...chapter,
  text: BOOK_TEXT[chapter.slug]?.trim() ? BOOK_TEXT[chapter.slug] : undefined
}));

/** The book's parts, in reading order, each with its chapters in reading order: the sidebar is exactly this. */
export const PARTS: readonly { readonly name: string; readonly chapters: readonly BookChapter[] }[] = [
  ...new Set(BOOK.map(chapter => chapter.part))
].map(name => ({ name, chapters: BOOK.filter(chapter => chapter.part === name) }));

export const chapterBySlug = (slug: string) => BOOK.find(chapter => chapter.slug === slug);

/** The neighbours of item `at` in a list, for the prev/next links at the foot of a page. */
export function neighbours<T>(list: readonly T[], at: number): { prev?: T; next?: T } {
  return at < 0 ? {} : { prev: list[at - 1], next: list[at + 1] };
}

/** Markdown as plain text, for search snippets and descriptions. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^[#>|-].*$/gm, ' ')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Text cut to about 155 characters on a word boundary, for a meta description. */
export function snippet(text: string, max = 155): string {
  if (text.length <= max) {
    return text;
  }

  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}
