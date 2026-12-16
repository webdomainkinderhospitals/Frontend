import { notFound } from 'next/navigation';
import { getContent } from '@/lib/api';
import { groupServices, listedServices, SERVICE_GROUPS } from '@/lib/services';
import { iconsForList } from '@/lib/speciality-icons.mjs';
import SiteChrome from '@/components/SiteChrome';
import PageHero from '@/components/PageHero';
import ServiceGroup from '@/components/ServiceGroup';

export const revalidate = 60;

// One care group on its own page — the home page's Maternity Care, Kinder IVF,
// Surgical Care and Children's Care tiles open these: the group's
// specialities and its specialists, and the page ends with the last of them
// (the hospital's request, 1 Dec 2026). Every speciality stays together on
// /services.
export function generateStaticParams() {
  return SERVICE_GROUPS.map((g) => ({ group: g.id }));
}

export async function generateMetadata({ params }) {
  const { group } = await params;
  const g = SERVICE_GROUPS.find((x) => x.id === group);
  return g ? { title: `${g.title} · Kinder Hospitals`, description: g.intro } : { title: 'Specialities · Kinder Hospitals' };
}

export default async function CareGroupPage({ params }) {
  const { group } = await params;
  const content = await getContent();
  const whole = groupServices(content.specialities).find((x) => x.id === group);
  if (!whole) notFound();
  const [g] = listedServices([whole]);
  const icons = iconsForList(g.items.map((item) => item.name));
  return (
    <SiteChrome content={content}>
      <main>
        <PageHero crumb={g.title} trail={[{ label: 'Specialities', href: '/services' }]} eyebrow="Kinder Hospitals" titleHtml={g.title.replace(/&/g, '&amp;')} intro={g.intro} />
        <ServiceGroup group={g} team={whole} doctors={content.doctors} icons={icons} tone={g.id === 'maternity' || g.id === 'children' ? 'red' : 'blue'} />
      </main>
    </SiteChrome>
  );
}
