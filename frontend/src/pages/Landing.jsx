import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing">
      <div className="landing__bg">
        <div className="landing__orb landing__orb--1" />
        <div className="landing__orb landing__orb--2" />
      </div>

      <nav className="landing__nav">
        <div className="landing__logo">
          <span className="landing__logo-icon">🌱</span>
          <span>ResQFeed</span>
        </div>
        <div className="landing__nav-actions">
          <Link to="/login">
            <Button variant="ghost">Sign in</Button>
          </Link>
          <Link to="/register">
            <Button variant="primary">Get started</Button>
          </Link>
        </div>
      </nav>

      <main className="landing__hero fade-in">
        <h1 className="landing__title">
          Rescue surplus food.
          <br />
          <span className="landing__title-accent">Feed communities in need.</span>
        </h1>
        <p className="landing__description">
          ResQFeed connects food donors, NGOs, and volunteers through AI-powered donation
          creation and smart matching — reducing waste and fighting hunger.
        </p>
        <div className="landing__actions">
          <Link to="/register">
            <Button variant="primary" size="lg">
              Start donating
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="secondary" size="lg">
              Sign in
            </Button>
          </Link>
        </div>

        <div className="landing__roles">
          {[
            { icon: '🍱', label: 'Food Donor', desc: 'Create & track donations' },
            { icon: '🏛️', label: 'NGO', desc: 'Accept & manage requests' },
            { icon: '🚚', label: 'Volunteer', desc: 'Pickup & delivery' },
            { icon: '⚙️', label: 'Admin', desc: 'Monitor & support' },
          ].map((role) => (
            <div key={role.label} className="landing__role-card">
              <span className="landing__role-icon">{role.icon}</span>
              <span className="landing__role-label">{role.label}</span>
              <span className="landing__role-desc">{role.desc}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Landing;
