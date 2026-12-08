export default function AgentPanel() {
  return (
    <main className="page-shell">
      <div className="page-header">
        <h1 className="page-title">Agent panel</h1>
      </div>

      <section className="surface-card">
        <h2 className="section-heading">Parcel Status &amp; Hub Operations</h2>
        <p className="muted-copy">
          Delivery agents will update parcel transit milestones and toggle hub operational
          availability here once connected to the backend API.
        </p>
      </section>
    </main>
  );
}
