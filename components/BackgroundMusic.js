'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './BackgroundMusic.module.css';

// Calm background music for the website: an original piece composed for
// Kinder Hospitals (soft pads, a gentle piano-like melody, D major, 60 bpm),
// looping seamlessly.
//
// It never starts on its own the first time: browsers forbid sound before
// a visitor taps, and a family looking for a hospital should not be met with
// it. The button turns it on; from then on it plays while they scroll, and
// on every page they open next it carries on from where it was (at once
// where the browser allows, else with their first tap or key on that page).
// The choice is remembered for their next visit. It pauses while the tab is
// in the background.
const SRC = '/audio/kinder-calm.mp3';
const VOLUME = 0.32;
const KEY = 'kinder-music';
const AT = 'kinder-music-at'; // where the track was, for the next page

const savedAt = () => { try { return Number(sessionStorage.getItem(AT)) || 0; } catch { return 0; } };
const saveAt = (t) => { try { sessionStorage.setItem(AT, String(t)); } catch { /* private mode */ } };

const remembered = () => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } };
const remember = (on) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ } };

export default function BackgroundMusic() {
  const audio = useRef(null);
  const button = useRef(null);
  const fade = useRef(0);
  const [on, setOn] = useState(false);       // the visitor wants music
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(false);   // a one-time "calm music" label

  // Volume glides instead of jumping.
  const glide = (to, ms, done) => {
    const a = audio.current; if (!a) return;
    cancelAnimationFrame(fade.current);
    const from = a.volume; const start = performance.now();
    const step = (now) => {
      const k = Math.min((now - start) / ms, 1);
      a.volume = from + (to - from) * k;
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

  // A visitor who left the music on: carry on at once if the browser allows,
  // else with their first tap or key (scrolling alone does not let a browser
  // play sound). A tap on the music button itself is left to the button.
  useEffect(() => {
    if (remembered()) {
      setOn(true);
      const events = ['pointerdown', 'keydown', 'touchend'];
      const off = () => events.forEach((e) => window.removeEventListener(e, first, true));
      const first = (e) => {
        if (button.current && button.current.contains(e.target)) { off(); return; }
        start().then((ok) => { if (ok) off(); });
      };
      start().then((ok) => { if (!ok) events.forEach((e) => window.addEventListener(e, first, true)); });
      return off;
    }
    // first visit: show the label for a few seconds, once
    let seen = false; try { seen = localStorage.getItem(KEY) !== null; } catch { seen = true; }
    if (!seen) { const t1 = setTimeout(() => setHint(true), 2500); const t2 = setTimeout(() => setHint(false), 9500); return () => { clearTimeout(t1); clearTimeout(t2); }; }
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

  const toggle = () => {
    setHint(false);
    if (playing) { setOn(false); remember(false); stop(); return; }
    setOn(true); remember(true); start();
  };

  return (
    <>
      <audio ref={audio} loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button
        ref={button}
        type="button"
        className={`${styles.music}${playing ? ` ${styles.playing}` : ''}${hint ? ` ${styles.hint}` : ''}`}
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? 'Pause the background music' : 'Play calm background music'}
        title={playing ? 'Pause music' : 'Play calm music'}
      >
        <span className={styles.icon} aria-hidden="true">
          {playing ? (
            <span className={styles.bars}><i /><i /><i /><i /></span>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
          )}
        </span>
        <span className={styles.label}>{playing ? 'Music on' : 'Calm music'}</span>
      </button>
    </>
  );
}
