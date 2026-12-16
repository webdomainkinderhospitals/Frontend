// Corporate service groups: built from the admin-managed specialities
// (grouped by their `category`), falling back to the shipped catalogue for
// any group the database doesn't cover yet.

import { KOCHI_DEPARTMENT_LIST } from './kochi-departments.mjs';
import { centreServicePage } from './centre-service-pages.mjs';
import { sameService } from './service-aliases.mjs';

export const SERVICE_GROUPS = [
  {
    id: 'maternity',
    title: 'Maternity & Pregnancy',
    intro: 'From your first scan to your baby’s first vaccines — one seamless journey.',
    fallback: ['Obstetrics', 'Maternity', 'High Risk Pregnancy', 'Mother & Child Care Programme', 'Fetal Medicine', 'Labor & Delivery Pain Management', 'Lactation Support', 'ANC Classes'],
  },
  {
    id: 'fertility',
    title: 'Fertility & Gynaecology',
    intro: 'ART-certified IVF laboratories and senior fertility specialists.',
    fallback: ['Infertility Treatment', 'IVF', 'IUI', 'ICSI', 'Gynecology & Laparoscopic Surgery', 'Reproductive Medicine', 'Gynaec Oncology', "Women's Wellness"],
  },
  {
    id: 'children',
    title: "Children's Care",
    intro: 'From Level III NICU intensive care to everyday paediatrics.',
    fallback: ['Paediatrics', 'General Paediatrics', 'Paediatric Surgery', 'Neonatology', 'Paediatric Intensivist (PICU)', 'Paediatric Anesthesia', 'Paediatric Nephrology', 'Audiology & Speech Therapy'],
  },
  {
    id: 'allied',
    title: 'Allied & Wellness',
    intro: 'Complete care for the whole family, under one roof.',
    fallback: ['General Medicine', 'General Surgery', 'Dermatology & Cosmetology', 'Orthopaedics & Sports Med', 'Plastic & Cosmetic Surgery', 'General ENT', 'Anesthesiology & Pain', 'Dietetics & Nutrition', 'Physiotherapy'],
  },
];

const norm = (s) => String(s || '').trim().toLowerCase();

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// A doctor belongs to a service when their speciality matches its name —
// exactly, or as whole words of a wider label (e.g. "Infertility & IVF" →
// IVF), never inside another word ("Dentistry" is not ENT, "Neurology" is
// not Urology). A paediatric sub-speciality is not the adult department of
// the same name: "Paediatric Surgery & Paediatric Urology" is Paediatric
// Urology, not Urology.
const letter = (ch) => !!ch && /[a-z0-9]/.test(ch);
export function matchesService(docSpeciality, serviceName) {
  const d = norm(docSpeciality);
  const s = norm(serviceName);
  if (!d || !s) return false;
  if (d === s) return true;
  for (let at = d.indexOf(s); at !== -1; at = d.indexOf(s, at + 1)) {
    if (letter(d[at - 1]) || letter(d[at + s.length])) continue;
    if (!/\b(paediatric|pediatric)\s+$/.test(d.slice(0, at))) return true;
  }
  return false;
}

// Flat list of every corporate service with its slug and group.
export function allServices(specialities = []) {
  const list = [];
  for (const group of groupServices(specialities)) {
    for (const item of group.items) {
      list.push({ ...item, slug: slugify(item.name), group });
    }
  }
  return list;
}

// A speciality's page by its slug, or by another name the same speciality
// has gone by ("plastic-and-cosmetic-surgery" when the database lists
// "Plastic & Cosmetic"), so a link never lands on a missing page.
// The site spells it "Paediatric" (lib/spelling.mjs); an older
// "pediatric-…" link finds the same page.
const paediatricSlug = (slug) => String(slug || '').replace(/(^|-)pediatric/g, '$1paediatric');

export function findService(specialities, slug) {
  slug = paediatricSlug(slug);
  const all = allServices(specialities);
  for (const name of sameService(slug)) {
    const found = all.find((s) => s.slug === name);
    if (found) return found;
  }
  return undefined;
}

// A speciality page inside a centre's sub-site.
//
// A centre's own departments are tagged to it and so never appear in the group
// catalogue, which takes only untagged specialities. Resolve them first, then
// the catalogue, then a department named only by one of the centre's doctors —
// so a card on the centre's page never links to a page that doesn't exist.
export function findHospitalService(content, loc, slug) {
  slug = paediatricSlug(slug);
  const atLoc = (item) =>
    String(item?.location || '')
      .split(',')
      .some((l) => l.trim().toLowerCase() === String(loc?.name || '').trim().toLowerCase());

  const own = (content.specialities || []).filter((s) => s.published !== false && atLoc(s));
  const listed = (items) => items.map((s) => ({ name: s.name, description: s.description }));

  const mine = own.find((s) => slugify(s.name) === slug);
  if (mine) {
    const siblings = mine.category ? own.filter((s) => s.category === mine.category) : [];
    return {
      name: mine.name,
      description: mine.description,
      fullDescription: mine.fullDescription,
      slug,
      group: {
        id: '',
        title: mine.category || `Departments at Kinder ${loc.name}`,
        items: listed(siblings.length > 1 ? siblings : own),
      },
    };
  }

  const corporate = findService(content.specialities, slug);
  if (corporate) return corporate;

  // A doctor's speciality that is not a listed department still deserves a
  // page rather than a dead link from their card.
  const named = (content.doctors || [])
    .filter((d) => d.published !== false && atLoc(d) && d.speciality)
    .map((d) => d.speciality)
    .find((name) => slugify(name) === slug);
  if (!named) return null;
  return {
    name: named,
    description: '',
    slug,
    group: { id: '', title: `Departments at Kinder ${loc.name}`, items: listed(own) },
  };
}

