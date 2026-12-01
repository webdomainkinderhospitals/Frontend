import { doctorsForGroup, slugify } from '@/lib/services';
import DoctorCard from '@/components/DoctorCard';
import SpecialityIcon from '@/components/SpecialityIcon';

// One care group (Maternity & Pregnancy, Fertility & Gynaecology, Children's
// Care, Allied & Wellness): its specialities, then its specialists. Used for
// every group on the Specialities page and alone on a group's own page.
export default function ServiceGroup({ group, doctors = [], icons, soft = false, heading = true }) {
  const team = doctorsForGroup(group, doctors);
  return (
    <section id={group.id} style={soft ? { background: 'var(--bg-soft)' } : undefined}>
      <div className="container">
        {heading && <div className="section-head">
          <div>
            <span className="section-eyebrow">{group.title}</span>
            <h2 className="section-title">{group.title}</h2>
            <p className="section-intro">{group.intro}</p>
          </div>
        </div>}
        <div className="svc-grid">
          {group.items.map((item) => (
            <a key={item.name} className="svc-card" href={`/services/${slugify(item.name)}`} title={item.description || undefined}>
              <SpecialityIcon name={item.name} icon={icons.get(item.name)} />
              <span>{item.name}</span>
            </a>
          ))}
        </div>
        {team.length > 0 && (
          <div className="svc-team">
            <h3 className="svc-team-title">Our {group.title} specialists</h3>
            <div className="hosp-doctor-grid">
              {team.map((doc) => <DoctorCard doc={doc} key={doc.id ?? doc.name} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
