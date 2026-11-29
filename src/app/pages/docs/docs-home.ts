import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matArrowForwardRound, matChevronRightRound } from '@ng-icons/material-icons/round';
import { PARTS } from '../../docs/docs';
import { Seo } from '../../seo';
import { SITE_URL } from '../../site';
import { DocsShell } from './docs-shell';

/** What each part of the book is for, shown above its chapters. */
const PART_NOTES: Readonly<Record<string, string>> = {
  'Welcome to Sable': 'Start here: what Sable is, how to install it, and a quick tour of the whole language.',
  'Language Guide':
    'The language one idea at a time, from constants and variables to memory, concurrency and interop. Each chapter builds on the ones before it.',
  'Language Reference':
    'Every part of the language stated completely: the lexical rules, types, expressions, statements, declarations, attributes, patterns and the grammar.'
};

/** /docs: the book's contents, in reading order. */
@Component({
  selector: 'sb-docs-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, NgIcon, RouterLink],
  providers: [provideIcons({ matArrowForwardRound, matChevronRightRound })],
  template: `
    <sb-docs-shell here="/docs">
      <div class="mx-auto max-w-5xl lg:mx-0">
        <p class="text-signal text-sm font-medium">Documentation</p>
        <h1 class="display mt-3 text-4xl sm:text-6xl">The Sable Programming Language</h1>
        <p class="text-foreground-muted mt-5 max-w-3xl text-lg leading-relaxed">
          The book about Sable: a tour to read in one sitting, a guide that teaches the language from the ground up, and
          a reference that states every rule. Read it in order, or jump to what you need.
        </p>

        <div class="mt-8 flex flex-col gap-3 sm:flex-row">
          <a routerLink="/docs/tour" class="cta">
            Take the tour
            <ng-icon name="matArrowForwardRound" size="1.25rem" />
          </a>
          <a routerLink="/docs/getting-started" class="ghost">Install Sable</a>
        </div>

        @for (part of parts; track part.name; let p = $index) {
          <section class="mt-16" [attr.aria-labelledby]="'part-' + p">
            <h2 [id]="'part-' + p" class="text-2xl font-semibold tracking-tight">{{ part.name }}</h2>
            <p class="text-foreground-muted mt-2 max-w-3xl">{{ notes[part.name] }}</p>

            <ol class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              @for (chapter of part.chapters; track chapter.slug; let i = $index) {
                <li>
                  <a
                    [routerLink]="['/docs', chapter.slug]"
                    class="card card-interactive flex h-full flex-col rounded-2xl p-5"
                    [class.opacity-60]="!chapter.text"
                  >
                    <span class="text-foreground-subtle text-xs tabular-nums">{{ p + 1 }}.{{ i + 1 }}</span>
                    <span class="mt-1 font-semibold">{{ chapter.title }}</span>
                    <span class="text-foreground-muted mt-1.5 text-sm leading-relaxed">{{ chapter.description }}</span>
                  </a>
                </li>
              }
            </ol>
          </section>
        }
      </div>
    </sb-docs-shell>
  `
})
export class DocsHome {
  protected readonly parts = PARTS;
  protected readonly notes = PART_NOTES;

  constructor() {
    inject(Seo).set({
      title: 'The Sable Programming Language — Documentation',
      description:
        'The book about Sable: a tour of the language, a guide that teaches it from the ground up, and a complete language reference.',
      path: 'docs',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Book',
        name: 'The Sable Programming Language',
        url: `${SITE_URL}/docs`
      }
    });
  }
}
