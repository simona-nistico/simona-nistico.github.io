import { TestBed } from '@angular/core/testing'
import { ContentGateway } from './content-gateway'
import { ContentStore, SNAPSHOT } from './content-store'
import { FakeGateway } from './testing'

const snapshot = { profile: { name: 'Built' }, news: [{ id: 'n', text: 'old' }] }
const live = { profile: { name: 'Live' }, news: [{ id: 'n', text: 'new' }, { id: 'h', text: 'hidden', visible: false }] }

describe('contentStore', () => {
  let gateway: FakeGateway
  let store: ContentStore
  beforeEach(() => {
    gateway = new FakeGateway()
    TestBed.configureTestingModule({ providers: [{ provide: ContentGateway, useValue: gateway }, { provide: SNAPSHOT, useValue: snapshot }] })
    store = TestBed.inject(ContentStore)
  })

  it('starts from the content the page was built with', () => {
    expect(store.content().profile.name).toBe('Built')
    expect(store.live()).toBe('static')
  })

  it('shows new data as soon as it arrives', async () => {
    await store.start()
    gateway.push(live)
    expect(store.content().profile.name).toBe('Live')
    expect(store.live()).toBe('live')
  })

  it('keeps hidden entries for the admin only', async () => {
    await store.start()
    gateway.push(live)
    expect(store.all().news.map(n => n.id)).toEqual(['n', 'h'])
    expect(store.content().news.map(n => n.id)).toEqual(['n'])
  })

  it('never empties the page when the database has no profile', async () => {
    await store.start()
    gateway.push({ news: [] })
    expect(store.content().news[0].text).toBe('old')
  })

  it('keeps the content when the connection fails', async () => {
    await store.start()
    gateway.fail(new Error('quota exceeded'))
    expect(store.content().profile.name).toBe('Built')
    expect(store.live()).toBe('error')
  })

  it('keeps the content when Firebase itself cannot be loaded', async () => {
    gateway.listen = () => Promise.reject(new Error('blocked'))
    await store.start()
    expect(store.content().profile.name).toBe('Built')
    expect(store.live()).toBe('error')
  })

  it('does not connect while Firebase is not configured', async () => {
    gateway.configured = false
    await store.start()
    expect(gateway.listens).toBe(0)
  })

  it('connects once even if started twice', async () => {
    await Promise.all([store.start(), store.start()])
    expect(gateway.listens).toBe(1)
  })

  it('refreshes the content once without staying connected', async () => {
    gateway.stored = live
    await store.refresh()
    expect(store.content().profile.name).toBe('Live')
    expect(store.live()).toBe('static')
    expect(gateway.listens).toBe(0)
  })

  it('ignores a refresh that arrives after live content', async () => {
    let answer: (raw: unknown) => void = () => {}
    gateway.read = () => new Promise((resolve) => { answer = resolve })
    const refreshed = store.refresh()
    await store.start()
    gateway.push(live)
    answer({ profile: { name: 'Late' } })
    await refreshed
    expect(store.content().profile.name).toBe('Live')
  })

  it('keeps the content when a refresh fails or finds an empty database', async () => {
    await store.refresh()
    expect(store.content().profile.name).toBe('Built')
    gateway.read = () => Promise.reject(new Error('blocked'))
    await store.refresh()
    expect(store.content().profile.name).toBe('Built')
    expect(store.live()).toBe('static')
  })

  it('does not refresh while Firebase is not configured', async () => {
    gateway.configured = false
    gateway.stored = live
    await store.refresh()
    expect(store.content().profile.name).toBe('Built')
  })
})
