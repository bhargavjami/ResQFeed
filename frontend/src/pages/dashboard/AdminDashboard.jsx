import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import Alert from '../../components/ui/Alert';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Button from '../../components/ui/Button';

import { adminService } from '../../services/adminService';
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

const AdminDashboard = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  // States
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [recentDonations, setRecentDonations] = useState([]);
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  // Users directories lists
  const [donors, setDonors] = useState([]);
  const [ngos, setNgos] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [userTab, setUserTab] = useState('donors'); // 'donors' | 'ngos' | 'volunteers'

  // Fetch Admin Stats
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getAdminDashboard();
      setStats(res.data.summary);
      setRecentDonations(res.data.recentDonations || []);

      if (currentPath === '/dashboard/admin/users') {
        const [donorsRes, ngosRes, volunteersRes] = await Promise.all([
          adminService.getAllDonors(),
          adminService.getAllNGOs(),
          adminService.getAllVolunteers(),
        ]);
        setDonors(donorsRes.data.donors || []);
        setNgos(ngosRes.data.ngos || []);
        setVolunteers(volunteersRes.data.volunteers || []);
      }
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPath]);

  return (
    <DashboardLayout role="admin">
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

      {/* Stats Summary row */}
      {stats && (
        <div className="dashboard-stats">
          <StatCard
            label="Total Platform Users"
            value={(stats.totalDonors || 0) + (stats.totalNGOs || 0) + (stats.totalVolunteers || 0)}
            hint="Donors, NGOs, and Volunteers"
            icon="👥"
          />
          <StatCard
            label="Total Donations Rescued"
            value={stats.totalDonations || '0'}
            hint="Created requests"
            icon="🍱"
          />
          <StatCard
            label="Successfully Delivered"
            value={stats.deliverySuccessfulDonations || '0'}
            hint="Delivered to families"
            icon="✅"
          />
          <StatCard
            label="Active Deliveries"
            value={
              (stats.acceptedDonations || 0) +
              (stats.awaitingConfirmationDonations || 0) +
              (stats.volunteerAssignedDonations || 0) +
              (stats.pickedUpDonations || 0) +
              (stats.deliveryCompletedDonations || 0)
            }
            hint="Currently in transit"
            icon="🚚"
          />
        </div>
      )}

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
          <LoadingSpinner />
        </div>
      )}

      {/* Subviews based on Location Pathname */}

      {/* 1. Overview */}
      {(currentPath === '/dashboard/admin' || currentPath === '/dashboard/admin/') && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">📈 Recent Platform Activity</h2>
          </div>
          {recentDonations.length === 0 ? (
            <EmptyState
              icon="📈"
              title="No recent donations"
              description="No food donations have been registered on the platform yet."
            />
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Food Description</th>
                    <th>Pickup Address</th>
                    <th>Status</th>
                    <th>Logged Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDonations.map((d) => (
                    <tr key={d._id}>
                      <td><strong>{d.foods?.[0]?.name}</strong> ({d.foods?.[0]?.quantity} {d.foods?.[0]?.unit})</td>
                      <td>{d.pickupAddress}</td>
                      <td>{getStatusBadge(d.status)}</td>
                      <td>{new Date(d.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 2. Manage Users */}
      {currentPath === '/dashboard/admin/users' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem' }}>
            <h2 className="dashboard-panel__title">👥 User Accounts Directory</h2>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
              <Button
                size="sm"
                variant={userTab === 'donors' ? 'primary' : 'outline'}
                onClick={() => setUserTab('donors')}
              >
                Donors ({donors.length})
              </Button>
              <Button
                size="sm"
                variant={userTab === 'ngos' ? 'primary' : 'outline'}
                onClick={() => setUserTab('ngos')}
              >
                NGOs ({ngos.length})
              </Button>
              <Button
                size="sm"
                variant={userTab === 'volunteers' ? 'primary' : 'outline'}
                onClick={() => setUserTab('volunteers')}
              >
                Volunteers ({volunteers.length})
              </Button>
            </div>
          </div>

          <div style={{ padding: '1rem' }}>
            {userTab === 'donors' && (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone Number</th>
                      <th>Account Status</th>
                      <th>Date Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donors.length === 0 ? (
                      <tr><td colSpan="4" style={{ textAlign: 'center' }}>No donors registered</td></tr>
                    ) : (
                      donors.map((d) => (
                        <tr key={d._id}>
                          <td><strong>{d.name}</strong></td>
                          <td>{d.phone}</td>
                          <td><span className="badge badge--success">{d.status}</span></td>
                          <td>{new Date(d.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {userTab === 'ngos' && (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name / Rep</th>
                      <th>Organization Name</th>
                      <th>Phone Number</th>
                      <th>Account Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ngos.length === 0 ? (
                      <tr><td colSpan="4" style={{ textAlign: 'center' }}>No NGOs registered</td></tr>
                    ) : (
                      ngos.map((n) => (
                        <tr key={n._id}>
                          <td><strong>{n.name}</strong></td>
                          <td>{n.organizationName}</td>
                          <td>{n.phone}</td>
                          <td><span className="badge badge--success">{n.status}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {userTab === 'volunteers' && (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Affiliated NGO</th>
                      <th>Phone Number</th>
                      <th>Duty Status</th>
                      <th>Account Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {volunteers.length === 0 ? (
                      <tr><td colSpan="5" style={{ textAlign: 'center' }}>No volunteers registered</td></tr>
                    ) : (
                      volunteers.map((v) => (
                        <tr key={v._id}>
                          <td><strong>{v.name}</strong></td>
                          <td>{v.organizationName || 'N/A'}</td>
                          <td>{v.phone}</td>
                          <td>
                            <span className={`badge ${v.availability === 'available' ? 'badge--success' : v.availability === 'on_delivery' ? 'badge--assigned' : 'badge--created'}`}>
                              {v.availability.replace('_', ' ')}
                            </span>
                          </td>
                          <td><span className="badge badge--success">{v.status}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Reports */}
      {currentPath === '/dashboard/admin/reports' && !loading && (
        <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr' }} className="fade-in">
          {/* Status metrics card */}
          <Card className="dashboard-panel">
            <div className="dashboard-panel__header">
              <h2 className="dashboard-panel__title">🍱 Donation Status Distribution Reports</h2>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Donation Status</th>
                      <th>Description</th>
                      <th>Quantity Logged</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><span className="badge badge--created">Created</span></td>
                      <td>Awaiting NGO acceptance</td>
                      <td><strong>{stats?.createdDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--accepted">Accepted</span></td>
                      <td>Awaiting driver assignment by NGO</td>
                      <td><strong>{stats?.acceptedDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--pending">Awaiting Confirmation</span></td>
                      <td>Awaiting donor pickup confirmation</td>
                      <td><strong>{stats?.awaitingConfirmationDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--assigned">Volunteer Assigned</span></td>
                      <td>Volunteer assigned and donor confirmed</td>
                      <td><strong>{stats?.volunteerAssignedDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--pickedup">Picked Up</span></td>
                      <td>Volunteer picked up food from donor</td>
                      <td><strong>{stats?.pickedUpDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--deliverycompleted">Delivery Completed</span></td>
                      <td>Volunteer marked delivery as completed, awaiting NGO verification</td>
                      <td><strong>{stats?.deliveryCompletedDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--success">Delivery Successful</span></td>
                      <td>Successfully delivered and verified by NGO</td>
                      <td><strong>{stats?.deliverySuccessfulDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--error">Cancelled</span></td>
                      <td>Cancelled by Donor or Volunteer rejecting</td>
                      <td><strong>{stats?.cancelledDonations || 0}</strong></td>
                    </tr>
                    <tr>
                      <td><span className="badge badge--expired">Expired</span></td>
                      <td>Donation expired before delivery completed</td>
                      <td><strong>{stats?.expiredDonations || 0}</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* 4. Analytics */}
      {currentPath === '/dashboard/admin/analytics' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">📊 Analytics Dashboard</h2>
          </div>
          <div style={{ padding: '2rem' }}>
            <EmptyState
              icon="📊"
              title="Analytics Dashboard - Coming Soon"
              description="Advanced analytics and insights will be available in the next update. Stay tuned for detailed reports, trends, and performance metrics."
            />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
