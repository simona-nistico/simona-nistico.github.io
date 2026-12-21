import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { App } from './app'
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
})
