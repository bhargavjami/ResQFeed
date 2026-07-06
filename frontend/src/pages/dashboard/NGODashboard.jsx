import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';

const StatCard = ({ label, value, hint }) => (
  <div className="dashboard-stat">
    <span className="dashboard-stat__label">{label}</span>
    <div className="dashboard-stat__value">{value}</div>
    {hint && <span className="dashboard-stat__hint">{hint}</span>}
  </div>
);

const NGODashboard = () => {
  return (
    <DashboardLayout role="ngo">
      <div className="dashboard-stats">
        <StatCard label="Pending Requests" value="0" hint="Awaiting your response" />
        <StatCard label="Accepted" value="0" hint="Currently managing" />
        <StatCard label="Delivered" value="0" hint="Completed this month" />
      </div>

      <div className="dashboard-panel">
        <div className="dashboard-panel__header">
          <h2 className="dashboard-panel__title">Incoming Donation Requests</h2>
        </div>
        <EmptyState
          icon="📥"
          title="No requests yet"
          description="When nearby donors create donations, you'll see matching requests here to accept or decline."
        />
      </div>
    </DashboardLayout>
  );
};

export default NGODashboard;
