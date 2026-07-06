import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';

const StatCard = ({ label, value, hint }) => (
  <div className="dashboard-stat">
    <span className="dashboard-stat__label">{label}</span>
    <div className="dashboard-stat__value">{value}</div>
    {hint && <span className="dashboard-stat__hint">{hint}</span>}
  </div>
);

const DonorDashboard = () => {
  return (
    <DashboardLayout role="donor">
      <div className="dashboard-stats">
        <StatCard label="Active Donations" value="0" hint="Donations in progress" />
        <StatCard label="Completed" value="0" hint="Successfully delivered" />
        <StatCard label="Food Saved" value="0 kg" hint="Total quantity rescued" />
      </div>

      <div className="dashboard-panel">
        <div className="dashboard-panel__header">
          <h2 className="dashboard-panel__title">Recent Donations</h2>
        </div>
        <EmptyState
          icon="🍱"
          title="No donations yet"
          description="Create your first donation using voice, text, or a form. Your surplus food can feed someone in need."
          actionLabel="Create Donation"
          onAction={() => {}}
        />
      </div>
    </DashboardLayout>
  );
};

export default DonorDashboard;
