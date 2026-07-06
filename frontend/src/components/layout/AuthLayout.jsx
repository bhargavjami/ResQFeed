import './AuthLayout.css';
import { Link } from 'react-router-dom';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="auth-layout">
      <div className="auth-layout__bg">
        <div className="auth-layout__orb auth-layout__orb--1" />
        <div className="auth-layout__orb auth-layout__orb--2" />
        <div className="auth-layout__orb auth-layout__orb--3" />
      </div>

      <div className="auth-layout__container fade-in">
        <div className="auth-layout__brand">
          <Link to="/" className="auth-layout__logo">
            <span className="auth-layout__logo-icon">🌱</span>
            <span className="auth-layout__logo-text">ResQFeed</span>
          </Link>
          <p className="auth-layout__tagline">Rescue Food. Feed Hope.</p>
        </div>

        <div className="auth-layout__panel">
          <div className="auth-layout__header">
            <h1 className="auth-layout__title">{title}</h1>
            {subtitle && <p className="auth-layout__subtitle">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
