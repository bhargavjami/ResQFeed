import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleLabel } from '../../services/authService';
import Button from '../ui/Button';
import './DashboardLayout.css';

const NAV_CONFIG = {
  donor: {
    title: 'Donor Dashboard',
    items: [
      { to: '/dashboard/donor', label: 'Overview', icon: '📊', end: true },
      { to: '/dashboard/donor/donations', label: 'My Donations', icon: '🍱' },
      { to: '/dashboard/donor/create', label: 'Create Donation', icon: '➕' },
      { to: '/dashboard/donor/history', label: 'History', icon: '📋' },
    ],
  },
  ngo: {
    title: 'NGO Dashboard',
    items: [
      { to: '/dashboard/ngo', label: 'Overview', icon: '📊', end: true },
      { to: '/dashboard/ngo/requests', label: 'Available Donations', icon: '📥' },
      { to: '/dashboard/ngo/accepted', label: 'Accepted', icon: '✅' },
      { to: '/dashboard/ngo/verification', label: 'Delivery Verification', icon: '✅' },
    ],
  },
  volunteer: {
    title: 'Volunteer Dashboard',
    items: [
      { to: '/dashboard/volunteer', label: 'Overview', icon: '📊', end: true },
      { to: '/dashboard/volunteer/tasks', label: 'My Tasks', icon: '🚚' },
      { to: '/dashboard/volunteer/active', label: 'Active Deliveries', icon: '📍' },
    ],
  },
  admin: {
    title: 'Admin Dashboard',
    items: [
      { to: '/dashboard/admin', label: 'Overview', icon: '📊', end: true },
      { to: '/dashboard/admin/users', label: 'Manage Users', icon: '👥' },
      { to: '/dashboard/admin/reports', label: 'Reports', icon: '📈' },
      { to: '/dashboard/admin/analytics', label: 'Analytics', icon: '🔍' },
    ],
  },
};

const DashboardLayout = ({ children, role }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const config = NAV_CONFIG[role];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <aside className="dashboard__sidebar">
        <div className="dashboard__sidebar-header">
          <div className="dashboard__logo">
            <span className="dashboard__logo-icon">🌱</span>
            <span className="dashboard__logo-text">ResQFeed</span>
          </div>
          <span className="dashboard__role-badge">{getRoleLabel(role)}</span>
        </div>

        <nav className="dashboard__nav">
          {config.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `dashboard__nav-item ${isActive ? 'dashboard__nav-item--active' : ''}`
              }
            >
              <span className="dashboard__nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="dashboard__sidebar-footer">
          <div className="dashboard__user">
            <div className="dashboard__avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
            <div className="dashboard__user-info">
              <span className="dashboard__user-name">{user?.name}</span>
              <span className="dashboard__user-email">{user?.email}</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" fullWidth onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </aside>

      <div className="dashboard__main">
        <header className="dashboard__header">
          <div>
            <h1 className="dashboard__page-title">{config.title}</h1>
            <p className="dashboard__page-subtitle">
              Welcome back, {user?.name?.split(' ')[0]}
              {!user?.isVerified && role !== 'donor' && (
                <span className="dashboard__verification-badge"> · Pending verification</span>
              )}
            </p>
          </div>
        </header>

        <main className="dashboard__content fade-in">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
