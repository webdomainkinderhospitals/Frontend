import { test } from 'node:test';
import assert from 'node:assert/strict';

test('Kinder Cherthala lists only the departments it kept (2 Dec 2026)', async () => {
  const { withoutHiddenDepartments } = await import('../lib/centre-hidden-departments.mjs');
  const names = ['Obstetrics', 'Maternity', 'Fetal Medicine', 'Labour & Delivery Pain Management', 'IVF', 'Reproductive Medicine',
    'Paediatrics', 'Paediatric Intensivist (PICU)', 'Pediatric Cardiology', 'General Medicine', 'Cardiology', 'Urology',
    'Plastic & Cosmetic', 'Psychiatry & Clinical Psychology', 'Anesthesiology & Pain', 'Ophthalmology'];
  const kept = withoutHiddenDepartments(names.map((name) => ({ name })), 'Cherthala').map((s) => s.name);
  assert.deepEqual(kept, ['Obstetrics', 'Fetal Medicine', 'Reproductive Medicine', 'Paediatrics', 'Pediatric Cardiology',
    'General Medicine', 'Urology', 'Psychiatry & Clinical Psychology', 'Anesthesiology & Pain']);
  // other centres keep their whole list
  assert.equal(withoutHiddenDepartments(names.map((name) => ({ name })), 'Kochi').length, names.length);
});
