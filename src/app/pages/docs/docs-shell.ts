import { NgTemplateOutlet, ViewportScroller } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  signal
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matMenuBookRound } from '@ng-icons/material-icons/round';
import { XuiTocImports } from '@xui/toc';
import { PARTS } from '../../docs/docs';
import { SiteFooter } from '../../layout/site-footer';
import { SiteHeader } from '../../layout/site-header';

/** A section of the page being read, for the "On this page" list. */
export interface OutlineItem {
  readonly id: string;
  readonly label: string;
  readonly level: number;
}

/**
 * The frame of every page of the book: the site's header and footer, the book's contents in a sticky sidebar on a wide
 * screen and in a drawer above the page on a phone, the page itself, and its own outline on the right on a wide one.
 *
 * The contents are real links in the book's reading order (docs/book/chapters.ts), never sorted: a reader goes
 * through the guide from top to bottom, as through The Swift Programming Language.
 */
@Component({
  selector: 'sb-docs-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, NgTemplateOutlet, RouterLink, RouterLinkActive, SiteHeader, SiteFooter, XuiTocImports],
  providers: [provideIcons({ matMenuBookRound })],
  host: { class: 'block min-h-svh' },
  template: `
    <sb-site-header />

    <div class="relative overflow-x-clip">
      <div class="glow pointer-events-none absolute inset-x-0 top-0 h-[28rem] opacity-50" aria-hidden="true"></div>

      <div
        class="doc-page relative mx-auto max-w-[100rem] px-4 sm:px-6 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[16rem_minmax(0,1fr)_14rem] xl:gap-12"
      >
        <aside class="hidden lg:block" aria-label="Book">
          <nav
            class="toc-scroll sticky top-26 max-h-[calc(100svh-6.5rem)] [scrollbar-width:thin] overflow-y-auto overscroll-contain py-10 pe-2 xl:top-14 xl:max-h-[calc(100svh-3.5rem)]"
          >
            <ng-container *ngTemplateOutlet="contents" />
          </nav>
        </aside>

        <div class="min-w-0">
          <details
            class="card mt-6 overflow-hidden rounded-2xl lg:hidden"
            [open]="drawerOpen()"
            (toggle)="toggled($any($event.target).open)"
          >
            <summary
              class="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium select-none [&::-webkit-details-marker]:hidden"
            >
              <ng-icon name="matMenuBookRound" size="1.125rem" class="text-signal" />
              Contents
              <span class="text-foreground-subtle ms-auto text-xs">{{ drawerOpen() ? 'Close' : 'Open' }}</span>
            </summary>
            <nav
              class="toc-scroll relative max-h-[60svh] overflow-y-auto border-t border-white/[0.06] px-4 py-4"
              aria-label="Book"
            >
              <ng-container *ngTemplateOutlet="contents" />
            </nav>
          </details>

          <main id="main" class="pt-8 pb-24 lg:pt-12">
            <ng-content />
          </main>
        </div>

        @if (outline().length) {
          <aside class="hidden xl:block" aria-label="On this page">
            <xui-toc
              class="sticky top-14 block max-h-[calc(100svh-3.5rem)] [scrollbar-width:thin] overflow-y-auto py-12"
              [entries]="outline()"
              [basePath]="here()"
              [maxLevel]="3"
            />
          </aside>
        }
      </div>
    </div>

    <sb-site-footer />

    <ng-template #contents>
      <a
        routerLink="/docs"
        class="toc-link font-medium"
        routerLinkActive="toc-active"
        [routerLinkActiveOptions]="{ exact: true }"
        >The Sable Programming Language</a
      >

      @for (part of parts; track part.name) {
        <p class="toc-heading">{{ part.name }}</p>
        <ul>
          @for (chapter of part.chapters; track chapter.slug) {
            <li>
              <a class="toc-link" [routerLink]="['/docs', chapter.slug]" routerLinkActive="toc-active">{{
                chapter.title
              }}</a>
            </li>
          }
        </ul>
      }
    </ng-template>
  `
})
export class DocsShell {
  /** The page's path ('/docs/the-basics'), so its link is revealed in the contents and its outline links to it. */
  readonly here = input('');
  readonly outline = input<readonly OutlineItem[]>([]);

  protected readonly parts = PARTS;
  protected readonly drawerOpen = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const router = inject(Router);
    const scroller = inject(ViewportScroller);
    const injector = inject(Injector);

    // The router scrolls to a fragment as it navigates, which can be before a chapter it has just loaded is on the
    // page; so once the page has rendered, the shell lands on the section itself.
    const arrive = () => {
      this.revealActive();
      const fragment = router.parseUrl(router.url).fragment;

      if (fragment) {
        scroller.scrollToAnchor(fragment);
      }
    };

    const subscription = router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.drawerOpen.set(false);
        afterNextRender(arrive, { injector });
      }
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());

    afterNextRender(arrive);
  }

  protected toggled(open: boolean): void {
    this.drawerOpen.set(open);

    if (open) {
      this.revealActive();
    }
  }

  /** Scrolls the contents so the page being read is in view, when it is not: the list is longer than a screen. */
  private revealActive(): void {
    for (const nav of this.host.nativeElement.querySelectorAll<HTMLElement>('.toc-scroll')) {
      const active = nav.querySelector<HTMLElement>(`a[href="${this.here()}"]`);

      if (active && (active.offsetTop < nav.scrollTop || active.offsetTop > nav.scrollTop + nav.clientHeight - 40)) {
        nav.scrollTop = active.offsetTop - nav.clientHeight / 3;
      }
    }
  }
}
