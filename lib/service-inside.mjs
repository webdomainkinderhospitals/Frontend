// Specialities shown inside another speciality's page. The Maternity tile
// opens the gynaecology page (the hospital's requests, 15 Dec 2026): its
// title reads Gynaecology, it lists the gynaecology specialities (whose own
// pages sit under Fertility & Gynaecology), and Obstetrics & Gynaecology is
// listed neither there nor under Related services.
export const INSIDE = {
  maternity: {
    title: 'Gynaecology',
    match: /gyn/i,
    leaveOut: /^obstetrics\s*(&|and)\s*gyn/i,
    intro: 'Care for women at every stage — from pre-pregnancy check-ups and fertility advice to pregnancy, birth and the years after — by Kinder’s obstetrics and gynaecology team.',
  },
};

const slug = (s) => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const insideOf = (name) => INSIDE[slug(name)] || null;

// The name a speciality's page is shown under ("Maternity" → "Gynaecology").
export const shownName = (name) => insideOf(name)?.title || name;
