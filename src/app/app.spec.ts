import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { App } from './app'

describe('app', () => {
  it('has a skip link and one main landmark', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] })
    const f = TestBed.createComponent(App)
    await f.whenStable()
    const el: HTMLElement = f.nativeElement
    expect(el.querySelector('a[href="#main"]')?.textContent).toContain('Skip to content')
    expect(el.querySelectorAll('main#main')).toHaveLength(1)
  })
})
