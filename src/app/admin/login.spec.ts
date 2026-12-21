import { TestBed } from '@angular/core/testing'
import { AuthGateway } from '../core/auth.service'
import { FakeAuth, provideContent, type } from '../core/testing'
import { LoginForm } from './login'

async function form(setup: (auth: FakeAuth) => void): Promise<{ el: HTMLElement, auth: FakeAuth, submit: () => Promise<string> }> {
  TestBed.configureTestingModule({ providers: provideContent({}) })
  const auth = TestBed.inject(AuthGateway) as FakeAuth
  auth.user.set(null)
  setup(auth)
  const f = TestBed.createComponent(LoginForm)
  await f.whenStable()
  const el: HTMLElement = f.nativeElement
  const submit = async (): Promise<string> => {
    type(el.querySelector('input[type=email]'), 'me@example.org')
    type(el.querySelector('input[type=password]'), 'secret')
    el.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }))
    await f.whenStable()
    return el.querySelector('[role=alert]')?.textContent?.trim() ?? ''
  }
  return { el, auth, submit }
}

describe('loginForm', () => {
  it('signs in', async () => {
    const { auth, submit } = await form(() => {})
    expect(await submit()).toBe('')
    expect(auth.user()?.email).toBe('me@example.org')
  })
  it.each([
    ['auth/invalid-credential', 'Email or password not correct.'],
    ['auth/wrong-password', 'Email or password not correct.'],
    ['auth/network-request-failed', 'No connection. Check the network and try again.'],
    ['auth/too-many-requests', 'Too many attempts. Wait a few minutes and try again.'],
    ['auth/internal-error', 'Sign-in did not work. Try again in a moment.'],
  ])('explains %s', async (code, message) => {
    const { el, submit } = await form((a) => { a.failWith = { code } })
    expect(await submit()).toBe(message)
    expect(el.querySelector<HTMLInputElement>('input[type=email]')?.value).toBe('me@example.org')
  })
  it('says when Firebase is not configured', async () => {
    const { el } = await form((a) => { a.configured = false })
    expect(el.textContent).toContain('Firebase is not configured yet. Follow the setup steps in the README.')
    expect(el.querySelector('form')).toBeNull()
  })
})
