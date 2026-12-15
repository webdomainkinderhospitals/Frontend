import ContentBody from '@/components/ContentBody';
import PageHero from '@/components/PageHero';
import DoctorCard from '@/components/DoctorCard';
import { allServices, doctorsForService, slugify, specialityDescription } from '@/lib/services';
import { byHospitalOrder } from '@/lib/hospital-order.mjs';
import { departmentHeadsFirst } from '@/lib/lead-doctors.mjs';
import { oneCardPerDoctor } from '@/lib/doctor-duplicates.mjs';
import { atLocation, locationsOf } from '@/lib/locations';
import SpecialityIcon from '@/components/SpecialityIcon';
import { iconsForList } from '@/lib/speciality-icons.mjs';
import { centreServicePage, faqSchema, withoutCentreName } from '@/lib/centre-service-pages.mjs';
import { groupServicePage } from '@/lib/group-service-pages.mjs';

// Specialities shown inside another speciality's page: Maternity includes
// the gynaecology team (the hospital's request, 15 Dec 2026), whose own
// specialities sit under Fertility & Gynaecology.
const INSIDE = {
  maternity: { title: 'Gynaecology', match: /gyn/i,
    // not repeated under Related services (the hospital's request, 15 Dec 2026)
    notRelated: /^obstetrics\s*(&|and)\s*gyn/i,
    intro: 'Maternity care at Kinder includes our gynaecology team — from pre-pregnancy check-ups and fertility advice to care for women after their baby is born.' },
};

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const enquire = (name, where) =>
  'https://api.whatsapp.com/send?phone=919746600600&text=' +
  encodeURIComponent(`Hello Kinder Hospitals, I would like to enquire about ${name}${where ? ` at Kinder ${where}` : ''}.`);

