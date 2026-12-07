import { slugify } from '@/lib/services';
import { specialityIconUrl } from '@/lib/speciality-icons.mjs';

// One care group's specialities as the hospital department panel: deep blue,
// glass tiles, each icon in a round glass badge with the logo's red dot, an
// arrow to the speciality's page. The same look as a hospital's department
// menu, so the group site and the hospital sites read as one.
export default function SpecialityPanel({ group, icons, tone = 'blue', kicker = 'Kinder Hospitals', count = true }) {
  if (!group?.items?.length) return null;
  return (
    <section id={group.id} className={`csm-panel csm-panel-${tone} svc-panel`} aria-labelledby={`${group.id}-title`}>
      <div className="csm-panel-head">
        <div>
          <span className="csm-panel-kicker">{kicker}{count ? ` · ${group.items.length} specialities` : ''}</span>
          <h3 id={`${group.id}-title`}>{group.title}</h3>
          {group.intro && <p className="svc-panel-intro">{group.intro}</p>}
        </div>
      </div>
      <ul className="csm-grid">
        {group.items.map((item) => (
          <li key={item.name}>
            <a href={`/services/${slugify(item.name)}`} className="csm-dept" title={item.description || undefined}>
              <span className="csm-badge" aria-hidden="true">
                <span className="dept-ico" style={{ '--ico': `url(${specialityIconUrl(item.name, icons.get(item.name))})` }} />
              </span>
              <span>{item.name}</span>
              <svg className="csm-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
