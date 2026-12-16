import test from 'node:test';
import assert from 'node:assert/strict';
import { withPaediatricSpelling, paediatric } from '../lib/spelling.mjs';
import { findHospitalService, findService } from '../lib/services.js';

test('the site spells it Paediatrics everywhere it shows the word', () => {
  assert.equal(paediatric('Pediatrics'), 'Paediatrics');
  assert.equal(paediatric('MBBS, MD (Pediatrics), Consultant Pediatrician'), 'MBBS, MD (Paediatrics), Consultant Paediatrician');
  assert.equal(paediatric('PEDIATRIC ICU, pediatric care'), 'PAEDIATRIC ICU, paediatric care');
  assert.equal(paediatric('Paediatrics'), 'Paediatrics');
  const content = {
    specialities: [{ name: 'Pediatric Surgery', slug: 'pediatric-surgery', location: 'Cherthala' }],
    doctors: [{ name: 'Dr. Chris Placid', bio: 'MBBS, MD (Pediatrics)', imageUrl: '/doctors/pediatric.webp' }],
    pages: [{ title: 'Pediatric care', body: 'See https://example.com/pediatrics', href: '/pediatrics' }],
  };
  const out = withPaediatricSpelling(content);
  assert.equal(out.specialities[0].name, 'Paediatric Surgery');
  assert.equal(out.specialities[0].slug, 'pediatric-surgery');
  assert.equal(out.doctors[0].bio, 'MBBS, MD (Paediatrics)');
  assert.equal(out.doctors[0].imageUrl, '/doctors/pediatric.webp');
  assert.equal(out.pages[0].title, 'Paediatric care');
  assert.equal(out.pages[0].href, '/pediatrics');
  const plain = { doctors: [{ name: 'Dr. A' }] };
  assert.equal(withPaediatricSpelling(plain), plain);
});

test('an older pediatric link still opens the page', () => {
  const content = withPaediatricSpelling({ specialities: [{ name: 'Pediatric Nephrology', location: 'Kochi', published: true }], doctors: [] });
  const found = findHospitalService(content, { name: 'Kochi' }, 'pediatric-nephrology');
  assert.equal(found?.name, 'Paediatric Nephrology');
  assert.equal(findHospitalService(content, { name: 'Kochi' }, 'paediatric-nephrology')?.name, 'Paediatric Nephrology');
  const group = withPaediatricSpelling({ specialities: [{ name: 'Pediatric Anesthesia', category: "Children's Care", published: true }] });
  assert.equal(findService(group.specialities, 'pediatric-anesthesia')?.name, 'Paediatric Anesthesia');
});
