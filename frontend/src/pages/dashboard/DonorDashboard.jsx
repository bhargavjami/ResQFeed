import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Alert from '../../components/ui/Alert';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

import { parseDonation } from '../../services/aiService';
import { donationService } from '../../services/donationService';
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

// Parse raw text-based times (like "6 PM") into local YYYY-MM-DDTHH:MM datetime strings for input
const parseTimeToTodayLocalISO = (timeStr) => {
  if (!timeStr) return '';
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(timeStr)) {
    return timeStr.slice(0, 16);
  }

  const now = new Date();
  let hours = 12;
  let minutes = 0;

  const timeClean = timeStr.trim().toLowerCase();
  const match = timeClean.match(/(\d+)(?::(\d+))?\s*(pm|am)?/);
  if (match) {
    let h = parseInt(match[1], 10);
    let m = match[2] ? parseInt(match[2], 10) : 0;
    let period = match[3];

    if (period === 'pm' && h < 12) h += 12;
    else if (period === 'am' && h === 12) h = 0;

    hours = h;
    minutes = m;
  } else {
    const parsedDate = new Date(timeStr);
    if (!isNaN(parsedDate.getTime())) {
      const yyyy = parsedDate.getFullYear();
      const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
      const dd = String(parsedDate.getDate()).padStart(2, '0');
      const hh = String(parsedDate.getHours()).padStart(2, '0');
      const min = String(parsedDate.getMinutes()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
    }
  }

  now.setHours(hours, minutes, 0, 0);
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
};

const DonorDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  // Global State
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [donations, setDonations] = useState([]);
  const [alertInfo, setAlertInfo] = useState({ type: '', message: '' });

  // Geolocation Coordinates (Fallback to Gachibowli, Hyderabad)
  const [coords, setCoords] = useState({ latitude: 17.4483, longitude: 78.3741 });

  // Creation/AI State
  const [donationText, setDonationText] = useState('');
  const [parsedDonation, setParsedDonation] = useState(null);
  const [formData, setFormData] = useState({
    foodName: '',
    quantity: '',
    unit: '',
    pickupAddress: '',
    availableFrom: '',
    availableUntil: '',
    contactName: '',
    contactPhone: '',
    notes: '',
  });

  // Fetch coordinates on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => console.log('Using default Hyderabad coordinates')
      );
    }
  }, []);

  // Fetch Dashboard Stats and Donations
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, donationsRes] = await Promise.all([
        dashboardService.getDonorDashboard(),
        donationService.getMyDonations(),
      ]);

      setStats(statsRes.data.summary);
      setDonations(donationsRes.data.donations);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [currentPath]);

  // Handle AI Parse Request
  const handleParseAI = async () => {
    if (!donationText.trim()) {
      setAlertInfo({ type: 'error', message: 'Please enter a description for the AI to parse.' });
      return;
    }

    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });

      const data = await parseDonation(donationText);

      setParsedDonation(data);
      setFormData({
        foodName: data.foods?.[0]?.name || '',
        quantity: data.foods?.[0]?.quantity || '',
        unit: data.foods?.[0]?.unit || 'plates',
        pickupAddress: data.pickupAddress || '',
        availableFrom: parseTimeToTodayLocalISO(data.availableFrom),
        availableUntil: parseTimeToTodayLocalISO(data.availableUntil),
        contactName: data.pickupContact?.name || '',
        contactPhone: data.pickupContact?.phone || '',
        notes: data.notes || '',
      });
      setAlertInfo({ type: 'success', message: 'Details successfully extracted from text!' });
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Submit Donation Form
  const handleSubmitDonation = async (e) => {
    e.preventDefault();
    if (!formData.foodName || !formData.quantity || !formData.unit || !formData.pickupAddress || !formData.availableFrom || !formData.availableUntil) {
      setAlertInfo({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });

      const payload = {
        foods: [
          {
            name: formData.foodName,
            quantity: Number(formData.quantity),
            unit: formData.unit,
          },
        ],
        pickupAddress: formData.pickupAddress,
        location: {
          latitude: coords.latitude,
          longitude: coords.longitude,
        },
        availableFrom: new Date(formData.availableFrom).toISOString(),
        availableUntil: new Date(formData.availableUntil).toISOString(),
        pickupContact: {
          name: formData.contactName,
          phone: formData.contactPhone,
        },
        notes: formData.notes,
        aiGenerated: parsedDonation !== null,
      };

      await donationService.createDonation(payload);
      setAlertInfo({ type: 'success', message: 'Donation created and listed successfully!' });
      
      // Reset form
      setDonationText('');
      setParsedDonation(null);
      setFormData({
        foodName: '',
        quantity: '',
        unit: '',
        pickupAddress: '',
        availableFrom: '',
        availableUntil: '',
        contactName: '',
        contactPhone: '',
        notes: '',
      });

      // Redirect to My Donations
      setTimeout(() => navigate('/dashboard/donor/donations'), 1000);
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Confirm / Reject Volunteer Assignment
  const handleConfirmAssignment = async (donationId, confirmDecision) => {
    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await donationService.confirmDonation(donationId, confirmDecision);
      setAlertInfo({
        type: 'success',
        message: confirmDecision 
          ? 'Volunteer assignment confirmed successfully!'
          : 'Assignment declined and donation cancelled.',
      });
      fetchDashboardData();
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Cancel Donation
  const handleCancelDonation = async (donationId) => {
    if (!window.confirm('Are you sure you want to cancel this food donation?')) return;
    try {
      setLoading(true);
      setAlertInfo({ type: '', message: '' });
      await donationService.cancelDonation(donationId);
      setAlertInfo({ type: 'success', message: 'Donation cancelled successfully.' });
      fetchDashboardData();
    } catch (err) {
      setAlertInfo({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Calculate Total Food Rescued quantity (kg/plates)
  const calculateFoodSaved = () => {
    if (!donations || donations.length === 0) return '0';
    const total = donations
      .filter((d) => d.status === 'delivery_successful')
      .reduce((sum, d) => sum + (d.foods?.[0]?.quantity || 0), 0);
    return `${total} kg`;
  };

  // Filter donations based on path
  const activeDonations = donations.filter(
    (d) => !['delivery_successful', 'cancelled', 'expired'].includes(d.status)
  );
  const historicalDonations = donations.filter((d) =>
    ['delivery_successful', 'cancelled', 'expired'].includes(d.status)
  );

  return (
    <DashboardLayout role="donor">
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

      {/* Top statistics cards (Visible on Overview / My Donations / History) */}
      {currentPath !== '/dashboard/donor/create' && (
        <div className="dashboard-stats">
          <StatCard
            label="Active Donations"
            value={stats?.activeDonations || '0'}
            hint="Awaiting pickup or delivery"
            icon="🍱"
          />
          <StatCard
            label="Completed"
            value={stats?.deliverySuccessfulDonations || '0'}
            hint="Delivered to NGOs"
            icon="✅"
          />
          <StatCard
            label="Food Saved"
            value={calculateFoodSaved()}
            hint="Total quantity rescued"
            icon="🌱"
          />
        </div>
      )}

      {loading && <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem' }}><LoadingSpinner /></div>}

      {/* Sub-view switches based on location pathname */}

      {/* 1. Overview */}
      {(currentPath === '/dashboard/donor' || currentPath === '/dashboard/donor/') && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">📋 Recent Activity</h2>
            <Button size="sm" onClick={() => navigate('/dashboard/donor/create')}>
              + New Donation
            </Button>
          </div>
          {donations.length === 0 ? (
            <EmptyState
              icon="🍱"
              title="No donations yet"
              description="Create your first donation using voice, text, or a form. Your surplus food can feed someone in need."
              actionLabel="Create Donation"
              onAction={() => navigate('/dashboard/donor/create')}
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
                    <th>Date Created</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.slice(0, 5).map((d) => (
                    <tr key={d._id}>
                      <td><strong>{d.foods?.[0]?.name || 'Unknown food'}</strong></td>
                      <td>{d.foods?.[0]?.quantity} {d.foods?.[0]?.unit}</td>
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

      {/* 2. Create Donation (Form + AI assistant) */}
      {currentPath === '/dashboard/donor/create' && !loading && (
        <div className="fade-in" style={{ display: 'grid', gap: '2rem', gridTemplateColumns: '1fr' }}>
          {/* AI Parser Card */}
          <Card className="dashboard-panel">
            <div className="dashboard-panel__header">
              <h2 className="dashboard-panel__title">🤖 AI Donation Assistant</h2>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                Type or paste details in natural language. Our AI will automatically parse the items, location, and times to pre-fill the form below.
              </p>
              <textarea
                rows={4}
                value={donationText}
                onChange={(e) => setDonationText(e.target.value)}
                placeholder="Example: I have 20 plates of chicken biryani at Gachibowli. Please collect between 6 PM and 9 PM. Contact Ravi on 9876543210."
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  resize: 'vertical',
                  marginBottom: '1rem',
                  fontSize: '0.875rem',
                  background: 'var(--color-surface-solid)',
                  outline: 'none',
                }}
              />
              <Button loading={loading} onClick={handleParseAI}>
                ✨ Extract Details with AI
              </Button>
            </div>
          </Card>

          {/* Form Card */}
          <Card className="dashboard-panel">
            <div className="dashboard-panel__header">
              <h2 className="dashboard-panel__title">📝 Donation Details Form</h2>
            </div>
            <form onSubmit={handleSubmitDonation} style={{ padding: '1.5rem' }}>
              <div className="form-grid">
                <Input
                  label="Food Name *"
                  required
                  placeholder="e.g. Chicken Biryani"
                  value={formData.foodName}
                  onChange={(e) => setFormData({ ...formData, foodName: e.target.value })}
                />
                <Input
                  label="Quantity *"
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 20"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
                <Input
                  label="Unit *"
                  required
                  placeholder="e.g. plates, kg, packets"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                />
                <Input
                  label="Available From *"
                  type="datetime-local"
                  required
                  value={formData.availableFrom}
                  onChange={(e) => setFormData({ ...formData, availableFrom: e.target.value })}
                />
                <Input
                  label="Available Until *"
                  type="datetime-local"
                  required
                  value={formData.availableUntil}
                  onChange={(e) => setFormData({ ...formData, availableUntil: e.target.value })}
                />
                <Input
                  label="Contact Name"
                  placeholder="Contact Person Name"
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                />
                <Input
                  label="Phone Number"
                  placeholder="10-digit mobile number"
                  pattern="\d{10}"
                  title="Phone number must be exactly 10 digits"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                />
                <div className="form-full-width">
                  <Input
                    label="Pickup Address *"
                    required
                    placeholder="Complete address for collection"
                    value={formData.pickupAddress}
                    onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                  />
                </div>
                <div className="form-full-width">
                  <Input
                    label="Notes / Special Instructions"
                    placeholder="e.g. Please bring containers, enter from back gate..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                <Button type="submit" loading={loading}>
                  🚀 Create Donation Request
                </Button>
                <Button variant="ghost" onClick={() => navigate('/dashboard/donor')}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* 3. My Donations (Active / Confirmation Pending list) */}
      {currentPath === '/dashboard/donor/donations' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">🍱 Active Food Donations</h2>
            <Button size="sm" onClick={() => navigate('/dashboard/donor/create')}>
              + New Donation
            </Button>
          </div>
          <div style={{ padding: '1.5rem' }}>
            {activeDonations.length === 0 ? (
              <EmptyState
                icon="🍱"
                title="No active donations"
                description="All your donations are complete or cancelled. Create a new one to rescue food!"
              />
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {activeDonations.map((d) => (
                  <Card key={d._id} style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface-solid)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                          {d.foods?.[0]?.name} ({d.foods?.[0]?.quantity} {d.foods?.[0]?.unit})
                        </h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                          Created on {new Date(d.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div>{getStatusBadge(d.status)}</div>
                    </div>

                    {/* Pending Volunteer Confirmation Banner */}
                    {d.status === 'awaiting_confirmation' && (
                      <div className="alert-box alert-box--warning" style={{ margin: '0.75rem 0' }}>
                        <div>
                          <strong>🙋 Please Confirm Donation Availability!</strong> An NGO is ready to assign a volunteer for pickup. Please confirm that your food is still available.
                        </div>
                        <div className="alert-box__actions">
                          <Button size="sm" onClick={() => handleConfirmAssignment(d._id, true)}>
                            Still Available
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleConfirmAssignment(d._id, false)}>
                            Not Available
                          </Button>
                        </div>
                      </div>
                    )}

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
                        <span className="detail-item__label">Contact info</span>
                        <span className="detail-item__value">
                          {d.pickupContact?.name || 'No name'} · {d.pickupContact?.phone || 'No phone'}
                        </span>
                      </div>
                      {d.notes && (
                        <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                          <span className="detail-item__label">Instructions</span>
                          <span className="detail-item__value" style={{ fontStyle: 'italic' }}>"{d.notes}"</span>
                        </div>
                      )}
                    </div>

                    {['created', 'accepted'].includes(d.status) && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                        <Button size="sm" variant="outline" onClick={() => handleCancelDonation(d._id)}>
                          Cancel Donation
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. History */}
      {currentPath === '/dashboard/donor/history' && !loading && (
        <div className="dashboard-panel fade-in">
          <div className="dashboard-panel__header">
            <h2 className="dashboard-panel__title">📋 Completed & Cancelled Donations</h2>
          </div>
          {historicalDonations.length === 0 ? (
            <EmptyState
              icon="📋"
              title="No history yet"
              description="Your historical records will show up here after they are delivered, cancelled, or expired."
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
                    <th>Completed/Ended Date</th>
                  </tr>
                </thead>
                <tbody>
                  {historicalDonations.map((d) => (
                    <tr key={d._id}>
                      <td><strong>{d.foods?.[0]?.name}</strong></td>
                      <td>{d.foods?.[0]?.quantity} {d.foods?.[0]?.unit}</td>
                      <td>{d.pickupAddress}</td>
                      <td>{getStatusBadge(d.status)}</td>
                      <td>
                        {d.status === 'delivered'
                          ? new Date(d.deliveredAt || d.updatedAt).toLocaleDateString()
                          : new Date(d.updatedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default DonorDashboard;
