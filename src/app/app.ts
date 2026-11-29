import { ViewportScroller } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'sb-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  template: `<router-outlet />`
})
export class App {
  constructor() {
    const scroller = inject(ViewportScroller);

    // Anchors (search hits, outlines, heading links) land below the sticky header rather than under it, whichever
    // page they are on and however it was reached.
    afterNextRender(() => {
      scroller.setOffset(() => [0, (document.querySelector<HTMLElement>('sb-site-header')?.offsetHeight ?? 56) + 16]);
    });
  }
}
