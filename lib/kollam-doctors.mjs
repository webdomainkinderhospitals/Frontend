import { fitsName } from './doctor-profiles.mjs';

// Doctors in the Kinder Hospitals Kollam studio shoot (16 Dec 2026) who were
// not on the site yet. Each is added at Kollam with the department the
// hospital named on the photo (ENT, Physician, Casualty, OB&G); a doctor
// already listed at Kollam, or added there in the admin since, is left as
// they are. Their portraits come from lib/studio-photos.mjs. The backend adds
// the same doctors to the database (backend/src/lib/bootstrapKollam.js, v2).
const PLACE = 'Kollam';
export const KOLLAM_JOINING = [
  { name: 'Dr. Sarath', speciality: 'ENT', designation: '' },
  { name: 'Dr. Anoop V Kuruvilla', speciality: 'ENT', designation: '' },
  { name: 'Dr. Benny Cleetus', speciality: 'General Medicine', designation: 'Physician' },
  { name: 'Dr. Bincy Aneez', speciality: 'Obstetrics', designation: 'Obstetrics & Gynaecology' },
  { name: 'Dr. Rishna', speciality: 'Casualty & Emergency', designation: '' },
  { name: 'Dr. Sharu S John', speciality: 'Casualty & Emergency', designation: '' },
];

const places = (doc) => String(doc.location || '').split(',').map((s) => s.trim()).filter(Boolean);
const here = (doc) => places(doc).some((p) => p.toLowerCase() === PLACE.toLowerCase());
const words = (name) => String(name || '').toLowerCase().replace(/\bdr\b\.?/g, ' ').replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
const slug = (name) => words(name).join('-');

// Already at Kollam: the same name, or — for a doctor named by first name
// only ("Dr. Sarath") — a Kollam doctor with that first name.
const listed = (join, doctors) => doctors.some((d) => here(d) && (fitsName(join.name, d.name)
  || (words(join.name).length === 1 && words(d.name)[0] === words(join.name)[0])));

export function withKollamDoctors(doctors = []) {
  const added = KOLLAM_JOINING.filter((join) => !listed(join, doctors)).map((join) => ({
    id: `kollam-${slug(join.name)}`, name: join.name, designation: join.designation, speciality: join.speciality,
    location: PLACE, bio: '', fullBio: '', imageUrl: '', published: true,
  }));
  return added.length ? [...doctors, ...added] : doctors;
}
