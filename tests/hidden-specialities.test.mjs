import test from 'node:test';
import assert from 'node:assert/strict';
import { groupServices, listedServices, allServices, findService, hiddenFromLists } from '../lib/services.js';

const HIDDEN = ['General Medicine', 'Endocrinology', 'Physiotherapy', 'Pathology', 'Gastroenterology', 'Geriatrics',
  'Dermatology', 'Dietetics & Nutrition', 'Radiodiagnosis', 'Radiology', 'Psychiatry & Clinical Psychology'];
const KEPT = ['General Surgery', 'Plastic & Cosmetic', 'General ENT', 'Anesthesiology & Pain', 'Orthopaedics & Sports Med',
  'Urology', 'Pulmonology', 'Dentistry', 'Neurology', 'Ophthalmology', 'Cardiology'];

test('the marked specialities are left out of the group lists, the rest stay', () => {
  const specialities = [...HIDDEN, ...KEPT].map((name, i) => ({ id: i, name, category: 'Allied & Wellness', published: true }));
  const allied = listedServices(groupServices(specialities)).find((g) => g.id === 'allied');
  const names = allied.items.map((i) => i.name);
  for (const name of HIDDEN) assert.ok(!names.includes(name), name);
  for (const name of KEPT) assert.ok(names.includes(name), name);
  // the pages still open
  for (const name of HIDDEN) assert.ok(allServices(specialities).some((s) => s.name === name), name);
  assert.equal(findService(specialities, 'general-medicine')?.name, 'General Medicine');
});

test('a speciality is hidden under its other names too', () => {
  assert.equal(hiddenFromLists('Dermatology & Cosmetology'), true);
  assert.equal(hiddenFromLists('dermatology'), true);
  assert.equal(hiddenFromLists('Radiology & Diagnostics'), false);
  assert.equal(hiddenFromLists('General Surgery'), false);
});
