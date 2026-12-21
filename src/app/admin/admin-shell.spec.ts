import { ComponentFixture, TestBed } from '@angular/core/testing'
import seed from '../../data/seed.json'
import { AuthGateway } from '../core/auth.service'
import { ContentGateway } from '../core/content-gateway'
import { ContentStore } from '../core/content-store'
import { button, FakeGateway, provideContent, type } from '../core/testing'
import { AdminShell, LOADING_PATIENCE } from './admin-shell'
import { adminRoutes } from './admin.routes'
import { CollectionView } from './collection-view'
import { CONFIGS } from './configs'
import { UnsavedChanges, unsavedGuard } from './unsaved'

async function shell(): Promise<{ f: ComponentFixture<AdminShell>, el: HTMLElement, db: FakeGateway }> {
  TestBed.configureTestingModule({ providers: provideContent(seed, [{ path: 'admin/login', children: [] }]) })
  const f = TestBed.createComponent(AdminShell)
  await TestBed.inject(ContentStore).start()
  await f.whenStable()
  return { f, el: f.nativeElement, db: TestBed.inject(ContentGateway) as FakeGateway }
}

describe('adminShell', () => {
  it('waits for the live content before showing any form', async () => {
    const { f, el, db } = await shell()
    expect(el.textContent).toContain('Loading the content')
    expect(el.querySelector('router-outlet')).toBeNull()
    db.push(seed)
    await f.whenStable()
    expect(el.querySelector('router-outlet')).not.toBeNull()
  })
  it('explains what to do with an empty database', async () => {
    const { f, el, db } = await shell()
    db.push({})
    await f.whenStable()
    expect(el.textContent).toContain('pnpm seed:upload')
  })
  it('keeps the open form if the connection drops later', async () => {
    const { f, el, db } = await shell()
    db.push(seed)
    await f.whenStable()
    db.fail(new Error('gone'))
    await f.whenStable()
    expect(el.querySelector('router-outlet')).not.toBeNull()
    expect(el.querySelector('[role=alert]')?.textContent).toContain('reload')
  })
  it('explains itself when the content does not arrive', async () => {
    TestBed.configureTestingModule({ providers: [...provideContent(seed), { provide: LOADING_PATIENCE, useValue: 5 }] })
    const f = TestBed.createComponent(AdminShell)
    await new Promise(r => setTimeout(r, 30))
    await f.whenStable()
    const alert = f.nativeElement.querySelector('[role=alert]')
    expect(alert?.textContent).toContain('daily limit')
    const db = TestBed.inject(ContentGateway) as FakeGateway
    db.push(seed)
    await f.whenStable()
    expect(f.nativeElement.querySelector('[role=alert]')).toBeNull()
  })
  it('asks before signing out or closing the tab with unsaved text', async () => {
    const { f, el } = await shell()
    const unsaved = TestBed.inject(UnsavedChanges)
    const form = {}
    const ask = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const leaving = (): boolean => !window.dispatchEvent(new Event('beforeunload', { cancelable: true }))
    expect(leaving()).toBe(false)
    unsaved.mark(form, true)
    expect(leaving()).toBe(true)
    button(el, 'Sign out').click()
    await f.whenStable()
    expect(TestBed.inject(AuthGateway).user()).not.toBeNull()
    ask.mockReturnValue(true)
    button(el, 'Sign out').click()
    await f.whenStable()
    expect(TestBed.inject(AuthGateway).user()).toBeNull()
    expect(leaving()).toBe(false)
    ask.mockRestore()
  })
})

describe('leaving a page of the admin area', () => {
  it('is confirmed only when a form has unsaved text', async () => {
    TestBed.configureTestingModule({ providers: provideContent(seed) })
    const ask = vi.spyOn(window, 'confirm').mockReturnValue(false)
    const leave = (): unknown => TestBed.runInInjectionContext(() => (unsavedGuard as () => unknown)())
    const f = TestBed.createComponent(CollectionView)
    f.componentRef.setInput('config', CONFIGS.topics)
    await f.whenStable()
    button(f.nativeElement, 'New topic').click()
    await f.whenStable()
    expect(leave()).toBe(true)
    type(f.nativeElement.querySelector('[data-field=label]'), 'Typed')
    await f.whenStable()
    expect(leave()).toBe(false)
    f.destroy()
    expect(leave()).toBe(true)
    ask.mockRestore()
  })
  it('is guarded on every page', () => {
    const shell = adminRoutes[0].children?.find(r => r.component === AdminShell)
    const pages = shell?.children?.filter(r => r.component) ?? []
    expect(pages).toHaveLength(9)
    for (const p of pages) { expect(p.canDeactivate, p.path).toContain(unsavedGuard) }
  })
})
