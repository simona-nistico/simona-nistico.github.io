import { Component, computed, inject, input, Signal, signal } from '@angular/core'
import { AuthGateway } from '../core/auth.service'
import { LoginForm } from './login'

const EXPIRED = 'Your session has expired. Sign in again: your text stays here.'

export function saveErrorMessage(e: unknown): string {
  switch ((e as { code?: string } | null)?.code) {
    case 'permission-denied': return 'This account cannot edit the site. Sign in with the admin account.'
    case 'unauthenticated': return EXPIRED
    case 'unavailable':
    case 'deadline-exceeded': return 'No connection. Check the network and try again.'
    case 'resource-exhausted': return 'The free daily limit of Firebase has been reached. Try again tomorrow: nothing was saved.'
    default: return 'The change was not saved. Try again in a moment.'
  }
}

/** One write at a time, with its outcome in words. Create it where `inject` works. */
export class SaveTask {
  private readonly auth = inject(AuthGateway)
  readonly busy = signal(false)
  readonly done = signal('')
  readonly error = signal('')
  private readonly expired = signal(false)
  readonly needsLogin: Signal<boolean> = computed(() => this.expired() && !this.auth.user())

  clear(): void {
    this.done.set('')
    this.error.set('')
    this.expired.set(false)
  }

  async run(write: () => Promise<void>, done = 'Saved'): Promise<boolean> {
    if (this.busy()) { return false }
    this.clear()
    this.busy.set(true)
    try {
      await write()
      this.done.set(done)
      return true
    }
    catch (e) {
      const expired = (e as { code?: string } | null)?.code === 'unauthenticated' || !this.auth.user()
      this.expired.set(expired)
      this.error.set(expired ? EXPIRED : saveErrorMessage(e))
      return false
    }
    finally {
      this.busy.set(false)
    }
  }
}

/** Outcome of a SaveTask; when the session has expired, it asks to sign in without leaving the page. */
@Component({
  selector: 'app-save-status',
  imports: [LoginForm],
  template: `
    <p role="status">{{ task().done() }}</p>
    <p role="alert">{{ expiredAndBack() ? '' : task().error() }}</p>
    @if (expiredAndBack()) { <p>Signed in. Save again.</p> }
    @if (task().needsLogin()) {
      <div class="card"><app-login-form /></div>
    }
  `,
  styles: `
    p { font-weight: 700; }
    p:empty { display: none; }
    [role='status'] { color: #1B6B45; }
    [role='alert'] { color: #B3261E; }
    .card { max-width: 480px; margin-top: 12px; }
  `,
})
export class SaveStatus {
  readonly task = input.required<SaveTask>()
  protected readonly expiredAndBack = computed(() => this.task().error() === EXPIRED && !this.task().needsLogin())
}
