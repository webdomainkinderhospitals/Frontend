'use client';

import { useEffect, useRef, useState } from 'react';
import { homeFilm } from '@/lib/home-film.mjs';
import styles from './HomeHero.module.css';

const appointment = '/book';

function Headline({ text }) {
  return String(text).split(/(<em>.*?<\/em>)/gis).map((part, i) =>
    /^<em>/i.test(part) ? <em key={i}>{part.slice(4, -5)}</em> : part);
}

const Play = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
);

// The home page opens on Kinder Hospitals' corporate film with Amala Paul,
// playing silently on a loop behind the headline. YouTube's cover stands in
// until the film is actually playing (and stays if autoplay is refused, the
// visitor prefers reduced motion, or the tab is in the background). "Watch
// the film" opens it with sound and controls.
export default function HomeHero({ settings = {}, locations = [] }) {
  const film = homeFilm(settings.heroVideoUrl);
  const frame = useRef(null);
  const dialog = useRef(null);
  const [motionOk, setMotionOk] = useState(false);
  const [playing, setPlaying] = useState(false);
  const heard = useRef(false); // the player has reported its state at least once
  const [watching, setWatching] = useState(false);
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

  // The YouTube player reports its state to the page once asked to; the film
  // is shown from the moment it plays, so its loading screen is never seen.
  useEffect(() => {
    if (!motionOk) return undefined;
    const onMessage = (event) => {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(event.origin)) return;
      if (event.source !== frame.current?.contentWindow) return;
      let data = event.data;
      try { if (typeof data === 'string') data = JSON.parse(data); } catch { return; }
      if (data?.event === 'infoDelivery' || data?.event === 'onReady') heard.current = true;
      if (data?.info?.playerState === 1) setPlaying(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [motionOk]);

  const listen = () => {
    const win = frame.current?.contentWindow;
    if (!win) return;
    const hello = () => win.postMessage(JSON.stringify({ event: 'listening', id: 'home-film', channel: 'widget' }), '*');
    hello(); setTimeout(hello, 600); setTimeout(hello, 1600);
    // A player that never reports back is shown anyway once it has had time to start.
    setTimeout(() => { if (!heard.current) setPlaying(true); }, 5000);
  };

  // The silent loop pauses while the film plays with sound, and in background tabs.
  useEffect(() => {
    const win = frame.current?.contentWindow;
    if (!win || !motionOk) return undefined;
    const command = (func) => win.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
    const sync = () => command(watching || document.hidden ? 'pauseVideo' : 'playVideo');
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [watching, motionOk]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (watching && !d.open) d.showModal?.();
    if (!watching && d.open) d.close();
  }, [watching]);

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
        <button type="button" className={styles.watch} onClick={() => setWatching(true)}>
          <span className={styles.watchIcon}><Play /></span>
          <span><strong>Watch our film</strong><small>with Amala Paul, our brand ambassador</small></span>
        </button>
      </div>
    </div>

    <dialog ref={dialog} className={styles.dialog} aria-label="Kinder Hospitals film with Amala Paul"
      onClose={() => setWatching(false)}
      onClick={(e) => { if (e.target === e.currentTarget) setWatching(false); }}>
      <div className={styles.player}>
        <button type="button" className={styles.close} onClick={() => setWatching(false)} aria-label="Close the film">×</button>
        {watching && <iframe src={film.watch} title="Kinder Hospitals film with Amala Paul"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin" />}
      </div>
    </dialog>
  </section>;
}
