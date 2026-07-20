import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Alert from '../../components/ui/Alert';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

import { donationService } from '../../services/donationService';
import { volunteerService } from '../../services/volunteerService';
import { dashboardService } from '../../services/dashboardService';

const StatCard = ({ label, value, hint, icon, tooltip }) => (
  <div className="dashboard-stat" title={tooltip || hint}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <span className="dashboard-stat__label">{label}</span>
        <div className="dashboard-stat__value">{value}</div>
      </div>
      <span style={{ fontSize: '1.75rem' }}>{icon}</span>
    </div>
    {hint && <span className="dashboard-stat__hint">{hint}</span>}
  </div>
);

const getStatusBadge = (status) => {
  const labels = {
    created: 'Created',
    accepted: 'Accepted',
    awaiting_confirmation: 'Awaiting Confirmation',
    volunteer_assigned: 'Volunteer Assigned',
    picked_up: 'Picked Up',
    delivery_completed: 'Delivery Completed',
    delivery_successful: 'Delivery Successful',
    cancelled: 'Cancelled',
    expired: 'Expired',
  };

  const badgeClass = `badge badge--${status.replace('_', '')}`;
  return <span className={badgeClass}>{labels[status] || status}</span>;
};

const VolunteerDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  // States
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [activeTask, setActiveTask] = useState(null);
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  // Fetch Dashboard Stats & Profile
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getVolunteerDashboard();
      console.log(res.data.summary);
      setStats(res.data.summary);
      setRecentTasks(res.data.recentDonations || []);

      if (currentPath === '/dashboard/volunteer/active') {
        try {
          const activeRes = await donationService.getMyAssignedDonation();
          setActiveTask(activeRes.data.donation);
        } catch (err) {
          // If 404, it means no active assigned delivery.
          setActiveTask(null);
        }
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentPath]);

  // Toggle Availability state
  const handleToggleAvailability = async () => {
    if (!stats) return;
    const currentAvail = stats.availability;
    
    // Disable switching if volunteer is currently executing a task
    if (['on_delivery', 'pending_confirmation'].includes(currentAvail)) {
      setAlertInfo({
        type: 'warning',
        message: 'Cannot change availability while you have a pending or active delivery task.',
      });
      return;
    }

    const nextAvail = currentAvail === 'available' ? 'not_available' : 'available';

    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await volunteerService.updateAvailability(nextAvail);
      setAlertInfo({ type: 'success', message: `Availability status updated to ${nextAvail.replace('_', ' ')}!` });
      
      // Refresh stats
      const res = await dashboardService.getVolunteerDashboard();
      setStats(res.data.summary);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Mark task as Picked Up
  const handleMarkPickedUp = async (donationId) => {
    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await donationService.markDonationPickedUp(donationId);
      setAlertInfo({ type: 'success', message: 'Task marked as Picked Up! You are now in transit.' });
      
      // Refresh task detail
      const activeRes = await donationService.getMyAssignedDonation();
      setActiveTask(activeRes.data.donation);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Mark task as Delivered
  const handleMarkDelivered = async (donationId) => {
    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await donationService.markDonationDelivered(donationId);
      setAlertInfo({ type: 'success', message: 'Food Donation delivered successfully! Thank you for your service.' });
      setActiveTask(null);

      // Redirect back to overview after brief delay
      setTimeout(() => navigate('/dashboard/volunteer'), 1500);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="volunteer">
      {/* Alert Banner */}
      {alertInfo.message && (
        <div style={{ marginBottom: '1.5rem' }}>
          <Alert
            type={alertInfo.type}
            message={alertInfo.message}
            onClose={() => setAlertInfo({ type: '', message: '' })}
          />
        </div>
      )}

      {/* Stats Summary Panel */}
      <div className="dashboard-stats">
        <StatCard
          label="Assigned Tasks"
          value={stats?.assignedDonations || '0'}
          hint="Pending your pickup"
          icon="🍱"
        />
        <StatCard
          label="In Progress"
          value={stats?.pickedUpDonations || '0'}
          hint="Currently in transit"
          icon="🚚"
        />
        <StatCard
          label="Completed"
          value={stats?.deliverySuccessfulDonations || '0'}
          hint="Total completed deliveries"
          icon="🌱"
        />
      </div>

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
          <LoadingSpinner />
        </div>
      )}

      {/* Subviews based on Location Pathname */}

      {/* 1. Overview */}
      {(currentPath === '/dashboard/volunteer' || currentPath === '/dashboard/volunteer/') && !loading && (
        <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr' }}>
          {/* Status & Availability Toggle Card */}
          <Card className="dashboard-panel fade-in">
            <div className="dashboard-panel__header">
              <h2 className="dashboard-panel__title">⚙️ Availability Settings</h2>
            </div>
            <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '0.25rem' }}>
                  Your current duty status is:
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: '700', textTransform: 'capitalize' }}>
                    {stats?.availability ? stats.availability.replace('_', ' ') : 'offline'}
                  </span>
                  {stats?.status === 'suspended' && (
                    <span className="badge badge--error">SUSPENDED</span>
                  )}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className={`status-pill-toggle ${stats?.availability === 'available' ? 'status-pill-toggle--active' : ''}`}
                  onClick={handleToggleAvailability}
                  disabled={['on_delivery', 'pending_confirmation'].includes(stats?.availability)}
                  style={{
                    opacity: ['on_delivery', 'pending_confirmation'].includes(stats?.availability) ? 0.6 : 1,
                    cursor: ['on_delivery', 'pending_confirmation'].includes(stats?.availability) ? 'not-allowed' : 'pointer',
                  }}
                >
                  <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: stats?.availability === 'available' ? 'var(--color-success)' : 'var(--color-text-muted)' }} />
                  {stats?.availability === 'available' ? 'Available (On Duty)' : 'Go Active (On Duty)'}
                </button>
              </div>
            </div>
          </Card>

          {/* Quick task lists panel */}
          <div className="dashboard-panel fade-in">
            <div className="dashboard-panel__header">
              <h2 className="dashboard-panel__title">🚚 Recent Tasks</h2>
              <Button size="sm" onClick={() => navigate('/dashboard/volunteer/active')}>
                View Active Delivery
              </Button>
            </div>
            {recentTasks.length === 0 ? (
              <EmptyState
                icon="📦"
                title="No history yet"
                description="Your delivery history will show up here as you accept and deliver meals."
              />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Food Item</th>
                      <th>Quantity</th>
                      <th>Pickup Address</th>
                      <th>Status</th>
                      <th>Assigned Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTasks.map((t) => (
                      <tr key={t._id}>
                        <td><strong>{t.foods?.[0]?.name}</strong></td>
                        <td>{t.foods?.[0]?.quantity} {t.foods?.[0]?.unit}</td>
                        <td>{t.pickupAddress}</td>
                        <td>{getStatusBadge(t.status)}</td>
                        <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. My Tasks List (historical tasks) */}
      {currentPath === '/dashboard/volunteer/tasks' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">📋 My Assigned Tasks</h2>
          </div>
          {recentTasks.length === 0 ? (
            <EmptyState
              icon="📦"
              title="No historical tasks"
              description="Your delivery history will show up here."
            />
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Food Item</th>
                    <th>Quantity</th>
                    <th>Pickup Address</th>
                    <th>Status</th>
                    <th>Assigned Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTasks.map((t) => (
                    <tr key={t._id}>
                      <td><strong>{t.foods?.[0]?.name}</strong></td>
                      <td>{t.foods?.[0]?.quantity} {t.foods?.[0]?.unit}</td>
                      <td>{t.pickupAddress}</td>
                      <td>{getStatusBadge(t.status)}</td>
                      <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. Active Deliveries (Pickup / Deliver Actions) */}
      {currentPath === '/dashboard/volunteer/active' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">📍 Active Delivery Task</h2>
          </div>
          <div style={{ padding: '1.5rem' }}>
            {!activeTask ? (
              <EmptyState
                icon="🚚"
                title="No active deliveries"
                description="You currently don't have any active pickup or delivery assignments. Go to Settings and make sure you are Available."
              />
            ) : (
              <Card style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface-solid)', padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text)' }}>
                      {activeTask.foods?.[0]?.name}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                      Quantity: <strong>{activeTask.foods?.[0]?.quantity} {activeTask.foods?.[0]?.unit}</strong>
                    </p>
                  </div>
                  <div>
                    {getStatusBadge(activeTask.status)}
                  </div>
                </div>

                <div className="detail-grid" style={{ gap: '1.5rem' }}>
                  <div className="detail-item">
                    <span className="detail-item__label">🏢 Managed By (NGO)</span>
                    <span className="detail-item__value">
                      {activeTask.assignedNGO?.organizationName || activeTask.assignedNGO?.name || 'Assigned NGO'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-item__label">📞 NGO Contact</span>
                    <span className="detail-item__value">
                      {activeTask.assignedNGO?.phone || 'No phone'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-item__label">📍 Pickup Address</span>
                    <span className="detail-item__value" style={{ fontWeight: '600' }}>
                      {activeTask.pickupAddress}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-item__label">🎯 Delivery Destination</span>
                    <span className="detail-item__value" style={{ fontWeight: '600' }}>
                      {activeTask.deliveryDestination === 'ngo_office' ? 'NGO Office' : activeTask.beneficiaryAddress || 'N/A'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-item__label">👤 Donor Contact</span>
                    <span className="detail-item__value">
                      {activeTask.pickupContact?.name || activeTask.donor?.name || 'Private Donor'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-item__label">📞 Donor Phone</span>
                    <span className="detail-item__value">
                      {activeTask.pickupContact?.phone || activeTask.donor?.phone || 'Private Phone'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-item__label">⏰ Delivery Window</span>
                    <span className="detail-item__value">
                      {new Date(activeTask.availableFrom).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(activeTask.availableUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {activeTask.notes && (
                    <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                      <span className="detail-item__label">📝 Special Notes</span>
                      <span className="detail-item__value" style={{ fontStyle: 'italic' }}>
                        "{activeTask.notes}"
                      </span>
                    </div>
                  )}
                </div>

                {/* Transition Action Buttons */}
                <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                  {activeTask.status === 'volunteer_assigned' && (
                    <Button loading={loading} onClick={() => handleMarkPickedUp(activeTask._id)}>
                      📦 Confirm Food Pickup
                    </Button>
                  )}
                  {activeTask.status === 'picked_up' && (
                    <Button loading={loading} onClick={() => handleMarkDelivered(activeTask._id)}>
                      🏁 Confirm Successful Delivery
                    </Button>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default VolunteerDashboard;
