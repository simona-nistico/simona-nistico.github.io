import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { App, LIVE_AFTER } from './app'
import { ContentGateway } from './core/content-gateway'
import { FakeGateway } from './core/testing'

describe('app', () => {
  it('has a skip link and one main landmark', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ContentGateway, useClass: FakeGateway }] })
    const f = TestBed.createComponent(App)
    await f.whenStable()
    const el: HTMLElement = f.nativeElement
    expect(el.querySelector('a[href="#main"]')?.textContent).toContain('Skip to content')
    expect(el.querySelectorAll('main#main')).toHaveLength(1)
  })
  it('reads the content first and connects only later', async () => {
    vi.useFakeTimers()
    try {
      const gateway = new FakeGateway()
      const read = vi.spyOn(gateway, 'read')
      TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: ContentGateway, useValue: gateway }] })
      TestBed.createComponent(App).detectChanges()
      TestBed.tick()
      await vi.advanceTimersByTimeAsync(5000)
      expect(read).toHaveBeenCalledTimes(1)
      expect(gateway.listens).toBe(0)
      await vi.advanceTimersByTimeAsync(LIVE_AFTER)
      expect(gateway.listens).toBe(1)
    }
    finally { vi.useRealTimers() }
  })
})
