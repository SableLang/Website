import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EXAMPLES, ISSUES, REPOSITORY } from '../site';

const LEARN_LINKS = [
  { label: 'About Sable', link: '/docs/about' },
  { label: 'Getting started', link: '/docs/getting-started' },
  { label: 'A Sable tour', link: '/docs/tour' },
  { label: 'Language guide', link: '/docs/the-basics' },
  { label: 'Language reference', link: '/docs/lexical-structure' }
];

const PROJECT_LINKS = [
  { label: 'GitHub', href: REPOSITORY },
  { label: 'Examples', href: EXAMPLES },
  { label: 'Issues', href: ISSUES }
];

@Component({
  selector: 'sb-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: { class: 'block border-t border-white/[0.06]' },
  template: `
    <div class="mx-auto max-w-[100rem] px-4 py-14 sm:px-6">
      <div class="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div class="max-w-md">
          <a routerLink="/" class="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight">
            <img src="icon.png" alt="" width="32" height="32" class="size-8 rounded-lg" />
            Sable
          </a>
          <p class="text-foreground-muted mt-3 text-sm leading-relaxed">
            A systems language with value semantics, automatic reference counting, move-checked resources and
            compile-time checks on how memory is used, compiled ahead of time to native code through LLVM.
          </p>
          <p class="text-foreground-subtle mt-4 text-sm leading-relaxed">
            Sable is pre-1.0: the language, the standard library and the toolchain work end to end, but expect changes
            between versions.
          </p>
        </div>

        <nav aria-label="Learn">
          <p class="mb-3 text-sm font-medium">Learn</p>
          <ul class="flex flex-col gap-2">
            @for (item of learn; track item.link) {
              <li>
                <a
                  class="text-foreground-muted hover:text-foreground text-sm hover:underline"
                  [routerLink]="item.link"
                  >{{ item.label }}</a
                >
              </li>
            }
          </ul>
        </nav>

        <nav aria-label="Project">
          <p class="mb-3 text-sm font-medium">Project</p>
          <ul class="flex flex-col gap-2">
            @for (item of project; track item.href) {
              <li>
                <a
                  class="text-foreground-muted hover:text-foreground text-sm hover:underline"
                  [href]="item.href"
                  rel="noreferrer noopener"
                  target="_blank"
                  >{{ item.label }}</a
                >
              </li>
            }
          </ul>
        </nav>
      </div>
    </div>
  `
})
export class SiteFooter {
  protected readonly learn = LEARN_LINKS;
  protected readonly project = PROJECT_LINKS;
}
