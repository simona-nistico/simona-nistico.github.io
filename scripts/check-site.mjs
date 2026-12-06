#!/usr/bin/env node
// Build-time HTML checks for every page in dist/ (SEO metadata, placeholders, home content).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

export const SITE = 'https://simona-nistico.github.io';

const meta = (root, attr, key) => root.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content')?.trim();

/** Errors for one HTML page; an empty array means the page passes. */
export function checkHtml(html, path, { allowTodo = false } = {}) {
  const errors = [];
  const root = parse(html);
  const lang = root.querySelector('html')?.getAttribute('lang');
  const okLang = path.startsWith('/it/') ? 'it' : 'en';
  if (lang !== okLang) errors.push(`html lang must be "${okLang}" (found ${lang ?? 'none'})`);

  const titles = root.querySelectorAll('title');
  const title = titles[0]?.text.trim();
  if (titles.length !== 1 || !title) errors.push('missing or duplicated <title>');
  else if (title === 'PersonalSite') errors.push('generic <title> "PersonalSite"');

  const description = meta(root, 'name', 'description');
  if (!description) errors.push('missing meta description');
  else if (description.length > 160) errors.push(`meta description is ${description.length} characters (max 160)`);

  const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (canonical !== `${SITE}${path}`) errors.push(`canonical must be ${SITE}${path} (found ${canonical ?? 'none'})`);

  for (const key of ['og:title', 'og:description', 'og:image', 'og:url']) {
    if (!meta(root, 'property', key)) errors.push(`missing ${key}`);
  }
  if (meta(root, 'name', 'twitter:card') !== 'summary_large_image') errors.push('twitter:card must be summary_large_image');

  if (!allowTodo && html.includes('TODO(Simona)')) errors.push('placeholder TODO(Simona) left in the page');

  for (const section of root.querySelectorAll('[data-news-section]')) {
    if (!section.querySelector('[data-news-item]')) errors.push('empty news section (data-news-section without items)');
  }

  if (path === '/') {
    const ld = root.querySelectorAll('script[type="application/ld+json"]').map((s) => {
      try { return JSON.parse(s.text); } catch { return null; }
    });
    if (!ld.some((d) => d && d['@type'] === 'Person')) errors.push('home: missing Person JSON-LD');
    if (!root.text.includes('Simona Nisticò')) errors.push('home: name "Simona Nisticò" not in the page');
    const hrefs = root.querySelectorAll('a').map((a) => a.getAttribute('href') ?? '');
    for (const [label, host] of [['Scholar', 'scholar.google.com'], ['ORCID', 'orcid.org'], ['DBLP', 'dblp.org']]) {
      if (!hrefs.some((h) => h.includes(host))) errors.push(`home: missing link to ${label}`);
    }
    if (root.querySelectorAll('[data-pub]').length < 3) errors.push('home: fewer than 3 publications');
    const mobile = root.querySelector('[data-mobile-profile]');
    if (!mobile || !mobile.querySelector('a[href*="scholar.google.com"]')) {
      errors.push('home: missing mobile profile block (data-mobile-profile with profile links)');
    }
  }
  return errors;
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

/** dist/teaching/index.html → /teaching/ ; dist/404.html → /404 */
export function pathFor(file, distDir) {
  const rel = relative(distDir, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel.replace(/\.html$/, '')}`;
}

function main() {
  const distDir = fileURLToPath(new URL('../dist', import.meta.url));
  const allowTodo = process.argv.includes('--allow-todo');
  let failed = 0;
  for (const file of htmlFiles(distDir)) {
    const html = readFileSync(file, 'utf8');
    if (/http-equiv="refresh"/i.test(html)) continue; // redirect stubs
    const path = pathFor(file, distDir);
    if (path === '/404') continue; // served for unknown URLs, has no canonical of its own
    const errors = checkHtml(html, path, { allowTodo });
    for (const e of errors) console.error(`✗ ${path}: ${e}`);
    failed += errors.length;
  }
  if (failed) {
    console.error(`check-site: ${failed} problem(s)`);
    process.exit(1);
  }
  console.log('check-site: all pages pass');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
