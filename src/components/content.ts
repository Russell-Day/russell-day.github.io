// Display helpers. Every fact on the page comes from src/config; nothing here
// adds one.
import { siteConfig } from './config';

export const NAME = siteConfig.name;
export const NAME_ZH = siteConfig.nameZh;
export const EMAIL = 'russday@umich.edu';

export const github = siteConfig.contact.links.find((l) => l.type === 'github')!;
export const linkedin = siteConfig.contact.links.find((l) => l.type === 'linkedin')!;
export const cv = siteConfig.cv;

/**
 * Display-only punctuation: no em or en dashes on the page. A spaced range
 * ("Nov 29 - Dec 3") gets no-break spaces and a word joiner (U+2060) after the
 * hyphen, since browsers may still break after a plain hyphen.
 */
export function tidy(text: string): string {
  return text
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s+[–-]\s+/g, '\u00a0-\u2060\u00a0')
    .replace(/–/g, '-')
    .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Fall|Winter|Spring|Summer) (\d)/g, '$1\u00a0$2')
    .replace(/\b([A-Z]\.) (?=[A-Z]\.)/g, '$1\u00a0')
    .replace(/,\s+([A-Z]\.)/g, ',\u00a0$1')
    .replace(/\b(CAD|GPT|UniRG|5|X)-([A-Za-z0-9]+)/g, '$1\u2011$2');
}

const SELF = /(Day,[\s\u00a0]R\.(?:[\s\u00a0]G\.)?)/;

/** Shortens long author lists (>7 authors) for scannable display while keeping Russell visible. */
export function shortAuthors(authors: string): string {
  const parts = authors
    .replace(/,?\s*&\s*/g, ', ')
    .split(/,\s*/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length % 2 !== 0) return authors;
  const people: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    if (!parts[i] || !/^(?:[A-Z]\.\s?)+$/.test(parts[i + 1])) return authors;
    people.push(`${parts[i]}, ${parts[i + 1]}`);
  }
  if (people.length <= 7) return authors;
  const selfIdx = people.findIndex((p) => /^Day,[\s\u00a0]R\.(?:[\s\u00a0]G\.)?$/.test(p));
  const last = people[people.length - 1];
  if (selfIdx === 0) return `${people[0]}, ${people[1]}, …, ${last}`;
  if (selfIdx === people.length - 1) return `${people[0]}, …, ${last}`;
  if (selfIdx > 0) return `${people[0]}, …, ${people[selfIdx]}, …, ${last}`;
  return `${people[0]}, ${people[1]}, …, ${last}`;
}

/** Splits an author list so Russell's own name can be set apart. */
export function authorParts(authors: string): { text: string; self: boolean }[] {
  return authors
    .split(SELF)
    .filter(Boolean)
    .map((text) => ({ text, self: /^Day,[\s\u00a0]R\.(?:[\s\u00a0]G\.)?$/.test(text) }));
}

/** A short word for where a link goes, shown as part of the link. */
export function linkKind(href: string): string {
  if (/doi\.org\//.test(href)) return 'DOI';
  if (/\.pdf($|[?#])/i.test(href)) return 'PDF';
  if (/abstractsonline\.com|spie\.org\/.+\/presentation\//.test(href)) return 'Abstract';
  return 'Website';
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}
