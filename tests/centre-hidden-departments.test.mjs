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

test('Kinder Aranmula drops Maternity, High Risk Pregnancy and Women\'s Wellness (3 Dec 2026)', async () => {
  const { withoutHiddenDepartments } = await import('../lib/centre-hidden-departments.mjs');
  const names = ['Obstetrics', 'Maternity', 'High Risk Pregnancy', 'Gynaecology', "Women's Wellness", 'Paediatrics', 'Neonatology', 'Radiology & Diagnostics'];
  assert.deepEqual(withoutHiddenDepartments(names.map((name) => ({ name })), 'Aranmula').map((s) => s.name),
    ['Obstetrics', 'Gynaecology', 'Paediatrics', 'Neonatology', 'Radiology & Diagnostics']);
});

test('Kinder Cherthala shows Orthopaedics & Sports Med as Orthopaedics, elsewhere unchanged (16 Dec 2026)', async () => {
  const { centreDepartmentName } = await import('../lib/centre-hidden-departments.mjs');
  assert.equal(centreDepartmentName('Orthopaedics & Sports Med', 'Cherthala'), 'Orthopaedics');
  assert.equal(centreDepartmentName('Orthopaedics & Sports Medicine', 'Cherthala'), 'Orthopaedics');
  assert.equal(centreDepartmentName('Urology', 'Cherthala'), 'Urology');
  assert.equal(centreDepartmentName('Orthopaedics & Sports Med', 'Kochi'), 'Orthopaedics & Sports Med');
});
