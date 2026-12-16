// Departments a centre asked to take off its own site's list (the two
// department cards, the Departments section and its "Other Specialities"
// window). Their pages still open from an old link; they are only no longer
// listed.
const HIDDEN = {
  cherthala: [
    // Women's Hospital & Fertility Centre
    'Maternity', 'High Risk Pregnancy', 'Mother & Child Care Programme', 'Labor & Delivery Pain Management',
    'Lactation Support', 'ANC Classes', 'Obstetrics & Gynaecology', 'Infertility & IVF', 'IVF', 'IUI', 'ICSI',
    'Gynaec Oncology', "Women's Wellness", 'General Paediatrics', 'Neonatology & Paediatrics',
    'Pediatric Intensivist (PICU)', 'Pediatric Anesthesia', 'Pediatric Nephrology', 'Audiology & Speech Therapy',
    // Other Specialities
    'Plastic & Cosmetic', 'Plastic & Cosmetic Surgery', 'Endocrinology', 'General ENT', 'Dietetics & Nutrition',
    'Physiotherapy', 'Radiodiagnosis', 'Pulmonology', 'Dentistry', 'Gastroenterology', 'Neurology',
    'Ophthalmology', 'Cardiology', 'Geriatrics',
  ],
  // Kinder Aranmula, 3 Dec 2026
  aranmula: ['Maternity', 'High Risk Pregnancy', "Women's Wellness"],
};

// "Labor & Delivery Pain Management" / "labour and delivery pain management"
const key = (name) => String(name || '').toLowerCase().replace(/&/g, ' and ').replace(/labour/g, 'labor').replace(/paediatric/g, 'pediatric').replace(/[^a-z0-9]/g, '');

export function withoutHiddenDepartments(specialities = [], locationName = '') {
  const hidden = HIDDEN[String(locationName).trim().toLowerCase()];
  if (!hidden) return specialities;
  const out = new Set(hidden.map(key));
  return specialities.filter((s) => !out.has(key(s?.name)));
}

// Departments a centre shows under a shorter name. The page and its link stay
// the same; only the name on the centre's site changes. Kinder Cherthala's
// "Orthopaedics & Sports Med" reads "Orthopaedics" (16 Dec 2026).
const RENAMED = {
  cherthala: {
    'Orthopaedics & Sports Med': 'Orthopaedics',
    'Orthopaedics & Sports Medicine': 'Orthopaedics',
    'Orthopaedics and Sports Medicine': 'Orthopaedics',
  },
};

// The name a department is shown under at a centre (its own name if unchanged).
export function centreDepartmentName(name, locationName = '') {
  const names = RENAMED[String(locationName).trim().toLowerCase()];
  if (!names) return name;
  const hit = Object.keys(names).find((n) => key(n) === key(name));
  return hit ? names[hit] : name;
}
