// "Paediatrics", the hospital's spelling (16 Dec 2026), wherever the site
// shows the word: departments, doctors' specialities, degrees and profiles,
// pages and news, whether they come from the CMS or the backup copy.
// "Pediatric Surgery" and "Paediatric Surgery" then read as one department.
// Addresses (slugs, links, photo paths) are left as they are, so no link
// changes.
const SKIP = new Set(['id', 'slug', 'href', 'url', 'imageUrl', 'heroImageUrl', 'photo', 'image', 'src', 'file', 'website', 'bookingUrl', 'videoUrl', 'fileName']);
const LINK = /^(https?:\/\/|\/|www\.)/i;

export const paediatric = (text) => String(text)
  .replace(/\bPEDIATRIC/g, 'PAEDIATRIC')
  .replace(/\bPediatric/g, 'Paediatric')
  .replace(/\bpediatric/g, 'paediatric');

const fix = (value, key = '') => {
  if (typeof value === 'string') return SKIP.has(key) || LINK.test(value) || !/pediatric/i.test(value) ? value : paediatric(value);
  if (Array.isArray(value)) return value.map((v) => fix(v));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fix(v, k)]));
  return value;
};

export function withPaediatricSpelling(content) {
  if (!content || !/pediatric/i.test(JSON.stringify(content))) return content;
  return fix(content);
}
