export default function Accreditations() {
  return (
    <div className="accred">
      <div className="container">
        {/* NABH alone, in the middle (the hospital's request, 1 Dec 2026) */}
        <div className="accred-strip accred-solo">
          <h4>Accredited by</h4>
          <div className="accred-badge accred-badge-image" title="NABH Accredited">
            <img src="/nabh-badge.png" alt="NABH — Patient Safety & Quality of Care, Accredited" loading="lazy" />
          </div>
        </div>
      </div>
    </div>
  );
}
