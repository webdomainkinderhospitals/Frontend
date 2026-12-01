import { featureMenuPages } from '@/lib/kochi-features.mjs';
import { getContent } from '@/lib/api';
import { hospitalsOnly, slugOfLocation } from '@/lib/locations';

import TopBar from '@/components/TopBar';
import Header from '@/components/Header';
import HomeHero from '@/components/HomeHero';
import styles from './home.module.css';
import QuickBar from '@/components/QuickBar';
import PromoBanner from '@/components/PromoBanner';
import { promoSlides } from '@/lib/promo';
import { withEventBanners } from '@/lib/home-promos.mjs';
import Stats from '@/components/Stats';
import CelebratePregnancy from '@/components/CelebratePregnancy';
import PremiumBirthingCentre from '@/components/PremiumBirthingCentre';
import CoeGrid from '@/components/CoeGrid';
import MomentsAtKinder from '@/components/gallery/MomentsAtKinder';
import Doctors from '@/components/Doctors';
import Procedures from '@/components/Procedures';
import Care from '@/components/Care';
import Support from '@/components/Support';
import Testimonials from '@/components/Testimonials';
import News from '@/components/News';
import Accreditations from '@/components/Accreditations';
import Footer from '@/components/Footer';
import KinderChat from '@/components/KinderChat';
import ScrollEffects from '@/components/ScrollEffects';
import HomeInteractions from '@/components/HomeInteractions';
import Blueprint from '@/components/home/Blueprint';
import BrandAmbassador from '@/components/home/BrandAmbassador';
import Roadmap from '@/components/home/Roadmap';

export const revalidate = 60;

export default async function HomePage() {
  // If the CMS can't be reached, keep the last homepage built from it.
  const content = await getContent({ keepLastGood: true });
  const { settings, specialities, locations, doctors, testimonials, news, procedures } = content;
  // The group site presents the hospitals; each clinic is listed on its home
  // hospital's sub-site (Alappuzha under Cherthala).
  const hospitals = hospitalsOnly(locations || []);

  return (
    <>
      <TopBar settings={settings} locations={hospitals} />
      <Header settings={settings} locations={locations} specialities={specialities} pages={featureMenuPages(content.pages)} />
      <main className={styles.home}>
      <HomeHero settings={settings} locations={hospitals} />
      <QuickBar />
      {/* What patients look for first: our specialities and our doctors */}
      <CoeGrid />
      <Doctors doctors={doctors} locations={hospitals} />
      {/* The hero now plays the film; banners set for the hero slider join the announcements */}
      <PromoBanner slides={withEventBanners([...promoSlides(settings, 'heroSlide'), ...promoSlides(settings, 'homePromo')]
        .filter((s, i, all) => all.findIndex((o) => o.image === s.image) === i))} label="Kinder Hospitals announcements" />
      <Stats
        settings={settings}
        hospitals={hospitals.map((loc) => ({ slug: slugOfLocation(loc), name: loc.name }))}
      />
      <Blueprint />
      <CelebratePregnancy pages={content.pages} settings={settings} />
      <PremiumBirthingCentre pages={content.pages} settings={settings} />
      <BrandAmbassador />
      <MomentsAtKinder gallery={content.gallery} />
      <Procedures procedures={procedures} />
      <Care />
      <Support />
      <Testimonials testimonials={testimonials} />
      <News news={news} />
      <Accreditations />
      <Roadmap />
      </main>
      <Footer settings={settings} locations={locations} />
      <KinderChat content={content} />
      <HomeInteractions />
      <ScrollEffects />
    </>
  );
}
