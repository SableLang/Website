/** One chapter of the book, in reading order. Its text is `book/<slug>.md`. */
export interface Chapter {
  readonly slug: string;
  readonly title: string;
  /** The part of the book it belongs to: Welcome, Language Guide or Language Reference. */
  readonly part: string;
  /** One sentence under the title, and the page's search snippet. */
  readonly description: string;
}
