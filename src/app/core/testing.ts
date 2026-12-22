import { EnvironmentProviders, Provider, signal } from '@angular/core'
import { provideRouter, Routes } from '@angular/router'
import { AdminUser, AuthGateway } from './auth.service'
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
  /** What a single reading finds. */
  stored: unknown = {}
  private onData: (raw: unknown) => void = () => {}
  private onError: (e: Error) => void = () => {}

  async read(): Promise<unknown> { return this.stored }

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

/** Signed in from the start; a test can sign out, refuse the sign-in or leave the session unknown. */
export class FakeAuth extends AuthGateway {
  configured = true
  readonly user = signal<AdminUser | null | undefined>({ uid: 'admin', email: 'admin@example.org' })
  failWith: unknown = null

  async signIn(email: string): Promise<void> {
    if (this.failWith) { throw this.failWith }
    this.user.set({ uid: 'admin', email })
  }

  async signOut(): Promise<void> { this.user.set(null) }
}

/** Types into a field the way a person does. */
export function type(el: Element | null | undefined, value: string): void {
  const input = el as HTMLInputElement
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

export function button(el: Element, text: string): HTMLButtonElement {
  const found = [...el.querySelectorAll('button')].find(b => b.textContent?.trim() === text)
  if (!found) { throw new Error(`No button "${text}"`) }
  return found
}

/** Providers every component spec needs: a fake database, given content and an empty router. */
export function provideContent(content: unknown, routes: Routes = []): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter(routes),
    { provide: ContentGateway, useClass: FakeGateway },
    { provide: AuthGateway, useClass: FakeAuth },
    { provide: SNAPSHOT, useValue: content },
  ]
}
