'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Roadmap.module.css';

// Future roadmap: the hospital's map of the Kinder Hospitals coming next,
// brought to life. Once the map is on screen, each region lights up in turn,
// in the order of the plan: its point on the map pulses and its label rises
// as a crisp card over the artwork's own. Pointing at, tapping or tabbing to
// a point shows that region and pauses the tour. On phones, where the
// artwork's text is small, the stages follow as a list that lights up with
// the map. With reduced motion there is no tour and no pulse.
const PHASES = [
  { key: 'signed', label: 'Already signed', tone: 'green', places: ['Edappal', 'Kollam'] },
  { key: '2026', label: '2026 – 2027', tone: 'orange', places: ['Palakkad', 'Thrissur'] },
  { key: '2027', label: '2027 – 2028', tone: 'red', places: ['Kozhikode', 'Kottayam', 'Trivandrum'] },
];

// Where each region sits in the 1272×704 artwork: its label card
// [left, top, right, bottom], the side its pin is on, and its point on the map.
const W = 1272;
const H = 704;
const SPOTS = {
  Edappal: { card: [514, 169, 778, 246], pin: 'left', dot: [555.5, 487] },
  Kollam: { card: [915, 149, 1162, 220], pin: 'right', dot: [1125.5, 598.5] },
  Palakkad: { card: [685, 358, 932, 426], pin: 'left', dot: [720, 468.5] },
  Thrissur: { card: [439, 571, 685, 643], pin: 'right', dot: [649.5, 517.5] },
  Kozhikode: { card: [180, 239, 477, 303], pin: 'right', dot: [442.5, 472] },
  Kottayam: { card: [768, 280, 1014, 347], pin: 'right', dot: [979, 552.5] },
  Trivandrum: { card: [693, 615, 939, 685], pin: 'right', dot: [1177, 624.5] },
};

const STOPS = PHASES.flatMap((phase) => phase.places.map((place) => ({ place, phase })));
const STEP_MS = 2400;

const pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

const Pin = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" /><circle cx="12" cy="10" r="2.6" /></svg>
);

export default function Roadmap() {
  const sectionRef = useRef(null);
  const [active, setActive] = useState(-1); // the region lit by the tour
  const [held, setHeld] = useState(-1); // a region the visitor points at
  const [inView, setInView] = useState(false);
  const [still, setStill] = useState(false); // prefers reduced motion

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return undefined; }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The tour: one region after another while the map is in view and nobody
  // is pointing at a region.
  useEffect(() => {
    if (still || !inView || held !== -1) return undefined;
    setActive((i) => (i === -1 ? 0 : i));
    const id = setInterval(() => setActive((i) => (i + 1) % STOPS.length), STEP_MS);
    return () => clearInterval(id);
  }, [still, inView, held]);

  const shown = held !== -1 ? held : active;
  const shownPhase = shown === -1 ? null : STOPS[shown].phase.key;
  const hold = (i) => () => setHeld(i);
  const release = () => setHeld(-1);

  return (
    <section ref={sectionRef} id="roadmap" className={styles.section} aria-labelledby="roadmap-title">
      <div className="container">
        <div className={styles.srOnly}>
          <h2 id="roadmap-title">Future roadmap: expanding our health ecosystem, nurturing new communities</h2>
        </div>

        <figure className={styles.map}>
          <div className={styles.stage}>
            <img
              src="/home/future-roadmap.webp"
              width={W}
              height={H}
              loading="lazy"
              decoding="async"
              alt="Future roadmap map of Kerala. Already signed: Kinder Hospital Edappal and Kollam. 2026–2027: Palakkad and Thrissur. 2027–2028: Kozhikode, Kottayam and Trivandrum."
            />
            {STOPS.map(({ place, phase }, i) => {
              const spot = SPOTS[place];
              const [l, t, r, b] = spot.card;
              const on = shown === i;
              return (
                <div key={place} className={`${styles.spot} ${styles[phase.tone]}${on ? ` ${styles.on}` : ''}`}>
                  <span
                    className={`${styles.popup} ${spot.pin === 'left' ? styles.pinLeft : ''}`}
                    style={{ left: pct(l, W), top: pct(t, H), width: `calc(${pct(r - l, W)} + 0.9cqw)`, height: `calc(${pct(b - t, H)} + 0.9cqw)` }}
                    aria-hidden="true"
                  >
                    <span className={styles.popupPin}><Pin /></span>
                    <span className={styles.popupText}>
                      <small>Kinder Hospital</small>
                      <strong>{place}</strong>
                    </span>
                    <span className={styles.popupTag}>{phase.label}</span>
                  </span>
                  <button
                    type="button"
                    className={styles.dot}
                    style={{ left: pct(spot.dot[0], W), top: pct(spot.dot[1], H) }}
                    aria-label={`Kinder Hospital ${place}: ${phase.label}`}
                    aria-pressed={held === i}
                    onMouseEnter={hold(i)}
                    onMouseLeave={release}
                    onFocus={hold(i)}
                    onBlur={release}
                    onClick={() => setHeld((h) => (h === i ? -1 : i))}
                  >
                    <span className={styles.dotCore} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* The plan's three stages; the stage on show is lit */}
          <figcaption className={styles.legend}>
            {PHASES.map((phase) => (
              <span key={phase.key} className={`${styles.legendItem} ${styles[phase.tone]}${shownPhase === phase.key ? ` ${styles.on}` : ''}`}>
                <span className={styles.legendPin}><Pin /></span>
                <span>
                  <strong>{phase.label}</strong>
                  <small>{phase.places.join(' · ')}</small>
                </span>
              </span>
            ))}
          </figcaption>
        </figure>

        <ol className={styles.phases} aria-hidden="true">
          {PHASES.map((phase) => (
            <li key={phase.key} className={`${styles.phase} ${styles[phase.tone]}`}>
              <span className={styles.marker} aria-hidden="true"><Pin /></span>
              <h3>{phase.label}</h3>
              <ul>
                {phase.places.map((place) => (
                  <li key={place} className={shown !== -1 && STOPS[shown].place === place ? styles.on : ''}>
                    <span className={styles.pin} aria-hidden="true"><Pin /></span>
                    <span><small>Kinder Hospital</small><strong>{place}</strong></span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
