import { doctorsForGroup } from '@/lib/services';
import DoctorCard from '@/components/DoctorCard';
import SpecialityPanel from '@/components/SpecialityPanel';

// One care group (Maternity & Pregnancy, Fertility & Gynaecology, Children's
// Care, Allied & Wellness) on its own page: its specialities first, as the
// department panel, then its specialists.
export default function ServiceGroup({ group, doctors = [], icons, tone = 'blue' }) {
  const team = doctorsForGroup(group, doctors);
  return (
    <>
      <section className="svc-panels-wrap">
        <div className="container">
          <SpecialityPanel group={group} icons={icons} tone={tone} />
        </div>
      </section>
      {team.length > 0 && (
        <section className="svc-specialists">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="section-eyebrow">Our specialists</span>
                <h2 className="section-title">{group.title} specialists</h2>
              </div>
            </div>
            <div className="hosp-doctor-grid">
              {team.map((doc) => <DoctorCard doc={doc} key={doc.id ?? doc.name} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
