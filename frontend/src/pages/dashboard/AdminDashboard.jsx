import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';

const StatCard = ({ label, value, hint }) => (
  <div className="dashboard-stat">
    <span className="dashboard-stat__label">{label}</span>
    <div className="dashboard-stat__value">{value}</div>
    {hint && <span className="dashboard-stat__hint">{hint}</span>}
  </div>
);

const AdminDashboard = () => {
  return (
    <DashboardLayout role="admin">
      <div className="dashboard-stats">
        <StatCard label="Total Users" value="0" hint="All registered accounts" />
        <StatCard label="Pending Verification" value="0" hint="NGOs & volunteers" />
        <StatCard label="Donations Today" value="0" hint="Created in last 24h" />
        <StatCard label="Completed" value="0" hint="Successfully delivered" />
      </div>

      <div className="dashboard-panel">
        <div className="dashboard-panel__header">
          <h2 className="dashboard-panel__title">Platform Overview</h2>
        </div>
        <EmptyState
          icon="📈"
          title="Analytics coming soon"
          description="Monitor user activity, donation trends, and platform health from this dashboard."
        />
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
