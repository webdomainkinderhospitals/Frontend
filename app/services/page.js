import { getContent } from '@/lib/api';
import { doctorsForGroup, groupServices, listedServices } from '@/lib/services';
import SiteChrome from '@/components/SiteChrome';
import PageHero from '@/components/PageHero';
import SpecialityPanel from '@/components/SpecialityPanel';
import DoctorCard from '@/components/DoctorCard';
import { iconsForList } from '@/lib/speciality-icons.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'Specialities · Kinder Hospitals',
  description: 'Maternity, fertility & IVF, children’s care and allied specialities across the Kinder network, and the specialists who lead them.',
};

// Specialities: every speciality first, one department panel per care group
// (the hospital's request, 7 Dec 2026), then the specialists, grouped by
// care. Each doctor is listed once, under the first group that fits.
export default async function ServicesPage() {
  const content = await getContent();
  // Every group for the specialists; the panels leave out the specialities
  // the hospital asked to hide from the list (lib/services.js).
  const all = groupServices(content.specialities);
  const groups = listedServices(all);
  // One page, one set of pictures: no icon repeats across the groups.
  const icons = iconsForList(groups.flatMap((g) => g.items.map((item) => item.name)));
  const seen = new Set();
  const teams = all.map((group) => {
    const team = doctorsForGroup(group, content.doctors).filter((d) => {
      const key = d.id ?? d.name;
      return !seen.has(key) && seen.add(key);
    });
    return { group, team };
  }).filter((t) => t.team.length);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <SiteChrome content={content}>
      <main>
        <PageHero
          crumb="Specialities"
          eyebrow="What We Do"
          titleHtml="Every speciality, <em>one promise of kindness</em>"
          intro="Comprehensive women's and children's healthcare — maternity, fertility, neonatology, paediatrics and allied specialities across all Kinder centres."
        />

        <section className="svc-panels-wrap" aria-labelledby="all-specialities">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="section-eyebrow">All specialities</span>
                <h2 id="all-specialities" className="section-title">{total} specialities, four kinds of care</h2>
              </div>
            </div>
            <nav className="svc-jump" aria-label="Kinds of care">
              {groups.map((g) => <a key={g.id} href={`#${g.id}`}>{g.title}<small>{g.items.length}</small></a>)}
              {teams.length > 0 && <a href="#specialists" className="svc-jump-doctors">Our specialists</a>}
            </nav>
            <div className="svc-panels">
              {groups.map((g, i) => <SpecialityPanel key={g.id} group={g} icons={icons} tone={i % 2 === 0 ? 'red' : 'blue'} />)}
            </div>
          </div>
        </section>

        {teams.length > 0 && (
          <section id="specialists" className="svc-specialists" aria-labelledby="specialists-title">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="section-eyebrow">Our specialists</span>
                  <h2 id="specialists-title" className="section-title">The doctors behind every speciality</h2>
                </div>
              </div>
              {teams.map(({ group, team }) => (
                <div key={group.id} className="svc-team">
                  <h3 className="svc-team-title">{group.title}</h3>
                  <div className="hosp-doctor-grid">
                    {team.map((doc) => <DoctorCard doc={doc} key={doc.id ?? doc.name} />)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="hosp-cta-wrap">
          <div className="container">
            <div className="cta-strip">
              <div>
                <h3>Need a specialist?</h3>
                <p>Our care coordinators will guide you to the right department and doctor.</p>
              </div>
              <a href="/book" className="btn btn-primary">Book an Appointment →</a>
            </div>
          </div>
        </section>
      </main>
    </SiteChrome>
  );
}
