import { getContent } from '@/lib/api';
import { locationLabel } from '@/lib/locations';
import { groupServices } from '@/lib/services';
import SiteChrome from '@/components/SiteChrome';
import PageHero from '@/components/PageHero';
import ServiceGroup from '@/components/ServiceGroup';
import { iconsForList } from '@/lib/speciality-icons.mjs';

export const revalidate = 60;

export const metadata = {
  title: 'Services · Kinder Hospitals',
  description: 'Maternity, fertility & IVF, children’s care and allied wellness services across the Kinder network.',
};

const WHATSAPP =
  'https://api.whatsapp.com/send?phone=919746600600&text=' +
  encodeURIComponent('Hello Kinder Hospitals, I would like to know more about a service.');

export default async function ServicesPage() {
  const content = await getContent();
  const groups = groupServices(content.specialities);
  // One page, one set of pictures: no icon repeats across the groups.
  const icons = iconsForList(groups.flatMap((g) => g.items.map((item) => item.name)));
  return (
    <SiteChrome content={content}>
      <main>
        <PageHero
          crumb="Services"
          eyebrow="What We Do"
          titleHtml="Every speciality, <em>one promise of kindness</em>"
          intro="Comprehensive women's and children's healthcare — maternity, fertility, neonatology, paediatrics and allied specialities across all Kinder centres."
        />

        {groups.map((cat, idx) => <ServiceGroup key={cat.id} group={cat} doctors={content.doctors} icons={icons} soft={idx % 2 === 1} />)}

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
