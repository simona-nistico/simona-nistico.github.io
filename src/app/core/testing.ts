import { EnvironmentProviders, Provider } from '@angular/core'
import { provideRouter, Routes } from '@angular/router'
import { ContentGateway } from './content-gateway'
import { SNAPSHOT } from './content-store'

/** In-memory gateway for the specs: records writes and lets a test push data or errors. */
export class FakeGateway extends ContentGateway {
  configured = true
  listens = 0
  writes: { path: string, data: object }[] = []
  batches: { path: string, data: object }[][] = []
  removed: string[] = []
  failWith: unknown = null
  private onData: (raw: unknown) => void = () => {}
  private onError: (e: Error) => void = () => {}

  async listen(onData: (raw: unknown) => void, onError: (e: Error) => void): Promise<() => void> {
    this.listens++
    this.onData = onData
    this.onError = onError
    return () => {}
  }

  push(raw: unknown): void { this.onData(raw) }
  fail(e: Error): void { this.onError(e) }

  async save(path: string, data: object): Promise<void> {
    if (this.failWith) { throw this.failWith }
    this.writes.push({ path, data })
  }

  async saveMany(writes: { path: string, data: object }[]): Promise<void> {
    if (this.failWith) { throw this.failWith }
    this.batches.push(writes)
  }

  async remove(path: string): Promise<void> {
    if (this.failWith) { throw this.failWith }
    this.removed.push(path)
  }

  newId(): string { return 'new-id' }
}

/** Providers every component spec needs: a fake database, given content and an empty router. */
export function provideContent(content: unknown, routes: Routes = []): (Provider | EnvironmentProviders)[] {
  return [provideRouter(routes), { provide: ContentGateway, useClass: FakeGateway }, { provide: SNAPSHOT, useValue: content }]
}
