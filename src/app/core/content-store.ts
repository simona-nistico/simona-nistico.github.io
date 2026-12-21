import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core'
import snapshot from '../../generated/content.json'
import { normalizeContent, publicContent } from '../../lib/content'
import { ContentGateway } from './content-gateway'

/** The content the site was built with (see scripts/fetch-content.ts). */
export const SNAPSHOT = new InjectionToken<unknown>('SNAPSHOT', { providedIn: 'root', factory: () => snapshot })

@Injectable({ providedIn: 'root' })
export class ContentStore {
  private readonly gateway = inject(ContentGateway)
  private readonly data = signal(normalizeContent(inject(SNAPSHOT)), {
    equal: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  })

  private started?: Promise<void>
  private readonly status = signal<'static' | 'live' | 'empty' | 'error'>('static')

  /** Everything, hidden entries included: for the admin area. */
  readonly all = this.data.asReadonly()
  readonly content = computed(() => publicContent(this.data()))
  readonly live = this.status.asReadonly()

  /** Follows the database. Whatever goes wrong, the content already on the page stays. */
  start(): Promise<void> {
    this.started ??= this.connect()
    return this.started
  }

  private async connect(): Promise<void> {
    if (!this.gateway.configured) { return }
    const failed = (e: Error): void => {
      console.warn('Live content is not available:', e.message)
      this.status.set('error')
    }
    try {
      await this.gateway.listen((raw) => {
        // Without a profile the database has not been filled yet.
        if ((raw as { profile?: unknown }).profile) {
          this.data.set(normalizeContent(raw))
          this.status.set('live')
        }
        else { this.status.set('empty') }
      }, failed)
    }
    catch (e) {
      failed(e as Error)
    }
  }
}
