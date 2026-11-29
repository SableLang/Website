import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BOOK, chapterBySlug, neighbours, plainText, snippet } from '../../docs/docs';
import { renderMarkdown } from '../../docs/markdown';
import { Seo } from '../../seo';
import { SITE_URL } from '../../site';
import { DocBlocks } from './doc-blocks';
import { DocsShell } from './docs-shell';
import { PrevNext } from './prev-next';

/** /docs/<slug>: one chapter of the book, its Markdown rendered at build time. */
@Component({
  selector: 'sb-docs-chapter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, DocBlocks, PrevNext, RouterLink],
  template: `
    <sb-docs-shell [here]="'/docs/' + slug()" [outline]="outline()">
      @if (chapter(); as chapter) {
        <article class="mx-auto max-w-[76ch] lg:mx-0">
          <p class="text-foreground-subtle text-sm">
            <a routerLink="/docs" class="hover:text-foreground">Docs</a>
            <span aria-hidden="true"> / </span>{{ chapter.part }}
          </p>
          <h1 class="display mt-3 text-4xl sm:text-5xl">{{ chapter.title }}</h1>
          <p class="text-foreground-muted mt-4 text-lg leading-relaxed">{{ chapter.description }}</p>

          @if (rendered(); as rendered) {
            <sb-doc-blocks class="mt-10" [blocks]="rendered.blocks" />
          } @else {
            <p class="callout callout-note mt-10">This chapter is being written. Check back soon.</p>
          }

          <sb-prev-next
            [prev]="prev() ? { title: prev()!.title, link: ['/docs', prev()!.slug] } : undefined"
            [next]="next() ? { title: next()!.title, link: ['/docs', next()!.slug] } : undefined"
          />
        </article>
      } @else {
        <div class="mx-auto max-w-[72ch] py-16 text-center lg:mx-0 lg:text-start">
          <h1 class="display text-4xl">No such chapter</h1>
          <p class="text-foreground-muted mt-4">
            The book has no chapter at this address. <a routerLink="/docs" class="underline">See the contents</a>.
          </p>
        </div>
      }
    </sb-docs-shell>
  `
})
export class DocsChapter {
  private readonly seo = inject(Seo);

  protected readonly slug = signal('');
  protected readonly chapter = computed(() => chapterBySlug(this.slug()));

  protected readonly rendered = computed(() => {
    const chapter = this.chapter();
    return chapter?.text ? renderMarkdown(chapter.text, `docs/${chapter.slug}`) : undefined;
  });

  protected readonly outline = computed(() =>
    (this.rendered()?.headings ?? []).map(heading => ({ id: heading.id, label: heading.text, level: heading.depth }))
  );

  private readonly around = computed(() =>
    neighbours(
      BOOK,
      BOOK.findIndex(chapter => chapter.slug === this.slug())
    )
  );
  protected readonly prev = computed(() => this.around().prev);
  protected readonly next = computed(() => this.around().next);

  constructor() {
    const subscription = inject(ActivatedRoute).paramMap.subscribe(params => {
      this.slug.set(params.get('slug') ?? '');
      this.describe();
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  private describe(): void {
    const chapter = this.chapter();

    if (!chapter) {
      this.seo.set({
        title: 'Not found — The Sable Programming Language',
        description: 'There is no chapter of the Sable book at this address.',
        path: `docs/${this.slug()}`,
        noindex: true
      });
      return;
    }

    const path = `docs/${chapter.slug}`;
    const description = snippet(chapter.description || plainText(chapter.text ?? ''));

    this.seo.set({
      title: `${chapter.title} — The Sable Programming Language`,
      description,
      path,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: chapter.title,
        description,
        url: `${SITE_URL}/${path}`,
        isPartOf: { '@type': 'Book', name: 'The Sable Programming Language', url: `${SITE_URL}/docs` }
      }
    });
  }
}
