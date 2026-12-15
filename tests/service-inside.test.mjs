import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the Maternity tile opens as Gynaecology, without Obstetrics & Gynaecology in its lists (15 Dec 2026)', async () => {
  const { insideOf, shownName } = await import('../lib/service-inside.mjs');
  assert.equal(shownName('Maternity'), 'Gynaecology');
  assert.equal(shownName('Fetal Medicine'), 'Fetal Medicine');
  const inside = insideOf('Maternity');
  const names = ['Obstetrics & Gynaecology', 'Gynaec & Laparoscopic', 'Gynaec Oncology', 'Obstetrics and Gynaecology', 'Fetal Medicine'];
  assert.deepEqual(names.filter((n) => inside.match.test(n) && !inside.leaveOut.test(n)), ['Gynaec & Laparoscopic', 'Gynaec Oncology']);
  assert.equal(insideOf('Obstetrics'), null);
});
