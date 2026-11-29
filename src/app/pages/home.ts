import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  matArrowForwardRound,
  matBoltRound,
  matCheckRound,
  matChevronRightRound,
  matTerminalRound
} from '@ng-icons/material-icons/round';
import { type XuiCodeTab, XuiCodeBlockImports } from '@xui/code-block';
import { highlight } from '../code/highlight';
import {
  COMMANDS,
  CONCURRENCY_POINTS,
  CONCURRENCY_SOURCE,
  EDITORS,
  ERROR_POINTS,
  ERRORS_SOURCE,
  FIGURES,
  HERO_OUTPUT,
  HERO_SOURCE,
  INSTALL_SOURCE,
  MANIFEST_SOURCE,
  MEMORY_DIAGNOSTIC,
  MEMORY_POINTS,
  MEMORY_SOURCE,
  MORE_FEATURES,
  TIERS,
  VALUE_FEATURES,
  VALUES_SOURCE
} from '../content';
import { SiteFooter } from '../layout/site-footer';
import { SiteHeader } from '../layout/site-header';
import { Seo } from '../seo';
import { REPOSITORY, SITE_NAME, SITE_URL } from '../site';

/** A sample as xui-code-block takes it: its text, and its text classified. */
const sable = (code: string) => ({ code, tokens: highlight(code, 'sable') });

