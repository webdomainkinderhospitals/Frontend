// Tharattazhaku's logo: the hospital's Season 5 logo (30 Nov 2026; before it,
// the logo of 24 Nov without a season number) replaces any earlier logo
// wherever a page shows one — in its text (an image linked from
// kinderkochi.com) or its photo set. A new file name, so no browser keeps
// showing the old logo from its cache.
export const THARATTAZHAKU_LOGO = '/celebrate-pregnancy/tharattazhaku/tharattazhaku-season-5-logo.webp';
// The whole address — a full URL or a path on this site — so that nothing of
// the old one is left in front of the new.
const OLD_LOGO = /(?:https?:\/\/)?[^\s()"']*\/[^\s)"'/]*tharattazhak[^\s)"'/]*?(?:_s\d|season[-_ ]?\d|logo)[^\s)"'/]*\.(?:png|jpe?g|webp|svg)/gi;

const swap = (text) => (typeof text === 'string' ? text.replace(OLD_LOGO, THARATTAZHAKU_LOGO) : text);

export function withCurrentLogos(pages = []) {
  return pages.map((p) => {
    const next = { ...p, body: swap(p.body), imageUrl: swap(p.imageUrl), galleryUrls: swap(p.galleryUrls) };
    return next.body === p.body && next.imageUrl === p.imageUrl && next.galleryUrls === p.galleryUrls ? p : next;
  });
}
