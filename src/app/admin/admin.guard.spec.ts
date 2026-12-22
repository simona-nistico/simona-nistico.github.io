import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { Router } from '@angular/router'
import { RouterTestingHarness } from '@angular/router/testing'
import { AuthGateway } from '../core/auth.service'
import { FakeAuth, provideContent } from '../core/testing'
import { adminGuard } from './admin.guard'

@Component({ selector: 'app-test-page', template: 'page' })
class Page {}

async function open(user: ReturnType<FakeAuth['user']>): Promise<{ auth: FakeAuth, harness: RouterTestingHarness, router: Router }> {
  TestBed.configureTestingModule({
    providers: provideContent({}, [
      { path: 'admin/login', component: Page },
      { path: 'admin', canActivateChild: [adminGuard], children: [{ path: 'news', component: Page }] },
    ]),
  })
  const auth = TestBed.inject(AuthGateway) as FakeAuth
  auth.user.set(user)
  return { auth, harness: await RouterTestingHarness.create(), router: TestBed.inject(Router) }
}

describe('adminGuard', () => {
  it('sends visitors to the sign-in page', async () => {
    const { harness, router } = await open(null)
    await harness.navigateByUrl('/admin/news')
    expect(router.url).toBe('/admin/login')
  })
  it('lets a signed-in user through', async () => {
    const { harness, router } = await open({ uid: 'a', email: 'a@example.org' })
    await harness.navigateByUrl('/admin/news')
    expect(router.url).toBe('/admin/news')
  })
  it('waits until the session is known', async () => {
    const { auth, harness, router } = await open(undefined)
    const going = harness.navigateByUrl('/admin/news')
    await new Promise(r => setTimeout(r, 20))
    expect(router.url).toBe('/')
    auth.user.set({ uid: 'a', email: 'a@example.org' })
    TestBed.tick()
    await going
    expect(router.url).toBe('/admin/news')
  })
})
