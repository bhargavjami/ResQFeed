import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Alert from '../../components/ui/Alert';
import Select from '../../components/ui/Select';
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

const NGODashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  // State
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [availableDonations, setAvailableDonations] = useState([]);
  const [acceptedDonations, setAcceptedDonations] = useState([]);
  const [deliveryCompletedDonations, setDeliveryCompletedDonations] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  // Volunteer creation state
  const [newVolName, setNewVolName] = useState('');
  const [newVolPhone, setNewVolPhone] = useState('');
  const [createdVolunteerCreds, setCreatedVolunteerCreds] = useState(null);

  // Selected volunteer assignment state map (donationId -> volunteerId)
  const [assignments, setAssignments] = useState({});

  // Delivery destination state map (donationId -> { destination, beneficiaryAddress })
  const [destinations, setDestinations] = useState({});

  // Fetch all dashboard data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, volunteersRes] = await Promise.all([
        dashboardService.getNGODashboard(),
        volunteerService.getVolunteers(),
      ]);
      setStats(statsRes.data.summary);
      setVolunteers(volunteersRes.data.volunteers || []);

      if (currentPath === '/dashboard/ngo/requests') {
        const availableRes = await donationService.getAvailableDonations();
        setAvailableDonations(availableRes.data.donations || []);
      } else if (currentPath === '/dashboard/ngo/accepted') {
        const acceptedRes = await donationService.getAcceptedDonations();
        setAcceptedDonations(acceptedRes.data.donations || []);
      } else if (currentPath === '/dashboard/ngo/verification') {
        const deliveryCompletedRes = await donationService.getVerificationDonations();
        setDeliveryCompletedDonations(deliveryCompletedRes.data.donations || []);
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

  // Accept Donation
  const handleAcceptDonation = async (donationId) => {
    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await donationService.acceptDonation(donationId);
      setAlertInfo({ type: 'success', message: 'Donation accepted! It is now listed under your Accepted tab.' });
      
      // Refresh available requests
      const availableRes = await donationService.getAvailableDonations();
      setAvailableDonations(availableRes.data.donations || []);

      // Refresh stats
      const statsRes = await dashboardService.getNGODashboard();
      setStats(statsRes.data.summary);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Assign Volunteer
  const handleAssignVolunteer = async (donationId) => {
    const volunteerId = assignments[donationId];
    const destination = destinations[donationId];

    if (!volunteerId) {
      setAlertInfo({ type: 'error', message: 'Please select an available volunteer first.' });
      return;
    }

    if (!destination || !destination.deliveryDestination) {
      setAlertInfo({ type: 'error', message: 'Please select a delivery destination first.' });
      return;
    }

    if (destination.deliveryDestination === 'beneficiary_address' && !destination.beneficiaryAddress) {
      setAlertInfo({ type: 'error', message: 'Please enter the beneficiary address.' });
      return;
    }

    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await donationService.assignVolunteer(donationId, volunteerId, destination.deliveryDestination, destination.beneficiaryAddress);
      setAlertInfo({ type: 'success', message: 'Volunteer proposed! Awaiting donor confirmation.' });

      // Refresh accepted list & stats
      const acceptedRes = await donationService.getAcceptedDonations();
      setAcceptedDonations(acceptedRes.data.donations || []);

      const statsRes = await dashboardService.getNGODashboard();
      setStats(statsRes.data.summary);

      // Refresh volunteer list
      const volunteersRes = await volunteerService.getVolunteers();
      setVolunteers(volunteersRes.data.volunteers || []);

      // Clear assignment and destination for this donation
      setAssignments({ ...assignments, [donationId]: '' });
      setDestinations({ ...destinations, [donationId]: { deliveryDestination: '', beneficiaryAddress: '' } });
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Register Volunteer
  const handleRegisterVolunteer = async (e) => {
    e.preventDefault();
    if (!newVolName || !newVolPhone) {
      setAlertInfo({ type: 'error', message: 'Please enter a name and phone number.' });
      return;
    }

    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      setCreatedVolunteerCreds(null);

      const res = await volunteerService.createVolunteer({
        name: newVolName,
        phone: newVolPhone,
      });

      setNewVolName('');
      setNewVolPhone('');

      setCreatedVolunteerCreds({
        name: res.data.volunteer.name,
        phone: res.data.volunteer.phone,
        password: res.data.temporaryPassword,
      });

      setAlertInfo({ type: 'success', message: 'Volunteer registered successfully!' });

      // Refresh volunteer list and stats
      const volunteersRes = await volunteerService.getVolunteers();
      setVolunteers(volunteersRes.data.volunteers || []);

      const statsRes = await dashboardService.getNGODashboard();
      setStats(statsRes.data.summary);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Verify Delivery
  const handleVerifyDelivery = async (donationId) => {
    if (!window.confirm('Are you sure you want to verify this delivery as successful?')) return;

    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await donationService.verifyDelivery(donationId);
      setAlertInfo({ type: 'success', message: 'Delivery verified successfully!' });

      // Refresh verification list & stats
      const deliveryCompletedRes = await donationService.getVerificationDonations();
      setDeliveryCompletedDonations(deliveryCompletedRes.data.donations || []);

      const statsRes = await dashboardService.getNGODashboard();
      setStats(statsRes.data.summary);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Filter available volunteers
  const availableVolunteers = volunteers.filter(
    (v) => v.status === 'active' && v.availability === 'available'
  );

  return (
    <DashboardLayout role="ngo">
      {/* Alert Messages */}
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
          label="Available Donations"
          value={stats?.availableDonations || '0'}
          hint="Donations awaiting NGO"
          icon="📥"
          tooltip="Food donations waiting for NGO acceptance"
        />
        <StatCard
          label="Accepted"
          value={stats?.acceptedDonations || '0'}
          hint="Awaiting driver assignment"
          icon="✅"
          tooltip="Accepted donations waiting for volunteer assignment"
        />
        <StatCard
          label="In Progress"
          value={
            (stats?.awaitingConfirmationDonations || 0) +
            (stats?.volunteerAssignedDonations || 0) +
            (stats?.pickedUpDonations || 0) +
            (stats?.deliveryCompletedDonations || 0)
          }
          hint="Driver assigned / in transit"
          icon="🚚"
          tooltip="Currently active pickup/delivery operations"
        />
        <StatCard
          label="Active Volunteers"
          value={`${stats?.availableVolunteers || '0'} / ${stats?.totalVolunteers || '0'}`}
          hint="Volunteers available"
          icon="👥"
          tooltip="Available volunteers ready for assignment"
        />
      </div>

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}>
          <LoadingSpinner />
        </div>
      )}

      {/* Subviews based on Location Pathname */}

      {/* 1. Overview */}
      {(currentPath === '/dashboard/ngo' || currentPath === '/dashboard/ngo/') && !loading && (
        <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr' }}>
          {/* Volunteer Registration Credentials Box */}
          {createdVolunteerCreds && (
            <Card className="dashboard-panel alert-box alert-box--success" style={{ display: 'block', padding: '1.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem', color: '#14532d', fontSize: '1.1rem' }}>
                🎉 Volunteer Account Generated!
              </h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                Use these details to log in as the volunteer and complete the pickup workflow:
              </p>
              <div style={{ fontFamily: 'monospace', fontSize: '1rem', background: '#ffffff', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid #bbf7d0', display: 'inline-block' }}>
                <div><strong>Phone Number:</strong> {createdVolunteerCreds.phone}</div>
                <div><strong>Temp Password:</strong> {createdVolunteerCreds.password}</div>
              </div>
              <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', opacity: 0.8 }}>
                * Note: The volunteer account starts as "Pending Verification" but is immediately active to receive assignments.
              </p>
            </Card>
          )}

          {/* Volunteers List Card */}
          <div className="dashboard-panel fade-in">
            <div className="dashboard-panel__header">
              <h2 className="dashboard-panel__title">👥 Registered Volunteers</h2>
            </div>
            {volunteers.length === 0 ? (
              <EmptyState
                icon="👥"
                title="No volunteers registered"
                description="Register a driver volunteer below to help pick up accepted food donations."
              />
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone Number</th>
                      <th>Availability</th>
                      <th>Account Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {volunteers.map((v) => (
                      <tr key={v._id}>
                        <td><strong>{v.name}</strong></td>
                        <td>{v.phone}</td>
                        <td>
                          <span className={`badge ${v.availability === 'available' ? 'badge--success' : v.availability === 'on_delivery' ? 'badge--assigned' : 'badge--created'}`}>
                            {v.availability.replace('_', ' ')}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${v.status === 'active' ? 'badge--success' : 'badge--pending'}`}>
                            {v.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Register Volunteer Form Card */}
          <Card className="dashboard-panel fade-in">
            <div className="dashboard-panel__header">
              <h2 className="dashboard-panel__title">➕ Register New Volunteer</h2>
            </div>
            <form onSubmit={handleRegisterVolunteer} style={{ padding: '1.5rem' }}>
              <div className="form-grid">
                <Input
                  label="Volunteer Name *"
                  required
                  placeholder="e.g. John Doe"
                  value={newVolName}
                  onChange={(e) => setNewVolName(e.target.value)}
                />
                <Input
                  label="Phone Number *"
                  type="text"
                  required
                  pattern="\d{10}"
                  title="Phone number must be exactly 10 digits"
                  placeholder="10-digit mobile number"
                  value={newVolPhone}
                  onChange={(e) => setNewVolPhone(e.target.value)}
                />
              </div>
              <div style={{ marginTop: '1.5rem' }}>
                <Button type="submit" loading={loading}>
                  Create Volunteer Driver
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* 2. Donation Requests (Available requests to accept) */}
      {currentPath === '/dashboard/ngo/requests' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">📥 Available Donations</h2>
          </div>
          <div style={{ padding: '1.5rem' }}>
            {availableDonations.length === 0 ? (
              <EmptyState
                icon="📥"
                title="No available donations"
                description="All food donations are accepted. When nearby donors list surplus food, they will appear here."
              />
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {availableDonations.map((d) => (
                  <Card key={d._id} style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface-solid)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                          {d.foods?.[0]?.name} ({d.foods?.[0]?.quantity} {d.foods?.[0]?.unit})
                        </h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          Listed by {d.donor?.name || 'Private Donor'} on {new Date(d.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <Button size="sm" onClick={() => handleAcceptDonation(d._id)}>
                        Accept Donation
                      </Button>
                    </div>

                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="detail-item__label">Address</span>
                        <span className="detail-item__value">{d.pickupAddress}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-item__label">Available Time</span>
                        <span className="detail-item__value">
                          {new Date(d.availableFrom).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(d.availableUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-item__label">Donor Phone</span>
                        <span className="detail-item__value">{d.donor?.phone || 'Private'}</span>
                      </div>
                      {d.notes && (
                        <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                          <span className="detail-item__label">Donor Notes</span>
                          <span className="detail-item__value" style={{ fontStyle: 'italic' }}>"{d.notes}"</span>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Accepted (Accepted donations - awaiting volunteer assignment) */}
      {currentPath === '/dashboard/ngo/accepted' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">✅ Accepted Food Donations</h2>
          </div>
          <div style={{ padding: '1.5rem' }}>
            {acceptedDonations.length === 0 ? (
              <EmptyState
                icon="✅"
                title="No accepted donations"
                description="Accepted donations waiting for driver assignment will show up here."
              />
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {acceptedDonations.map((d) => (
                  <Card key={d._id} style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface-solid)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                          {d.foods?.[0]?.name} ({d.foods?.[0]?.quantity} {d.foods?.[0]?.unit})
                        </h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          Donor: {d.donor?.name || 'Private'} · {d.donor?.phone || 'Private'}
                        </span>
                      </div>
                      <span className="badge badge--accepted">Accepted</span>
                    </div>

                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="detail-item__label">Address</span>
                        <span className="detail-item__value">{d.pickupAddress}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-item__label">Available Time</span>
                        <span className="detail-item__value">
                          {new Date(d.availableFrom).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(d.availableUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {d.notes && (
                        <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                          <span className="detail-item__label">Donor Notes</span>
                          <span className="detail-item__value" style={{ fontStyle: 'italic' }}>"{d.notes}"</span>
                        </div>
                      )}
                    </div>

                    {/* Volunteer Assignment Section */}
                    <div style={{ marginTop: '1rem', borderTop: '1px dashed var(--color-border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div style={{ flex: '1', minWidth: '240px' }}>
                          <Select
                            label="Assign Driver Volunteer"
                            placeholder="Select active driver..."
                            options={availableVolunteers.map((v) => ({
                              value: v._id,
                              label: `${v.name} (${v.phone})`,
                            }))}
                            value={assignments[d._id] || ''}
                            onChange={(e) =>
                              setAssignments({ ...assignments, [d._id]: e.target.value })
                            }
                          />
                        </div>
                        <div style={{ flex: '1', minWidth: '240px' }}>
                          <Select
                            label="Delivery Destination"
                            placeholder="Select destination..."
                            options={[
                              { value: 'ngo_office', label: 'Deliver to NGO Office' },
                              { value: 'beneficiary_address', label: 'Deliver to Beneficiary Address' },
                            ]}
                            value={destinations[d._id]?.deliveryDestination || ''}
                            onChange={(e) =>
                              setDestinations({
                                ...destinations,
                                [d._id]: { ...destinations[d._id], deliveryDestination: e.target.value, beneficiaryAddress: '' },
                              })
                            }
                          />
                        </div>
                      </div>
                      {destinations[d._id]?.deliveryDestination === 'beneficiary_address' && (
                        <div style={{ width: '100%' }}>
                          <Input
                            label="Beneficiary Address *"
                            placeholder="Enter complete beneficiary address"
                            value={destinations[d._id]?.beneficiaryAddress || ''}
                            onChange={(e) =>
                              setDestinations({
                                ...destinations,
                                [d._id]: { ...destinations[d._id], beneficiaryAddress: e.target.value },
                              })
                            }
                          />
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button onClick={() => handleAssignVolunteer(d._id)}>
                          Re-Confirm & Assign
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Delivery Verification (Awaiting NGO verification) */}
      {currentPath === '/dashboard/ngo/verification' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">✅ Delivery Verification</h2>
          </div>
          <div style={{ padding: '1.5rem' }}>
            {deliveryCompletedDonations.length === 0 ? (
              <EmptyState
                icon="✅"
                title="No deliveries awaiting verification"
                description="Deliveries marked as completed by volunteers will appear here for your verification."
              />
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {deliveryCompletedDonations.map((d) => (
                  <Card key={d._id} style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface-solid)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                          {d.foods?.[0]?.name} ({d.foods?.[0]?.quantity} {d.foods?.[0]?.unit})
                        </h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          Delivered by volunteer on {new Date(d.deliveredAt).toLocaleString()}
                        </span>
                      </div>
                      <Button size="sm" onClick={() => handleVerifyDelivery(d._id)}>
                        Delivery Successful
                      </Button>
                    </div>

                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="detail-item__label">Pickup Address</span>
                        <span className="detail-item__value">{d.pickupAddress}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-item__label">Delivery Destination</span>
                        <span className="detail-item__value">
                          {d.deliveryDestination === 'ngo_office' ? 'NGO Office' : d.beneficiaryAddress || 'N/A'}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-item__label">Volunteer</span>
                        <span className="detail-item__value">{d.assignedVolunteer?.name || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-item__label">Volunteer Phone</span>
                        <span className="detail-item__value">{d.assignedVolunteer?.phone || 'N/A'}</span>
                      </div>
                      {d.notes && (
                        <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                          <span className="detail-item__label">Donor Notes</span>
                          <span className="detail-item__value" style={{ fontStyle: 'italic' }}>"{d.notes}"</span>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default NGODashboard;
