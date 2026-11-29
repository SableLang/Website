import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matArrowForwardRound, matSearchRound } from '@ng-icons/material-icons/round';
import { XuiKbdImports } from '@xui/kbd';
import { XuiOmnibarImports } from '@xui/omnibar';
import { SEARCH, type SearchEntry } from '../docs/search';
import { REPOSITORY } from '../site';

/** The header's links, in the order a newcomer wants them. */
const LINKS = [
  { label: 'Tour', link: '/docs/tour', exact: true },
  { label: 'Guide', link: '/docs/the-basics', exact: true },
  { label: 'Reference', link: '/docs/lexical-structure', exact: true },
  { label: 'Docs', link: '/docs', exact: false }
];

@Component({
  selector: 'sb-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, NgIcon, XuiOmnibarImports, XuiKbdImports],
  providers: [provideIcons({ matArrowForwardRound, matSearchRound })],
  host: { class: 'sticky top-0 z-30 block border-b border-white/[0.06] bg-black/60 backdrop-blur-md' },
  template: `
    <div class="relative mx-auto flex h-14 max-w-[100rem] items-center gap-2 px-4 sm:px-6">
      <a routerLink="/" class="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
        <img src="icon.png" alt="" width="28" height="28" class="size-7 rounded-md" />
        Sable
      </a>

      <nav
        class="absolute start-1/2 hidden -translate-x-1/2 items-center gap-0.5 rounded-full border border-white/10 bg-white/5 p-1 lg:flex"
        aria-label="Main"
      >
        @for (item of links; track item.link) {
          <a
            class="text-foreground-muted hover:text-foreground rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-white/10"
            [routerLink]="item.link"
            routerLinkActive="text-foreground bg-white/10"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            >{{ item.label }}</a
          >
        }
      </nav>

      <div class="ms-auto flex items-center gap-1">
        <button
          type="button"
          class="text-foreground-muted hover:text-foreground flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/5 ps-2.5 pe-1.5 text-sm transition-colors hover:border-white/20"
          (click)="searching.set(true)"
          aria-label="Search the docs"
        >
          <ng-icon name="matSearchRound" size="1.05rem" />
          <span class="hidden sm:inline">Search</span>
          <kbd xuiKbd size="sm" class="hidden sm:inline-flex">⌘K</kbd>
        </button>
        <a
          class="text-foreground-muted hover:text-foreground hidden px-3 py-1.5 text-sm font-medium transition-colors sm:block"
          [href]="repository"
          rel="noreferrer noopener"
          target="_blank"
          >GitHub</a
        >
        <a routerLink="/docs/getting-started" class="buy">
          Get started
          <ng-icon name="matArrowForwardRound" size="1rem" />
        </a>
      </div>
    </div>

    <!-- Below the desktop breakpoint the pill nav has no room, so the same links run as a row of their own. -->
    <nav class="flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 pb-2 lg:hidden" aria-label="Sections">
      @for (item of links; track item.link) {
        <a
          class="text-foreground-muted hover:text-foreground shrink-0 rounded-full px-3 py-1.5 text-sm font-medium hover:bg-white/10"
          [routerLink]="item.link"
          routerLinkActive="text-foreground bg-white/10"
          [routerLinkActiveOptions]="{ exact: item.exact }"
          >{{ item.label }}</a
        >
      }
    </nav>

    <xui-omnibar
      [items]="entries"
      [itemText]="label"
      [itemGroup]="group"
      [(open)]="searching"
      placeholder="Search the Sable docs…"
      noResultsText="Nothing in the book matches that."
      (itemSelected)="go($event)"
    />
  `
})
export class SiteHeader {
  protected readonly links = LINKS;
  protected readonly repository = REPOSITORY;
  protected readonly entries = SEARCH;
  protected readonly searching = signal(false);
  private readonly router = inject(Router);

  protected readonly label = (entry: SearchEntry) => entry.label;
  protected readonly group = (entry: SearchEntry) => entry.context;

  protected go(entry: SearchEntry): void {
    this.searching.set(false);
    void this.router.navigate(['/docs', entry.slug], { fragment: entry.fragment });
  }
}
