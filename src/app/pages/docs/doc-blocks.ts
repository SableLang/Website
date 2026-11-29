import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { XuiCalloutImports } from '@xui/callout';
import { XuiCodeBlockImports } from '@xui/code-block';
import type { Block } from '../../docs/markdown';
import { Prose } from './prose';

/** A rendered chapter: its prose, its code (highlighted, with a copy button) and its callouts, in order. */
@Component({
  selector: 'sb-doc-blocks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Prose, XuiCodeBlockImports, XuiCalloutImports],
  host: { class: 'doc-blocks block' },
  template: `
    @for (block of blocks(); track $index) {
      @switch (block.kind) {
        @case ('prose') {
          <div [sbProse]="block.html"></div>
        }
        @case ('code') {
          <xui-code-block [code]="block.code" [tokens]="block.lines" [language]="block.language ?? null" />
        }
        @case ('callout') {
          <xui-callout [color]="block.color" [title]="block.title">
            <div class="callout-body" [sbProse]="block.html"></div>
          </xui-callout>
        }
      }
    }
  `
})
export class DocBlocks {
  readonly blocks = input.required<readonly Block[]>();
}