@Component({
  selector: 'sb-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgIcon, SiteHeader, SiteFooter, XuiCodeBlockImports],
  providers: [
    provideIcons({
      matArrowForwardRound,
      matBoltRound,
      matCheckRound,
      matChevronRightRound,
      matTerminalRound
    })
  ],
  host: { class: 'block min-h-svh' },
  template: `
    <sb-site-header />

    <main id="main" class="overflow-x-clip">
      <!-- ---------------------------------------------------------------- hero -->
      <section class="relative">
        <div class="glow pointer-events-none absolute inset-x-0 top-0 h-[44rem]" aria-hidden="true"></div>

        <div class="relative mx-auto max-w-4xl px-4 pt-20 pb-14 text-center sm:px-6 sm:pt-28">
          <a routerLink="/docs/tour" class="pill rise" style="--i: 0">
            Pre-1.0 · open source · take the tour
            <ng-icon name="matChevronRightRound" size="1rem" class="text-foreground-muted" />
          </a>

          <h1 class="display gradient rise mt-7 text-[2.75rem] sm:text-6xl md:text-7xl" style="--i: 1">
            Expressive code. Native speed.
          </h1>

          <p class="rise text-foreground-muted mx-auto mt-6 max-w-3xl text-lg sm:text-xl" style="--i: 2">
            Sable is a systems language with a clean, readable syntax, value semantics and automatic reference counting,
            move-checked resources, and compile-time checks on how memory is used. It compiles ahead of time to native
            code through LLVM, with no garbage collector.
          </p>

          <div class="rise mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style="--i: 3">
            <a routerLink="/docs/tour" class="cta">
              Take the tour
              <ng-icon name="matArrowForwardRound" size="1.25rem" />
            </a>
            <a routerLink="/docs" class="ghost">Read the book</a>
          </div>

          <p class="rise text-foreground-subtle mt-7 text-sm" style="--i: 4">
            For macOS and Linux, with Windows in progress. One <code class="font-mono">sable</code> command builds,
            tests, formats and debugs.
          </p>
        </div>

        <div class="rise relative mx-auto max-w-4xl px-4 sm:px-6" style="--i: 5">
          <div class="card overflow-hidden p-2 sm:p-3">
            <xui-code-block [tabs]="heroTabs" />
          </div>
        </div>

        <dl class="relative mx-auto mt-4 grid max-w-6xl grid-cols-2 gap-4 px-4 sm:px-6 lg:grid-cols-4">
          @for (figure of figures; track figure.label) {
            <div class="card p-5">
              <dd class="text-3xl font-semibold tracking-tight tabular-nums">{{ figure.value }}</dd>
              <dt class="text-foreground-muted mt-1 text-sm">{{ figure.label }}</dt>
            </div>
          }
        </dl>
      </section>

      <!-- ---------------------------------------------------------------- values -->
      <section id="values" class="mx-auto max-w-[100rem] px-4 pt-24 sm:px-6 sm:pt-32">
        <div class="mx-auto max-w-3xl text-center">
          <h2 class="display gradient text-4xl sm:text-5xl md:text-6xl">Values first, objects when you need them</h2>
          <p class="text-foreground-muted mx-auto mt-5 max-w-2xl text-lg">
            Structs, unions and protocols carry most programs: values laid out inline and copied, matched exhaustively,
            and specialised by the compiler. Classes are there for the things that have identity.
          </p>
        </div>

        <div class="mx-auto mt-12 grid max-w-6xl gap-4 lg:grid-cols-[1.35fr_1fr]">
          <div class="card min-w-0 p-2 sm:p-3">
            <xui-code-block [code]="values.code" [tokens]="values.tokens" filename="values.sb" />
          </div>
          <div class="grid gap-4">
            @for (feature of valueFeatures; track feature.title) {
              <a [routerLink]="feature.link" class="card card-interactive block p-5">
                <h3 class="font-semibold">{{ feature.title }}</h3>
                <p class="text-foreground-muted mt-1.5 text-sm leading-relaxed">{{ feature.body }}</p>
              </a>
            }
          </div>
        </div>
      </section>

      <!-- ---------------------------------------------------------------- memory -->
      <section id="memory" class="relative mx-auto max-w-[100rem] px-4 pt-24 sm:px-6 sm:pt-32">
        <div class="mx-auto max-w-3xl text-center">
          <h2 class="display gradient-warm text-4xl sm:text-5xl md:text-6xl">Memory safety without a collector</h2>
          <p class="text-foreground-muted mx-auto mt-5 max-w-2xl text-lg">
            Say where memory lives — inline, in a region freed all at once, or counted — and Sable checks that nothing
            refers to it after it is gone. Most of the safety of a borrow checker, none of the lifetime syntax.
          </p>
        </div>

        <div class="mx-auto mt-12 grid max-w-6xl gap-4 md:grid-cols-3">
          @for (tier of tiers; track tier.name) {
            <div class="card p-6">
              <p class="text-signal text-xs font-semibold tracking-wider uppercase">{{ tier.tier }}</p>
              <p class="mt-2 font-mono text-2xl font-semibold">{{ tier.name }}</p>
              <p class="text-foreground-muted mt-3 text-sm leading-relaxed">{{ tier.body }}</p>
              <p class="text-foreground-subtle mt-4 text-xs">Costs {{ tier.cost }}</p>
            </div>
          }
        </div>

        <div class="mx-auto mt-4 grid max-w-6xl gap-4 lg:grid-cols-[1.35fr_1fr]">
          <div class="card min-w-0 p-2 sm:p-3">
            <xui-code-block [code]="memory.code" [tokens]="memory.tokens" filename="memory.sb" />
          </div>
          <div class="flex flex-col gap-4">
            <div class="card p-6 sm:p-7">
              <h3 class="text-lg font-semibold">What the compiler checks</h3>
              <ul class="mt-4 flex flex-col gap-3">
                @for (point of memoryPoints; track point) {
                  <li class="flex items-start gap-2.5 text-sm leading-relaxed">
                    <span class="bg-signal/15 text-signal mt-0.5 grid size-5 shrink-0 place-items-center rounded-full">
                      <ng-icon name="matCheckRound" size="0.8rem" />
                    </span>
                    {{ point }}
                  </li>
                }
              </ul>
            </div>
            <a routerLink="/docs/memory-and-ownership" class="pill self-start">
              How memory works in Sable
              <ng-icon name="matChevronRightRound" size="1rem" class="text-foreground-muted" />
            </a>
          </div>
        </div>

        <div class="mx-auto mt-4 max-w-6xl">
          <div class="card min-w-0 p-2 sm:p-3">
            <xui-code-block [code]="diagnostic.code" [tokens]="diagnostic.tokens" filename="sable check" />
          </div>
          <p class="text-foreground-subtle mt-3 text-center text-sm">
            A program that needs a lifetime annotation elsewhere gets a diagnostic that names the fix here.
          </p>
        </div>
      </section>

      <!-- ---------------------------------------------------------------- errors -->
      <section id="errors" class="mx-auto max-w-[100rem] px-4 pt-24 sm:px-6 sm:pt-32">
        <div class="mx-auto max-w-3xl text-center">
          <h2 class="display gradient text-4xl sm:text-5xl md:text-6xl">Errors in the signature</h2>
          <p class="text-foreground-muted mx-auto mt-5 max-w-2xl text-lg">
            A function says what it can throw, the caller handles exactly that, and the compiler checks that every case
            is covered.
          </p>
        </div>

        <div class="mx-auto mt-12 grid max-w-6xl gap-4 lg:grid-cols-[1fr_1.35fr]">
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            @for (point of errorPoints; track point.title) {
              <div class="card p-5">
                <h3 class="font-semibold">{{ point.title }}</h3>
                <p class="text-foreground-muted mt-1.5 text-sm leading-relaxed">{{ point.body }}</p>
              </div>
            }
          </div>
          <div class="card min-w-0 p-2 sm:p-3">
            <xui-code-block [code]="errors.code" [tokens]="errors.tokens" filename="errors.sb" />
          </div>
        </div>
      </section>

      <!-- ---------------------------------------------------------------- concurrency -->
      <section id="concurrency" class="mx-auto max-w-[100rem] px-4 pt-24 sm:px-6 sm:pt-32">
        <div class="mx-auto max-w-3xl text-center">
          <h2 class="display gradient text-4xl sm:text-5xl md:text-6xl">Structured concurrency, checked</h2>
          <p class="text-foreground-muted mx-auto mt-5 max-w-2xl text-lg">
            async and await, tasks that cannot outlive their scope, and actors that run one call at a time — with data
            races on their state a compile error.
          </p>
        </div>

        <div class="mx-auto mt-12 grid max-w-6xl gap-4 lg:grid-cols-[1.35fr_1fr]">
          <div class="card min-w-0 p-2 sm:p-3">
            <xui-code-block [code]="concurrency.code" [tokens]="concurrency.tokens" filename="service.sb" />
          </div>
          <div class="card p-6 sm:p-7">
            <ng-icon name="matBoltRound" size="1.5rem" class="text-signal" />
            <ul class="mt-4 flex flex-col gap-3">
              @for (point of concurrencyPoints; track point) {
                <li class="flex items-start gap-2.5 text-sm leading-relaxed">
                  <span class="bg-signal/15 text-signal mt-0.5 grid size-5 shrink-0 place-items-center rounded-full">
                    <ng-icon name="matCheckRound" size="0.8rem" />
                  </span>
                  {{ point }}
                </li>
              }
            </ul>
            <a routerLink="/docs/concurrency" class="pill mt-6">
              Concurrency in the guide
              <ng-icon name="matChevronRightRound" size="1rem" class="text-foreground-muted" />
            </a>
          </div>
        </div>
      </section>

      <!-- ---------------------------------------------------------------- more -->
      <section class="mx-auto max-w-[100rem] px-4 pt-24 sm:px-6 sm:pt-32" aria-labelledby="more">
        <div class="mx-auto max-w-3xl text-center">
          <h2 id="more" class="display gradient-warm text-4xl sm:text-5xl md:text-6xl">And the rest of the toolbox</h2>
        </div>

        <div class="mx-auto mt-12 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (feature of moreFeatures; track feature.title) {
            <a [routerLink]="feature.link" class="card card-interactive flex min-w-0 flex-col p-6">
              <h3 class="font-semibold">{{ feature.title }}</h3>
              <p class="text-foreground-muted mt-2 text-sm leading-relaxed">{{ feature.body }}</p>
              <div class="mt-auto pt-5">
                <code
                  class="text-signal block truncate rounded-lg border border-white/[0.06] bg-black/50 px-3 py-2 font-mono text-xs"
                  >{{ feature.code }}</code
                >
              </div>
            </a>
          }
        </div>
      </section>

      <!-- ---------------------------------------------------------------- toolchain -->
      <section id="toolchain" class="mx-auto max-w-[100rem] px-4 pt-24 sm:px-6 sm:pt-32">
        <div class="mx-auto max-w-3xl text-center">
          <h2 class="display gradient text-4xl sm:text-5xl md:text-6xl">One tool for the whole job</h2>
          <p class="text-foreground-muted mx-auto mt-5 max-w-2xl text-lg">
            <code class="font-mono">sable</code> builds, runs, tests, benchmarks, formats, lints, documents and debugs,
            manages packages and serves the language server. Its manifest is Sable too, so your editor completes it.
          </p>
        </div>

        <div class="mx-auto mt-12 grid max-w-6xl gap-4 lg:grid-cols-[1.35fr_1fr]">
          <ul class="grid gap-3 sm:grid-cols-2">
            @for (command of commands; track command.name) {
              <li class="card flex gap-3 rounded-2xl p-4">
                <ng-icon name="matTerminalRound" size="1.1rem" class="text-signal mt-0.5 shrink-0" />
                <div>
                  <p class="font-mono text-sm font-semibold">{{ command.name }}</p>
                  <p class="text-foreground-muted mt-1 text-sm leading-relaxed">{{ command.body }}</p>
                </div>
              </li>
            }
          </ul>
          <div class="flex min-w-0 flex-col gap-4">
            <div class="card min-w-0 p-2 sm:p-3">
              <xui-code-block [code]="manifest.code" [tokens]="manifest.tokens" filename="package.sb" />
            </div>
            <div class="card p-6">
              <h3 class="font-semibold">In your editor</h3>
              <p class="text-foreground-muted mt-1.5 text-sm leading-relaxed">
                Diagnostics as you type, completion, go to definition, rename, inlay hints, formatting and debugging.
              </p>
              <ul class="mt-4 flex flex-wrap gap-1.5">
                @for (editor of editors; track editor) {
                  <li class="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs">{{ editor }}</li>
                }
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- ---------------------------------------------------------------- closer -->
      <section class="relative mt-24 sm:mt-32">
        <div class="glow pointer-events-none absolute inset-x-0 top-0 h-[36rem] opacity-80" aria-hidden="true"></div>
        <div class="relative mx-auto max-w-3xl px-4 pt-20 pb-28 text-center sm:px-6">
          <h2 class="display gradient text-4xl sm:text-5xl md:text-6xl">Start with the tour</h2>
          <p class="text-foreground-muted mx-auto mt-5 max-w-xl text-lg">
            Build the toolchain from source, then read the tour in one sitting. The guide takes it from there.
          </p>
          <div class="card mx-auto mt-10 max-w-2xl p-2 text-start sm:p-3">
            <xui-code-block [code]="install.code" [tokens]="install.tokens" language="Shell" />
          </div>
          <div class="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a routerLink="/docs/tour" class="cta">
              Take the tour
              <ng-icon name="matArrowForwardRound" size="1.25rem" />
            </a>
            <a [href]="repository" class="ghost" rel="noreferrer noopener" target="_blank">View the source</a>
          </div>
        </div>
      </section>
    </main>

    <sb-site-footer />
  `
})
export class Home {
  protected readonly repository = REPOSITORY;
  protected readonly figures = FIGURES;
  protected readonly valueFeatures = VALUE_FEATURES;
  protected readonly tiers = TIERS;
  protected readonly memoryPoints = MEMORY_POINTS;
  protected readonly errorPoints = ERROR_POINTS;
  protected readonly concurrencyPoints = CONCURRENCY_POINTS;
  protected readonly moreFeatures = MORE_FEATURES;
  protected readonly commands = COMMANDS;
  protected readonly editors = EDITORS;

