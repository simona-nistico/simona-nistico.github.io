import { ComponentFixture, TestBed } from '@angular/core/testing'
import seed from '../../data/seed.json'
import { ContentGateway } from '../core/content-gateway'
import { ContentStore } from '../core/content-store'
import { FakeGateway, provideContent } from '../core/testing'
import { AdminShell } from './admin-shell'

async function shell(): Promise<{ f: ComponentFixture<AdminShell>, el: HTMLElement, db: FakeGateway }> {
  TestBed.configureTestingModule({ providers: provideContent(seed) })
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
})
