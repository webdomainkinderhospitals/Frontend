import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { withKollamDoctors, KOLLAM_JOINING } from '../lib/kollam-doctors.mjs';
import { studioPhotoFor, withStudioPhotos } from '../lib/studio-photos.mjs';

const kollam = (name, extra = {}) => ({ id: name, name, location: 'Kollam', imageUrl: '', ...extra });

test('the doctors from the Kollam shoot who were not listed are added at Kollam', () => {
  const out = withKollamDoctors([kollam('Dr. Karthik Prakash'), kollam('Dr. Deepthi Prem')]);
  const names = out.map((d) => d.name);
  for (const j of KOLLAM_JOINING) assert.ok(names.includes(j.name), j.name);
  assert.equal(out.length, 2 + KOLLAM_JOINING.length);
  const sharu = out.find((d) => d.name === 'Dr. Sharu S John');
  assert.equal(sharu.location, 'Kollam');
  assert.equal(sharu.speciality, 'Casualty & Emergency');
  assert.equal(out.find((d) => d.name === 'Dr. Benny Cleetus').designation, 'Physician');
});

test('a doctor already at Kollam, or added there in the admin, is not added twice', () => {
  const out = withKollamDoctors([kollam('Dr Sharu S. John'), kollam('Dr. Sarath Kumar'), kollam('Dr. Bincy Aneez')]);
  assert.equal(out.filter((d) => /sharu/i.test(d.name)).length, 1);
  assert.equal(out.filter((d) => /sarath/i.test(d.name)).length, 1);
  assert.equal(out.filter((d) => /bincy/i.test(d.name)).length, 1);
});

test('a namesake at another hospital does not stop the Kollam doctor being added', () => {
  const out = withKollamDoctors([{ id: 1, name: 'Dr. Sarath', location: 'Kochi' }]);
  assert.equal(out.filter((d) => d.name === 'Dr. Sarath').length, 2);
  assert.equal(out.find((d) => d.id === 1).location, 'Kochi');
});

test('every Kollam doctor in the shoot gets the new studio portrait', () => {
  const list = withKollamDoctors([
    kollam('Dr. Reshmy R Pillai'), kollam('Dr. Praveen Krishna K P'), kollam('Dr. Manju V K'),
    kollam('Dr. Jilu Fathima Y'), kollam('Dr. Beegam Raheena'), kollam('Dr. Deepthi Prem'), kollam('Dr. Karthik Prakash'),
  ]);
  const shown = withStudioPhotos(list);
  assert.equal(shown.length, 13);
  for (const d of shown) {
    assert.match(d.imageUrl, /^\/doctors\/studio\/kollam\/[a-z-]+\.webp$/, d.name);
    assert.ok(existsSync(new URL(`../public${d.imageUrl}`, import.meta.url)), d.imageUrl);
  }
  assert.equal(studioPhotoFor(kollam('Dr. Manju V K')), '/doctors/studio/kollam/manju-v-k.webp');
  assert.equal(studioPhotoFor(kollam('Dr. Karthik Prakash')), '/doctors/studio/kollam/karthik-prakash.webp');
});
