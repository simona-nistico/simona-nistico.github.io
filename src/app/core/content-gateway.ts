export interface Write { path: string, data: object }

/** Access to the database. The specs use an in-memory one; the site uses FirebaseGateway. */
export abstract class ContentGateway {
  abstract readonly configured: boolean
  /** Reads the whole raw content once, without staying connected. */
  abstract read(): Promise<unknown>
  /** Emits the whole raw content once everything has been read from the server, then at every change. */
  abstract listen(onData: (raw: unknown) => void, onError: (e: Error) => void): Promise<() => void>
  /** Writes one whole document, for example "site/profile" or "news/abc". */
  abstract save(path: string, data: object): Promise<void>
  /** Writes several documents together: all of them or none. */
  abstract saveMany(writes: Write[]): Promise<void>
  abstract remove(path: string): Promise<void>
  abstract newId(collection: string): string
}
