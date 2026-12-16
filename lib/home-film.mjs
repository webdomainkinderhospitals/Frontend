import { youtubeId } from './gallery.mjs';

// Kinder Hospitals' corporate film with brand ambassador Amala Paul, played
// silently behind the home page's opening headline (1 Dec 2026).
export const HOME_FILM = 'https://youtu.be/aryui8iY32A';

// The same film as a video file (MP4) the website serves itself, which plays
// instead of YouTube: no player, no buttons, no YouTube buffering on phones.
// Made from the hospital's KINDER_HOSPITALS_HD_50_SEC.mp4 (16 Dec 2026): the
// letterbox bars cropped, the closing white logo card left out so the loop
// never flashes white, soft fades at both ends, silent, 1280 px wide, 3 MB.
// The poster is a still of Amala Paul from the film, shown until it plays.
export const HOME_FILM_FILE = '/home/amala-paul-film.mp4';
export const HOME_FILM_POSTER = '/home/amala-paul-film-poster.webp';

// The film's YouTube addresses: the silent background loop (no controls, no
// related videos, the JS API on so the page can tell when it is playing) and
// YouTube's own cover, shown until the film starts; and its own file, if any.
export function homeFilm(url = HOME_FILM, file = HOME_FILM_FILE) {
  const id = youtubeId(url) || youtubeId(HOME_FILM);
  const base = `https://www.youtube-nocookie.com/embed/${id}`;
  return {
    id,
    background: `${base}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&playsinline=1&rel=0&enablejsapi=1`,
    file: String(file || '').trim(),
    // the film's own still when it plays from its file, else YouTube's cover
    cover: String(file || '').trim() ? HOME_FILM_POSTER : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}
