import { Component, effect, inject, signal } from '@angular/core'
import { Router, RouterLink } from '@angular/router'
import { AuthGateway } from '../core/auth.service'
import { SeoService } from '../core/seo.service'

const WRONG = new Set(['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email', 'auth/missing-password'])

function signInErrorMessage(e: unknown): string {
  const code = (e as { code?: string } | null)?.code ?? ''
  if (WRONG.has(code)) { return 'Email or password not correct.' }
  if (code === 'auth/network-request-failed') { return 'No connection. Check the network and try again.' }
  if (code === 'auth/too-many-requests') { return 'Too many attempts. Wait a few minutes and try again.' }
  return 'Sign-in did not work. Try again in a moment.'
}

let forms = 0

@Component({
  selector: 'app-login-form',
  template: `
    @if (auth.configured) {
      <form novalidate (submit)="$event.preventDefault(); signIn(email.value, password.value)">
        <label [for]="id + '-email'">Email</label>
        <input #email type="email" autocomplete="username" [id]="id + '-email'">
        <label [for]="id + '-password'">Password</label>
        <input #password type="password" autocomplete="current-password" [id]="id + '-password'">
        <button type="submit" class="btn btn-primary" [disabled]="busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
        <p role="alert" class="error">{{ error() }}</p>
      </form>
    } @else {
      <p>Firebase is not configured yet. Follow the setup steps in the README.</p>
    }
  `,
  styleUrl: './form.css',
})
export class LoginForm {
  protected readonly auth = inject(AuthGateway)
  protected readonly id = `login-${forms++}`
  protected readonly busy = signal(false)
  protected readonly error = signal('')

  protected async signIn(email: string, password: string): Promise<void> {
    if (this.busy()) { return }
    this.busy.set(true)
    this.error.set('')
    try {
      await this.auth.signIn(email.trim(), password)
    }
    catch (e) {
      this.error.set(signInErrorMessage(e))
    }
    finally {
      this.busy.set(false)
    }
  }
}

@Component({
  selector: 'app-login',
  imports: [LoginForm, RouterLink],
  template: `
    <section aria-labelledby="login-title">
      <h1 id="login-title" class="h2">Sign in to edit the site</h1>
      <div class="card"><app-login-form /></div>
      <a routerLink="/">Back to the site</a>
    </section>
  `,
  styles: `
    section { display: grid; gap: 24px; max-width: 480px; margin: 48px auto; }
    a { display: inline-flex; align-items: center; min-height: 44px; }
  `,
})
export class Login {
  constructor() {
    const auth = inject(AuthGateway)
    const router = inject(Router)
    inject(SeoService).set({ title: 'Sign in – Simona Nisticò', description: 'Editing area of the site.', path: '/admin/login/', index: false })
    effect(() => {
      if (auth.user()) { void router.navigateByUrl('/admin') }
    })
  }
}
