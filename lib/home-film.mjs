import { youtubeId } from './gallery.mjs';

// Kinder Hospitals' corporate film with brand ambassador Amala Paul, played
// silently behind the home page's opening headline (1 Dec 2026).
export const HOME_FILM = 'https://youtu.be/aryui8iY32A';

// The film's YouTube addresses: the silent background loop (no controls, no
// related videos, the JS API on so the page can tell when it is playing), the
// player opened to watch it with sound, and YouTube's own cover, shown until
// the film starts.
export function homeFilm(url = HOME_FILM) {
  const id = youtubeId(url) || youtubeId(HOME_FILM);
  const base = `https://www.youtube-nocookie.com/embed/${id}`;
  return {
    id,
    background: `${base}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&playsinline=1&rel=0&enablejsapi=1`,
    watch: `${base}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
    cover: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}
