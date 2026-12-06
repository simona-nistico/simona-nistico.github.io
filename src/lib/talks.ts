import type { Talk } from '../data/talks';

/** Non-draft talks, newest first. */
export function publishedTalks(list: Talk[]): Talk[] {
  return list.filter((t) => !t.draft).sort((a, b) => b.date.getTime() - a.date.getTime());
}
