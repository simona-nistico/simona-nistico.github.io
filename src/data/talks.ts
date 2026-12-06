export type Talk = {
  title: string;
  event: string;
  date: Date;
  location?: string;
  slides?: string;
  draft: boolean;
};

/** Invited talks and presentations: to be filled in by Simona. */
export const talks: Talk[] = [];
