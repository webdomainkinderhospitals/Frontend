import { doctorsForGroup } from '@/lib/services';
import DoctorCard from '@/components/DoctorCard';
import SpecialityPanel from '@/components/SpecialityPanel';

// One care group (Maternity & Pregnancy, Fertility & Gynaecology, Children's
// Care, Allied & Wellness) on its own page: its specialities first, as the
// department panel, then its specialists.
// `team` is the whole group, so a doctor whose speciality is left out of the
// list (lib/services.js) is still among the specialists.
export default function ServiceGroup({ group, team: teamGroup, doctors = [], icons, tone = 'blue' }) {
  const team = doctorsForGroup(teamGroup || group, doctors);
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
