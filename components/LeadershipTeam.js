import styles from './LeadershipTeam.module.css';

// A hospital's leaders in the About Us leadership design, at a smaller size
// (the hospital's request, 1 Dec 2026): a tall portrait with its name
// caption beside the designation, name, summary and a link to the full
// profile, sides alternating down the list. A leader without a photo shows
// their initials on the brand colour.
export default function LeadershipTeam({ leaders = [], base = '' }) {
  if (!leaders.length) return null;
  return <ol className={styles.list}>
    {leaders.map((l, i) => {
      // a leader may link elsewhere (About Us) or have no profile page yet
      const href = l.href === undefined ? `${base}/information/${l.slug}` : l.href;
      const label = String(l.role || '').split(/,\s*/)[0];
      return <li key={l.slug} className={`${styles.profile}${i % 2 ? ` ${styles.flip}` : ''}`}>
        <figure className={styles.media}>
          {l.photo ? <img src={l.photo} alt={`${l.name}${l.role ? `, ${l.role}` : ''}`} loading="lazy" /> : <span className={styles.initials} aria-hidden="true">{l.initials}</span>}
          <figcaption><strong>{l.name}</strong>{label && <span>{label}</span>}</figcaption>
        </figure>
        <div className={styles.text}>
          {label && <span className={styles.label}>{label}</span>}
          <h3>{l.name}</h3>
          {l.role && <p className={styles.role}>{l.role}</p>}
          {l.summary && <p className={styles.summary}>{l.summary}</p>}
          {href && <a className={styles.more} href={href}>Read profile <i aria-hidden="true">→</i></a>}
        </div>
      </li>;
    })}
  </ol>;
}
