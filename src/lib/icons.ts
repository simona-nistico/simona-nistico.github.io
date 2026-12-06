import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const MATERIAL_DIR = join(process.cwd(), 'node_modules/@material-symbols/svg-400/outlined');
const BRAND_DIR = join(process.cwd(), 'src/icons');

/** Inner markup and viewBox of an SVG file, recoloured to currentColor. */
function readSvg(path: string, label: string): { viewBox: string; body: string } {
  let svg: string;
  try {
    svg = readFileSync(path, 'utf8');
  } catch {
    throw new Error(`Icon not found: ${label} (${path})`);
  }
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24';
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<desc>[\s\S]*?<\/desc>|<title>[\s\S]*?<\/title>|<!--[\s\S]*?-->/g, '')
    .replace(/fill="[^"]*"/g, '')
    .trim();
  return { viewBox, body };
}

export const materialIcon = (name: string) => readSvg(join(MATERIAL_DIR, `${name}.svg`), name);
export const brandIcon = (name: 'orcid' | 'dblp' | 'scopus') => readSvg(join(BRAND_DIR, `${name}.svg`), name);