// A doctor is also in a service filed under another name of the same
// department ("ENT" for the group's "General ENT", "Neonatology with Level 3
// NICU Care" for "Neonatology").
//
// Some of the group's services are cared for by a department of another
// name, as the hospital explained (23 Nov 2026): maternity is the
// obstetrics & gynaecology team, and IVF, IUI and ICSI are reproductive
// medicine (at Kinder Kochi, Dr. Abhishek Radhakrishnan and Dr. Priyanka).
const CARED_FOR_BY = {
  maternity: ['Obstetrics & Gynaecology', 'Obstetrics', 'Gynaecology'],
  'high-risk-pregnancy': ['Obstetrics & Gynaecology', 'Obstetrics'],
  ivf: ['Reproductive Medicine', 'Infertility'],
  iui: ['Reproductive Medicine', 'Infertility'],
  icsi: ['Reproductive Medicine', 'Infertility'],
  'infertility-and-ivf': ['Reproductive Medicine'],
};

export function doctorsForService(serviceName, doctors = []) {
  const key = pageKey(serviceName);
  const departments = CARED_FOR_BY[slugify(serviceName)] || [];
  return doctors.filter((d) => d.published !== false &&
    (matchesService(d.speciality, serviceName) ||
      Boolean(key && d.speciality && pageKey(d.speciality) === key) ||
      departments.some((name) => matchesService(d.speciality, name))));
}

// -> [{id, title, intro, items: [{name, description?}]}]
// Specialities the group's lists leave out (the hospital's request, 16 Dec
// 2026): the Specialities menu, the Specialities and Find Care pages, a care
// group's page and a speciality page's related list. Their pages still open,
// so a doctor's or a hospital's link to one never breaks, and their doctors
// are still listed.
const HIDDEN_FROM_LISTS = [
  'General Medicine', 'Endocrinology', 'Physiotherapy', 'Pathology', 'Gastroenterology', 'Geriatrics',
  'Dermatology', 'Dietetics & Nutrition', 'Radiodiagnosis', 'Radiology', 'Psychiatry & Clinical Psychology',
];
const hiddenSlugs = new Set(HIDDEN_FROM_LISTS.flatMap((name) => sameService(slugify(name))));
export const hiddenFromLists = (name) => hiddenSlugs.has(slugify(name));
export const listedServices = (groups = []) =>
  groups.map((g) => ({ ...g, items: g.items.filter((item) => !hiddenFromLists(item.name)) }));

export function groupServices(specialities = []) {
  const corporate = specialities.filter((s) => !s.location && s.published !== false);
  const groups = SERVICE_GROUPS.map((g) => {
    const own = corporate.filter((s) => s.category === g.title);
    return {
      ...g,
      items: own.length
        ? own.map((s) => ({ name: s.name, description: s.description, fullDescription: s.fullDescription }))
        : g.fallback.map((name) => ({ name })),
    };
  });
  return withKochiDepartments(groups);
}

// Every department Kinder Kochi has written a page for is a group speciality
// too, so its page (with the Kochi text, see ServiceBody) is in the group's
// Specialities list: a department the catalogue already covers under another
// name (Kochi's "Neonatology with Level 3 NICU Care" is the group's
// "Neonatology") gets its short description there if it has none; any other
// (Urology, Cardiology, Neurology…) is added — the Women & Fertility Centre's
// to Fertility & Gynaecology, the rest to Allied & Wellness.
const KOCHI = { name: 'Kochi', slug: 'kochi' };
const pageKey = (name) => centreServicePage(KOCHI, slugify(name))?.key;

// The short description the group's site shows for a speciality written by
// Kinder Kochi (under any of its names), so every centre shows the same.
export function specialityDescription(name) {
  const key = pageKey(name);
  return (key && KOCHI_DEPARTMENT_LIST.find((d) => pageKey(d.name) === key)?.description) || '';
}

function withKochiDepartments(groups) {
  const byKey = new Map();
  for (const g of groups) for (const item of g.items) {
    const key = pageKey(item.name);
    if (key) byKey.set(key, [...(byKey.get(key) || []), item]);
  }
  const extra = { allied: [], fertility: [] };
  for (const dept of KOCHI_DEPARTMENT_LIST) {
    const key = pageKey(dept.name);
    if (!key) continue;
    const items = byKey.get(key);
    if (items) {
      for (const item of items) if (!item.description) item.description = dept.description;
      continue;
    }
    const added = { name: dept.name, description: dept.description };
    byKey.set(key, [added]);
    extra[/women|fertility/i.test(dept.category) ? 'fertility' : 'allied'].push(added);
  }
  return groups.map((g) => (extra[g.id]?.length ? { ...g, items: [...g.items, ...extra[g.id]] } : g));
}

// Doctors whose speciality matches one of the group's service names.
export function doctorsForGroup(group, doctors = []) {
  return doctors.filter(
    (d) => d.published !== false && group.items.some((i) => matchesService(d.speciality, i.name))
  );
}
