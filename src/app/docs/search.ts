import { CHAPTERS } from './book/chapters';
import { SECTIONS } from './search.generated';

/** One place the search can go: a chapter, or a section of one. */
export interface SearchEntry {
  readonly label: string;
  /** Where it is: the part for a chapter, the chapter for a section. */
  readonly context: string;
  readonly slug: string;
  readonly fragment?: string;
}

/**
 * Every chapter and every `##`/`###` section of the book, in reading order, for the header's search. The sections
 * come from search.generated.ts (written with the book's index), so this carries headings, not the book's text.
 */
export const SEARCH: readonly SearchEntry[] = CHAPTERS.flatMap(chapter => [
  { label: chapter.title, context: chapter.part, slug: chapter.slug },
  ...(SECTIONS[chapter.slug] ?? []).map(([label, fragment]) => ({
    label,
    context: chapter.title,
    slug: chapter.slug,
    fragment
  }))
]);