// One speciality page, rendered the same on the corporate site and inside a
// centre's sub-site. `base` is '' or '/hospitals/<slug>', and `loc` — set only
// on a sub-site — narrows the doctors to the ones practising at that centre.
export default function ServiceBody({ svc, content, base = '', loc = null }) {
  const here = loc ? loc.name : '';
  const all = doctorsForService(svc.name, content.doctors);
  const team = departmentHeadsFirst(loc ? byHospitalOrder(all.filter((d) => atLocation(d, loc.name)), loc.name) : oneCardPerDoctor(all), { oneDepartment: true });
  // Specialities this page includes (Maternity: gynaecology): a centre's own
  // departments on its sub-site, else the group's catalogue.
  const inside = INSIDE[slugify(svc.name)];
  const centreOwn = loc ? (content.specialities || []).filter((sp) => sp.published !== false && atLocation(sp, loc.name)) : [];
  const insideItems = inside
    ? [...new Map((centreOwn.length ? centreOwn : allServices(content.specialities))
      .filter((i) => inside.match.test(i.name) && i.name !== svc.name)
      .map((i) => [i.name, i])).values()]
    : [];
  const related = svc.group.items.filter((i) => i.name !== svc.name
    && !(inside?.notRelated && inside.notRelated.test(i.name))
    && !insideItems.some((x) => x.name === i.name));
  // The page's own icon comes first; its related specialities each get another.
  const icons = iconsForList([svc.name, ...related.map((i) => i.name), ...insideItems.map((i) => i.name)]);
  const centres = [...new Set(team.flatMap((d) => locationsOf(d)))];
  // A page the hospital has written in full for this speciality, if any. On
  // the group's own page and on any other centre's, the department text
  // Kinder Kochi wrote is shown as Kinder Hospitals' own, without the centre's
  // name — unless the speciality already has its own text in the admin.
  const own = loc ? centreServicePage(loc, slugify(svc.name)) : null;
  const page = own || (!svc.fullDescription ? withoutCentreName(centreServicePage({ slug: 'kochi' }, slugify(svc.name))) : null);
  // Where no hospital has written one, the group's own page for the
  // speciality (lib/group-service-pages.mjs).
  const general = !page && !svc.fullDescription ? groupServicePage(slugify(svc.name)) : null;
  const fullDescription = page ? page.fullDescription : svc.fullDescription || general?.fullDescription;
  const faqs = page?.faqs || general?.faqs || [];
  // the short description the group's site gives this speciality, where the
  // centre's own entry has none
  const description = svc.description || specialityDescription(svc.name);

  return (
    <main>
      <PageHero
        crumb={svc.name}
        eyebrow={loc ? `${svc.group.title} · Kinder ${here}` : svc.group.title}
        titleHtml={esc(page?.heading || svc.name)}
        icon={<SpecialityIcon name={svc.name} icon={icons.get(svc.name)} className="page-hero-icon" />}
        homeHref={base || '/'}
        homeLabel={loc ? `Kinder ${here}` : 'Home'}
        trail={[{ label: 'Specialities', href: loc ? `${base}#specialities` : '/services' }]}
        intro={
          page?.intro ||
          description ||
          general?.intro ||
          (loc
            ? `${svc.name} at Kinder ${here} — part of our ${svc.group.title.toLowerCase()} care, delivered under the protocols shared across every Kinder centre.`
            : `${svc.name} at Kinder Hospitals — part of our ${svc.group.title.toLowerCase()} care, delivered under shared protocols across every Kinder centre.`)
        }
      />

      {fullDescription && (
        <section><div className={`container${page || general ? ' svc-article' : ''}`}><ContentBody text={fullDescription} /></div></section>
      )}

      {faqs.length > 0 && (
        <section className="svc-faq-wrap">
          <div className="container svc-article">
            <span className="section-eyebrow">{`${svc.name} at Kinder ${own ? here : 'Hospitals'}`}</span>
            <h2 className="section-title">Frequently asked <em>questions</em></h2>
            <div className="svc-faqs">
              {faqs.map(([question, answer]) => (
                <details key={question} className="svc-faq">
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqs)).replace(/</g, '\\u003c') }} />
        </section>
      )}

      {insideItems.length > 0 && (
        <section className="svc-inside" aria-labelledby="svc-inside-title">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="section-eyebrow">Inside {svc.name}</span>
                <h2 id="svc-inside-title" className="section-title">{inside.title}</h2>
                <p className="section-intro">{inside.intro}</p>
              </div>
            </div>
            <div className="svc-grid">
              {insideItems.map((item) => (
                <a key={item.name} className="svc-card" href={`${base}/services/${slugify(item.name)}`} title={item.description || undefined}>
                  <SpecialityIcon name={item.name} icon={icons.get(item.name)} />
                  <span>{item.name}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Our specialists</span>
              <h2 className="section-title">
                Doctors for <em>{inside ? `${svc.name} & ${inside.title}` : svc.name}</em>
              </h2>
              {loc ? (
                <p className="section-intro">At Kinder {here}</p>
              ) : (
                centres.length > 0 && (
                  <p className="section-intro">
                    Available at {centres.map((c) => `Kinder ${c}`).join(' · ')}
                  </p>
                )
              )}
            </div>
            {loc && <a className="view-all" href={`${base}#doctors`}>All doctors at Kinder {here} →</a>}
          </div>
          {team.length > 0 ? (
            <div className="hosp-doctor-grid">
              {team.map((doc) => (
                <DoctorCard doc={doc} key={doc.id} base={base} hideHospitals={!!loc} />
              ))}
            </div>
          ) : (
            <div className="cta-strip">
              <div>
                <h3>Meet our {svc.name} team</h3>
                <p>
                  Our care coordinators will connect you with the right Kinder specialist
                  for {svc.name}{loc ? ` at Kinder ${here}` : ''}.
                </p>
              </div>
              <a href={enquire(svc.name, here)} target="_blank" rel="noopener" className="btn btn-primary">
                Enquire on WhatsApp →
              </a>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section style={{ background: 'var(--bg-soft)' }}>
          <div className="container">
            <div className="section-head">
              <div>
                <span className="section-eyebrow">{svc.group.title}</span>
                <h2 className="section-title">
                  Related <em>services</em>
                </h2>
              </div>
              <a href={loc ? `${base}#specialities` : `/services#${svc.group.id}`} className="view-all">
                {loc ? `All specialities at Kinder ${here}` : `All ${svc.group.title}`} →
              </a>
            </div>
            <div className="svc-grid">
              {related.map((item) => (
                <a
                  key={item.name}
                  className="svc-card"
                  href={`${base}/services/${slugify(item.name)}`}
                  title={item.description || undefined}
                >
                  <SpecialityIcon name={item.name} icon={icons.get(item.name)} />
                  <span>{item.name}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="hosp-cta-wrap">
        <div className="container">
          <div className="cta-strip">
            <div>
              <h3>{page?.cta || general?.cta || `Ready to talk to us about ${svc.name}?`}</h3>
              <p>
                {loc && loc.phone
                  ? `Call ${loc.phone} or message us on WhatsApp — our coordinators at Kinder ${here} will arrange your consultation.`
                  : 'Message us on WhatsApp and our coordinators will arrange your consultation.'}
              </p>
            </div>
            <a href={`${base}/book`} className="btn btn-primary">
              Book an Appointment →
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
