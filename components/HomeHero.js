'use client';

import { useEffect, useRef, useState } from 'react';
import { homeFilm } from '@/lib/home-film.mjs';
import styles from './HomeHero.module.css';

const appointment = '/book';

function Headline({ text }) {
  return String(text).split(/(<em>.*?<\/em>)/gis).map((part, i) =>
    /^<em>/i.test(part) ? <em key={i}>{part.slice(4, -5)}</em> : part);
}

// The home page opens on Kinder Hospitals' corporate film with Amala Paul,
// playing silently on a loop behind the headline. YouTube's cover stands in
// until the film is actually playing (and stays if autoplay is refused, the
// visitor prefers reduced motion, or the tab is in the background).
// A command to the YouTube player (its JS API, through postMessage).
function command(iframe, func) {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
}

export default function HomeHero({ settings = {}, locations = [] }) {
  const film = homeFilm(settings.heroVideoUrl);
  const frame = useRef(null);
  const [motionOk, setMotionOk] = useState(false);
  const [playing, setPlaying] = useState(false);
  const names = locations.map((l) => l.name).filter(Boolean);
  const seeded = /spanning 5 hospitals across Cherthala/.test(settings.heroSubtitle || '');
  const title = settings.heroTitle || 'Kindness at the heart of <em>every tiny heartbeat</em>';
  const text = settings.heroSubtitle && !seeded ? settings.heroSubtitle
    : `Personalised care for women, children and families${names.length ? ` across ${names.join(', ')}` : ''}. From your first consultation to every milestone that follows.`;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotionOk(!query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // The YouTube player reports its state to the page once asked to. The film
  // is shown only while it is actually playing: loading, paused, stopped or
  // refused autoplay (as Safari can on a Mac or iPhone), the cover stays, so
  // YouTube's play / pause buttons and loading screen are never seen.
  useEffect(() => {
    if (!motionOk) return undefined;
    const onMessage = (event) => {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(event.origin)) return;
      if (event.source !== frame.current?.contentWindow) return;
      let data = event.data;
      try { if (typeof data === 'string') data = JSON.parse(data); } catch { return; }
      const state = data?.info?.playerState;
      if (state === 1) setPlaying(true);
      else if (typeof state === 'number' && state !== 3) setPlaying(false); // buffering keeps the frame
      // once the player is ready, start it (muted) in case autoplay was held back
      if (data?.event === 'onReady' || (data?.event === 'initialDelivery')) command(frame.current, 'playVideo');
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [motionOk]);

  const listen = () => {
    const win = frame.current?.contentWindow;
    if (!win) return;
    const hello = () => win.postMessage(JSON.stringify({ event: 'listening', id: 'home-film', channel: 'widget' }), '*');
    hello(); setTimeout(hello, 600); setTimeout(hello, 1600);
  };

  // The silent loop pauses in background tabs.
  useEffect(() => {
    if (!frame.current || !motionOk) return undefined;
    const sync = () => command(frame.current, document.hidden ? 'pauseVideo' : 'playVideo');
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [motionOk]);

  return <section id="home" className={styles.hero} aria-label="Kinder Hospitals">
    <div className={styles.media} aria-hidden="true">
      <img className={styles.cover} src={film.cover} alt="" fetchPriority="high" decoding="async" />
      {motionOk && <iframe
        ref={frame}
        className={`${styles.film}${playing ? ` ${styles.playing}` : ''}`}
        src={film.background}
        title="Kinder Hospitals film (background)"
        tabIndex={-1}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={listen}
      />}
      <div className={styles.shade} />
    </div>
    <div className={`container ${styles.inner}`}>
      <div className={styles.copy}>
        <span className={styles.eyebrow}>Welcome to Kinder Medical Group</span>
        <h1><Headline text={title} /></h1>
        <p>{text}</p>
        <div className={styles.actions}>
          <a href="#hospitals" className="btn btn-primary">Find your nearest hospital <span aria-hidden="true">→</span></a>
          <a href={appointment} className={styles.book}>Book an appointment</a>
        </div>
      </div>
    </div>
  </section>;
}
