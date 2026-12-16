import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the home page plays Amala Paul\'s corporate film silently behind the headline', async () => {
  const { homeFilm, HOME_FILM } = await import('../lib/home-film.mjs');
  assert.equal(HOME_FILM, 'https://youtu.be/aryui8iY32A');
  const f = homeFilm();
  assert.equal(f.id, 'aryui8iY32A');
  assert.match(f.background, /youtube-nocookie\.com\/embed\/aryui8iY32A\?autoplay=1&mute=1&loop=1&playlist=aryui8iY32A&controls=0/);
  assert.match(f.background, /playsinline=1/);
  // the film plays from its own file, with its own still
  assert.equal(f.file, '/home/amala-paul-film.mp4');
  assert.equal(f.cover, '/home/amala-paul-film-poster.webp');
  assert.equal(homeFilm(HOME_FILM, '').cover, 'https://i.ytimg.com/vi/aryui8iY32A/hqdefault.jpg');
  // an address set in the admin wins; anything that is not a YouTube film keeps this one
  assert.equal(homeFilm('https://www.youtube.com/watch?v=abcdefghijk').id, 'abcdefghijk');
  assert.equal(homeFilm('not a film').id, 'aryui8iY32A');
});

test('the film plays from its own file once one is set, else from YouTube', async () => {
  const { homeFilm, HOME_FILM } = await import('../lib/home-film.mjs');
  assert.equal(homeFilm(HOME_FILM, '').file, '');
  assert.equal(homeFilm(HOME_FILM, ' https://cdn.example/amala-paul.mp4 ').file, 'https://cdn.example/amala-paul.mp4');
});
