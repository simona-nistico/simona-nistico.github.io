declare module '@orcid/bibtex-parse-js' {
  export interface BibEntry {
    citationKey: string;
    entryType: string;
    entryTags: Record<string, string>;
  }
  export function toJSON(bibtex: string): BibEntry[];
  const parser: { toJSON: typeof toJSON };
  export default parser;
}
