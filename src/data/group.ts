import { teaching } from './teaching';

export type GroupMember = { name: string; level: 'PhD' | 'MSc' | 'BSc'; topic?: string; since?: string };

export const group: {
  current: GroupMember[];
  past: GroupMember[];
  openTheses: { title: string; level: string; description: string }[];
} = {
  current: teaching.supervision.phd.map((p) => ({ name: p.name, level: 'PhD', topic: p.topic, since: p.years })),
  past: [],
  /** Open thesis topics: to be filled in by Simona. */
  openTheses: [],
};
