'use client';

import { useState } from 'react';
import { homeGallery, thumbOf, embedOf, placeOf } from '@/lib/gallery.mjs';
import styles from './Gallery.module.css';

// "Moments at Kinder" on the home page: the featured film plays large where it
// sits — its cover first, then the video with its controls — and "Open the
// Gallery" follows it straight away (the hospital asked for no photo strip
// under the film, 1 Dec 2026). From the admin's Gallery, or the built-in
// Water Birthing film.
export default function MomentsAtKinder({ gallery = [] }) {
  const { featured } = homeGallery(gallery, 0);
  const [playing, setPlaying] = useState(false);
  if (!featured) return null;

  return (
    <section id="moments" className={styles.moments} aria-labelledby="moments-title">
      <div className="container">
        <div className={styles.head}>
          <span className={styles.eyebrow}>Moments at Kinder</span>
          <h2 id="moments-title" className={styles.title}>See Kinder, <em>in motion</em></h2>
          <p className={styles.lead}>Step inside our hospitals — the spaces, the people and the celebrations that make every arrival special.</p>
        </div>

        {featured && (
          <div className={`${styles.film}${playing ? ` ${styles.filmOn}` : ''}`}>
            {playing ? (
              featured.kind === 'youtube'
                ? <iframe className={styles.filmMedia} src={embedOf(featured)} title={featured.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                : <video className={styles.filmMedia} src={featured.mediaUrl} poster={featured.posterUrl || undefined} controls autoPlay playsInline />
            ) : (
              <button type="button" className={styles.filmCover} onClick={() => setPlaying(true)} aria-label={`Play: ${featured.title}`}>
                {thumbOf(featured)
                  ? <img src={thumbOf(featured)} alt="" loading="lazy" />
                  : <video src={`${featured.mediaUrl}#t=1`} muted playsInline preload="metadata" aria-hidden="true" />}
                <span className={styles.filmShade} aria-hidden="true" />
                <span className={styles.play} aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
                </span>
                <span className={styles.filmText}>
                  <small>{placeOf(featured)} · Film</small>
                  <strong>{featured.title}</strong>
                  {featured.caption && <span>{featured.caption}</span>}
                </span>
              </button>
            )}
          </div>
        )}

        <div className={styles.more}>
          <a href="/gallery" className={styles.moreLink}>Open the Gallery <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>
  );
}
