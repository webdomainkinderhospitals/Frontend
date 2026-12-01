import { specialityIconUrl } from '@/lib/speciality-icons.mjs';

const WHATSAPP_BOOK = '/book';

// The care tiles open each group's own page (its specialities, then its
// specialists): Maternity Care, Kinder IVF, Surgical Care and Children's Care
// (the hospital's order, 1 Dec 2026). Every speciality is on /services.
const ITEMS = [
  {
    href: '/services/care/maternity',
    title: 'Maternity Care',
    spec: 'gynaecology', // from the hospital's speciality icon set
  },
  {
    href: '/services/care/fertility',
    title: 'Kinder IVF',
    spec: 'reproductive-medicine',
  },
  {
    href: '/services/care/allied',
    title: 'Surgical Care',
    spec: 'general-surgery',
  },
  {
    href: '/services/care/children',
    title: "Children's Care",
    spec: 'paediatrics',
  },
  {
    href: WHATSAPP_BOOK,
    title: 'Book Appointment',
    icon: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </>
    ),
  },
  {
    href: '#packages',
    title: 'Health Packages',
    icon: (
      <>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </>
    ),
  },
];

export default function QuickBar() {
  return (
    <div className="container">
      <div className="quick-bar">
        {ITEMS.map((item, i) => (
          <a
            key={i}
            href={item.href}
            className="quick-item"
            {...(item.external ? { target: '_blank', rel: 'noopener' } : {})}
          >
            <div className="quick-icon">
              {item.spec ? (
                <span className="spec-ico" style={{ '--ico': `url(${specialityIconUrl('', item.spec)})` }} aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  {item.icon}
                </svg>
              )}
            </div>
            <div className="quick-text">
              <strong>{item.title}</strong>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