  protected readonly heroTabs: XuiCodeTab[] = [
    { label: 'tour.sb', code: HERO_SOURCE, tokens: highlight(HERO_SOURCE, 'sable'), language: 'Sable' },
    { label: 'Output', code: HERO_OUTPUT, tokens: highlight(HERO_OUTPUT, 'text') }
  ];
  protected readonly values = sable(VALUES_SOURCE);
  protected readonly memory = sable(MEMORY_SOURCE);
  protected readonly diagnostic = { code: MEMORY_DIAGNOSTIC, tokens: highlight(MEMORY_DIAGNOSTIC, 'text') };
  protected readonly errors = sable(ERRORS_SOURCE);
  protected readonly concurrency = sable(CONCURRENCY_SOURCE);
  protected readonly manifest = sable(MANIFEST_SOURCE);
  protected readonly install = { code: INSTALL_SOURCE, tokens: highlight(INSTALL_SOURCE, 'bash') };

  constructor() {
    inject(Seo).set({
      title: 'Sable — expressive code, native speed',
      description:
        'Sable is a systems language with value semantics, automatic reference counting, move checking and compile-time memory checks, compiled ahead of time to native code through LLVM.',
      path: '',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'ComputerLanguage',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description:
          'A systems language with value semantics, automatic reference counting and compile-time memory checks, compiled ahead of time to native code through LLVM.'
      }
    });
  }
}
