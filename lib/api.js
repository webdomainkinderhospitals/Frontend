import { fallbackContent } from './fallback';
import { withoutDuplicateDoctors } from './doctor-duplicates.mjs';
import { withStudioPhotos } from './studio-photos.mjs';
import { withTeamPhotos } from './management-team.mjs';
import { withSuppliedProfiles } from './doctor-profiles.mjs';
import { withAranmulaDoctors } from './aranmula-doctors.mjs';
import { withKollamDoctors } from './kollam-doctors.mjs';
import { withKochiFinalPages } from './kochi-final-pages.mjs';
import { withSuppliedLeaders } from './supplied-leaders.mjs';
import { withoutDistrictName } from './place-names.mjs';
import { withPaediatricSpelling } from './spelling.mjs';
import { withCurrentLogos } from './event-logos.mjs';
import { withoutStubExcerpts } from './page-cleanup.mjs';
import { withoutConsultantTitles } from './doctor-titles.mjs';
import { withQualificationsSorted } from './doctor-profile.mjs';
import { withNewsArchive, MOVED_TO_NEWS } from './news.mjs';
import { SHOW_LEADERSHIP } from './leadership.mjs';
import { SHOW_PATIENT_STORIES } from './patient-stories.mjs';

const API = process.env.NEXT_PUBLIC_API_URL;

// Every doctor list the site shows goes through the same steps, whether it
// came from the CMS or from the backup copy: the doctors joining Aranmula and Kollam,
// the hospital's supplied profiles, duplicates folded, the latest studio and
// team portraits, and no "Consultant" titles. (The backup copy used to skip all but the last, so with
// the CMS unreachable the site showed old photos.)
function prepareDoctors(list) {
  return withQualificationsSorted(withoutConsultantTitles(withTeamPhotos(withStudioPhotos(withoutDuplicateDoctors(withSuppliedProfiles(withKollamDoctors(withAranmulaDoctors(list))))))));
}

// The bundled backup copy, with the hospital's news archive.
const BACKUP = withPaediatricSpelling(withoutDistrictName({ ...fallbackContent, doctors: prepareDoctors(fallbackContent.doctors), testimonials: SHOW_PATIENT_STORIES ? fallbackContent.testimonials : [], pages: withoutStubExcerpts(withCurrentLogos(withSuppliedLeaders(withKochiFinalPages(fallbackContent.pages)))).filter((p) => !MOVED_TO_NEWS.has(p.slug)), news: withNewsArchive(fallbackContent.news) }));

/**
 * Fetch the full site content from the backend CMS.
 * Falls back to the static content bundled with the app on ANY error
 * (missing env var, network failure, non-2xx response, invalid JSON).
 */
//
// While the site is being built a missing API falls back to the bundled copy.
// After that, a page that asks to `keepLastGood` throws instead, so Next keeps
// serving the last page built from the CMS and tries again on the next visit,
// rather than caching the backup copy as if it were the real content.
const BUILDING = process.env.NEXT_PHASE === 'phase-production-build';

export async function getContent({ keepLastGood = false } = {}) {
  if (!API) return BACKUP;
  let error;
  // A second try covers a backend that is still waking from idle.
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await fetchContent();
    } catch (err) {
      error = err;
    }
  }
  if (keepLastGood && !BUILDING) throw new Error(`[api] Content unavailable, keeping the last good page: ${error.message}`);
  console.warn('[api] Falling back to static content:', error.message);
  return BACKUP;
}

async function fetchContent() {
  const res = await fetch(`${API}/api/content`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`API responded with ${res.status}`);
  const data = await res.json();
  if (!data || typeof data !== 'object') throw new Error('Invalid API payload');

  // Merge with fallback so partially-filled APIs never break the layout.
  return withPaediatricSpelling(withoutDistrictName({
    pages: Array.isArray(data.pages) ? withoutStubExcerpts(withCurrentLogos(withSuppliedLeaders(withKochiFinalPages(data.pages)))).filter((p) => p.published !== false && !MOVED_TO_NEWS.has(p.slug) && (SHOW_LEADERSHIP || p.category !== 'Leadership')) : [],
    settings: { ...fallbackContent.settings, ...(data.settings || {}) },
    specialities: pick(data.specialities, fallbackContent.specialities),
    locations: pick(data.locations, fallbackContent.locations),
    doctors: prepareDoctors(pick(data.doctors, fallbackContent.doctors)),
    testimonials: SHOW_PATIENT_STORIES ? pick(data.testimonials, fallbackContent.testimonials) : [],
    news: withNewsArchive(Array.isArray(data.news) ? data.news : []),
    procedures: pick(data.procedures, fallbackContent.procedures),
    gallery: Array.isArray(data.gallery) ? data.gallery : [],
  }));
}

function pick(list, fallback) {
  if (!Array.isArray(list) || list.length === 0) return fallback;
  return [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}
