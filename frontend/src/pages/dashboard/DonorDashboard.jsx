import { useState } from 'react';

import DashboardLayout from '../../components/layout/DashboardLayout';
import EmptyState from '../../components/ui/EmptyState';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { parseDonation } from '../../services/aiService';

const StatCard = ({ label, value, hint }) => (
  <div className="dashboard-stat">
    <span className="dashboard-stat__label">{label}</span>
    <div className="dashboard-stat__value">{value}</div>
    {hint && <span className="dashboard-stat__hint">{hint}</span>}
  </div>
);

const DonorDashboard = () => {
  const [donationText, setDonationText] = useState('');
  const [loading, setLoading] = useState(false);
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

  const handleParseAI = async () => {
    if (!donationText.trim()) {
      alert('Please enter a donation description.');
      return;
    }

    try {
      setLoading(true);

      const data = await parseDonation(donationText);

      setParsedDonation(data);
      setFormData({
        foodName: data.foods?.[0]?.name || '',
        quantity: data.foods?.[0]?.quantity || '',
        unit: data.foods?.[0]?.unit || '',
        pickupAddress: data.pickupAddress || '',
        availableFrom: data.availableFrom || '',
        availableUntil: data.availableUntil || '',
        contactName: data.pickupContact?.name || '',
        contactPhone: data.pickupContact?.phone || '',
        notes: data.notes || '',
      });

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="donor">
      <div className="dashboard-stats">
        <StatCard label="Active Donations" value="0" hint="Donations in progress" />
        <StatCard label="Completed" value="0" hint="Successfully delivered" />
        <StatCard label="Food Saved" value="0 kg" hint="Total quantity rescued" />
      </div>

      <Card className="dashboard-panel">
        <div className="dashboard-panel__header">
          <h2 className="dashboard-panel__title">
            🤖 AI Donation Assistant
          </h2>
        </div>

        <textarea
          rows={6}
          value={donationText}
          onChange={(e) => setDonationText(e.target.value)}
          placeholder="Example: I have 20 plates of chicken biryani at Gachibowli. Please collect between 6 PM and 9 PM. Contact Ravi on 9876543210."
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            resize: 'vertical',
            marginBottom: '16px',
            fontSize: '14px'
          }}
        />

        <Button
          loading={loading}
          onClick={handleParseAI}
        >
          ✨ Extract Details with AI
        </Button>

        {parsedDonation && (
          <Card style={{ marginTop: '24px', padding: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <h3>📝 Donation Details</h3>

              <span
                style={{
                  background: '#22c55e',
                  color: '#fff',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: '600',
                }}
              >
                ✓ AI Parsed
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
              }}
            >
              <Input
                label="Food Name"
                value={formData.foodName}
                onChange={(e) =>
                  setFormData({ ...formData, foodName: e.target.value })
                }
              />

              <Input
                label="Quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) =>
                  setFormData({ ...formData, quantity: e.target.value })
                }
              />

              <Input
                label="Unit"
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
              />

              <Input
                label="Available From"
                value={formData.availableFrom}
                onChange={(e) =>
                  setFormData({ ...formData, availableFrom: e.target.value })
                }
              />

              <Input
                label="Available Until"
                value={formData.availableUntil}
                onChange={(e) =>
                  setFormData({ ...formData, availableUntil: e.target.value })
                }
              />

              <Input
                label="Contact Name"
                value={formData.contactName}
                onChange={(e) =>
                  setFormData({ ...formData, contactName: e.target.value })
                }
              />
            </div>

            <div style={{ marginTop: '16px' }}>
              <Input
                label="Pickup Address"
                value={formData.pickupAddress}
                onChange={(e) =>
                  setFormData({ ...formData, pickupAddress: e.target.value })
                }
              />
            </div>

            <div style={{ marginTop: '16px' }}>
              <Input
                label="Phone Number"
                value={formData.contactPhone}
                onChange={(e) =>
                  setFormData({ ...formData, contactPhone: e.target.value })
                }
              />
            </div>

            <div style={{ marginTop: '16px' }}>
              <Input
                label="Notes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </div>

            <Button
              style={{
                marginTop: '24px',
                width: '100%',
              }}
              onClick={() => alert('Donation Created Successfully')}
            >
              🚀 Create Donation
            </Button>
          </Card>
        )}

      </Card>

      <div className="dashboard-panel">
        <div className="dashboard-panel__header">
          <h2 className="dashboard-panel__title">Recent Donations</h2>
        </div>
        <EmptyState
          icon="🍱"
          title="No donations yet"
          description="Create your first donation using voice, text, or a form. Your surplus food can feed someone in need."
          actionLabel="Create Donation"
          onAction={() => { }}
        />
      </div>
    </DashboardLayout>
  );
};

export default DonorDashboard;
