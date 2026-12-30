'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './BackgroundMusic.module.css';

// Background music for the website: "Fine Day Anthem", the track the
// hospital chose (30 Dec 2026), about 95 seconds, looping. Its loudness is
// matched to the earlier calm piece, so the same volume suits it, and its
// silent ending is trimmed so the loop runs on without a gap.
//
// It plays by itself (the hospital's request, 15 Dec 2026): the moment a
// page opens where the browser allows sound, else with the visitor's first
// tap, click or key anywhere on the page (browsers forbid sound before one;
// scrolling alone does not count). It plays on while they scroll, and on
// every page they open next it carries on from where it was. The button is
// its off switch (and on again); a visitor's "off" is remembered for their
// next visit. It pauses while the tab is in the background.
const SRC = '/audio/kinder-fine-day.mp3';
const VOLUME = 0.32;
const KEY = 'kinder-music';
const AT = 'kinder-music-at'; // where the track was, for the next page

const savedAt = () => { try { return Number(sessionStorage.getItem(AT)) || 0; } catch { return 0; } };
const saveAt = (t) => { try { sessionStorage.setItem(AT, String(t)); } catch { /* private mode */ } };

// on unless the visitor switched it off
const remembered = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
const remember = (on) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ } };

export default function BackgroundMusic() {
  const audio = useRef(null);
  const button = useRef(null);
  const fade = useRef(0);
  const [on, setOn] = useState(false);       // the visitor wants music
  const [playing, setPlaying] = useState(false);

  // Volume glides instead of jumping.
  const glide = (to, ms, done) => {
    const a = audio.current; if (!a) return;
    cancelAnimationFrame(fade.current);
    const from = a.volume; const start = performance.now();
    const step = (now) => {
      const k = Math.min((now - start) / ms, 1);
      a.volume = Math.min(1, Math.max(0, from + (to - from) * k));
      if (k < 1) fade.current = requestAnimationFrame(step); else if (done) done();
    };
    fade.current = requestAnimationFrame(step);
  };
  const start = () => {
    const a = audio.current; if (!a) return Promise.resolve(false);
    if (!a.src) { a.src = SRC; a.load(); const at = savedAt(); if (at) a.currentTime = at; }
    a.volume = 0;
    return a.play().then(() => { glide(VOLUME, 1800); return true; }).catch(() => false);
  };
  const stop = () => glide(0, 600, () => audio.current?.pause());

  // Music on (unless switched off): start at once if the browser allows,
  // else with the first tap, click or key. A tap on the music button itself
  // is left to the button (the off switch).
  useEffect(() => {
    if (remembered()) {
      setOn(true);
      const events = ['pointerdown', 'keydown', 'touchend', 'click'];
      const off = () => events.forEach((e) => window.removeEventListener(e, first, true));
      const first = (e) => {
        if (button.current && button.current.contains(e.target)) { off(); return; }
        start().then((ok) => { if (ok) off(); });
      };
      start().then((ok) => { if (!ok) events.forEach((e) => window.addEventListener(e, first, true)); });
      return off;
    }
    return undefined;
  }, []);

  // Remember where the track is, so the next page carries on from there.
  useEffect(() => {
    const keep = () => { const a = audio.current; if (a && a.src && !a.paused) saveAt(a.currentTime); };
    window.addEventListener('pagehide', keep);
    const t = setInterval(keep, 4000);
    return () => { window.removeEventListener('pagehide', keep); clearInterval(t); };
  }, []);

  // In a background tab the music rests; it returns with the visitor.
  useEffect(() => {
    const sync = () => {
      const a = audio.current; if (!a || !on) return;
      if (document.hidden) a.pause(); else if (a.src) a.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [on]);

  // The switch: on → off (remembered), off → on.
  const toggle = () => {
    if (on) { setOn(false); remember(false); stop(); return; }
    setOn(true); remember(true); start();
  };

  return (
    <>
      <audio ref={audio} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button
        ref={button}
        type="button"
        className={`${styles.music}${on ? ` ${styles.playing}` : ''}${playing ? ` ${styles.live}` : ''}`}
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? 'Background music is on: switch it off' : 'Background music is off: switch it on'}
        title={on ? 'Switch music off' : 'Switch music on'}
      >
        <span className={styles.icon} aria-hidden="true">
          {on ? (
            <span className={styles.bars}><i /><i /><i /><i /></span>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /><path d="M3 3l18 18" />
            </svg>
          )}
        </span>
        <span className={styles.label}>{on ? 'Music on' : 'Music off'}</span>
      </button>
    </>
  );
}
