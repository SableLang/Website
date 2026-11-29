import type { Routes } from '@angular/router';

// Each page sets its own title and meta tags (seo.ts), so they live beside the page they describe.
export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home').then(m => m.Home) },
  { path: 'docs', loadComponent: () => import('./pages/docs/docs-home').then(m => m.DocsHome) },
  { path: 'docs/:slug', loadComponent: () => import('./pages/docs/docs-chapter').then(m => m.DocsChapter) },
  // The same page under a path of its own, so it can be prerendered as the host's 404.html.
  { path: '404', loadComponent: () => import('./pages/not-found').then(m => m.NotFound) },
  { path: '**', loadComponent: () => import('./pages/not-found').then(m => m.NotFound) }
];
