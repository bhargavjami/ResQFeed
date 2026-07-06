import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';

const StatCard = ({ label, value, hint }) => (
  <div className="dashboard-stat">
    <span className="dashboard-stat__label">{label}</span>
    <div className="dashboard-stat__value">{value}</div>
    {hint && <span className="dashboard-stat__hint">{hint}</span>}
  </div>
);

const VolunteerDashboard = () => {
  return (
    <DashboardLayout role="volunteer">
      <div className="dashboard-stats">
        <StatCard label="Assigned Tasks" value="0" hint="Ready for pickup" />
        <StatCard label="In Progress" value="0" hint="Currently delivering" />
        <StatCard label="Completed" value="0" hint="Total deliveries" />
      </div>

      <div className="dashboard-panel">
        <div className="dashboard-panel__header">
          <h2 className="dashboard-panel__title">Your Tasks</h2>
        </div>
        <EmptyState
          icon="🚚"
          title="No tasks assigned"
          description="When an NGO accepts a donation, pickup and delivery tasks will appear here for you to manage."
        />
      </div>
    </DashboardLayout>
  );
};

export default VolunteerDashboard;
