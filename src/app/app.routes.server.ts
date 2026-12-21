import { RenderMode, ServerRoute } from '@angular/ssr'

export const serverRoutes: ServerRoute[] = [
  ...['', 'publications', 'service', 'teaching'].map(path => ({ path, renderMode: RenderMode.Prerender as const })),
  // The admin area and unknown addresses are drawn in the browser, from 404.html.
  { path: '**', renderMode: RenderMode.Client },
]
