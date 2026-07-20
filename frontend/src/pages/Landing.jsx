import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing">
      <div className="landing__bg">
        <div className="landing__orb landing__orb--1" />
        <div className="landing__orb landing__orb--2" />
        <div className="landing__orb landing__orb--3" />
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
        <div className="landing__hero-content">
          <h1 className="landing__title">
            Rescue surplus food.
            <br />
            <span className="landing__title-accent">Feed communities in need.</span>
          </h1>
          <p className="landing__description">
            ResQFeed connects food donors, NGOs, and volunteers through AI-powered donation
            creation and smart matching — reducing waste and fighting hunger together.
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

      {/* Features Section */}
      <section id="features" className="landing__section landing__features">
        <div className="landing__container">
          <h2 className="landing__section-title">How ResQFeed Works</h2>
          <p className="landing__section-subtitle">
            A complete ecosystem for food rescue, from donation to delivery
          </p>
          <div className="landing__feature-grid">
            {[
              { icon: '📝', title: 'Easy Donation', desc: 'Create donations in seconds with our AI-powered form that understands natural language.' },
              { icon: '🤝', title: 'NGO Network', desc: 'Verified NGOs ready to accept and distribute food to those in need.' },
              { icon: '🚚', title: 'Volunteer Pickup', desc: 'Dedicated volunteers ensure safe and timely food collection and delivery.' },
              { icon: '🤖', title: 'AI Smart Matching', desc: 'Intelligent algorithms match donations with the right NGOs and volunteers.' },
              { icon: '📍', title: 'Real-Time Tracking', desc: 'Track your donation from pickup to delivery with live status updates.' },
              { icon: '✅', title: 'Verified Delivery', desc: 'Complete transparency with NGO verification and delivery confirmation.' },
            ].map((feature) => (
              <div key={feature.title} className="landing__feature-card">
                <span className="landing__feature-icon">{feature.icon}</span>
                <h3 className="landing__feature-title">{feature.title}</h3>
                <p className="landing__feature-desc">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="landing__section landing__workflow">
        <div className="landing__container">
          <h2 className="landing__section-title">The Journey of Food</h2>
          <p className="landing__section-subtitle">
            From surplus to sustenance — every donation makes a difference
          </p>
          <div className="landing__workflow-steps">
            {[
              { icon: '👤', label: 'Donor', desc: 'Creates donation' },
              { icon: '🏛️', label: 'NGO', desc: 'Accepts & assigns' },
              { icon: '🚚', label: 'Volunteer', desc: 'Picks up & delivers' },
              { icon: '❤️', label: 'Community', desc: 'Receives food' },
            ].map((step, index) => (
              <div key={step.label} className="landing__workflow-step">
                <div className="landing__workflow-icon">{step.icon}</div>
                <h4 className="landing__workflow-label">{step.label}</h4>
                <p className="landing__workflow-desc">{step.desc}</p>
                {index < 3 && <div className="landing__workflow-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="landing__section landing__stats">
        <div className="landing__container">
          <h2 className="landing__section-title">Making an Impact</h2>
          <p className="landing__section-subtitle">
            Join the movement to reduce food waste and fight hunger
          </p>
          <div className="landing__stats-grid">
            {[
              { value: '10,000+', label: 'Meals Rescued' },
              { value: '50+', label: 'Verified NGOs' },
              { value: '200+', label: 'Active Volunteers' },
              { value: '5,000kg', label: 'Food Waste Reduced' },
            ].map((stat) => (
              <div key={stat.label} className="landing__stat-card">
                <div className="landing__stat-value">{stat.value}</div>
                <div className="landing__stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why ResQFeed Section */}
      <section className="landing__section landing__why">
        <div className="landing__container">
          <h2 className="landing__section-title">Why Choose ResQFeed?</h2>
          <p className="landing__section-subtitle">
            Built for impact, designed for everyone
          </p>
          <div className="landing__why-grid">
            {[
              { icon: '⚡', title: 'Fast & Efficient', desc: 'Streamlined process from donation to delivery in hours, not days.' },
              { icon: '🔒', title: 'Safe & Secure', desc: 'Verified NGOs and volunteers with complete transparency.' },
              { icon: '🌍', title: 'Environmental Impact', desc: 'Reduce carbon footprint by preventing food waste.' },
              { icon: '💚', title: 'Community First', desc: 'Connect donors directly with those who need help most.' },
            ].map((item) => (
              <div key={item.title} className="landing__why-card">
                <span className="landing__why-icon">{item.icon}</span>
                <h3 className="landing__why-title">{item.title}</h3>
                <p className="landing__why-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="landing__section landing__testimonials">
        <div className="landing__container">
          <h2 className="landing__section-title">What People Say</h2>
          <p className="landing__section-subtitle">
            Real stories from our community
          </p>
          <div className="landing__testimonials-grid">
            {[
              { name: 'Priya Sharma', role: 'NGO Director', text: 'ResQFeed has transformed how we receive food donations. The efficiency and transparency are remarkable.' },
              { name: 'Rahul Verma', role: 'Volunteer', text: 'Being able to help my community while reducing food waste is incredibly rewarding. The app makes it so easy.' },
              { name: 'Amit Patel', role: 'Restaurant Owner', text: 'Finally, a solution that helps us donate surplus food responsibly. No more guilt about throwing away good food.' },
            ].map((testimonial) => (
              <div key={testimonial.name} className="landing__testimonial-card">
                <p className="landing__testimonial-text">"{testimonial.text}"</p>
                <div className="landing__testimonial-author">
                  <div className="landing__testimonial-name">{testimonial.name}</div>
                  <div className="landing__testimonial-role">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing__section landing__cta">
        <div className="landing__container">
          <div className="landing__cta-content">
            <h2 className="landing__cta-title">Ready to Make a Difference?</h2>
            <p className="landing__cta-desc">
              Join thousands of donors, NGOs, and volunteers fighting food waste and hunger.
            </p>
            <div className="landing__cta-actions">
              <Link to="/register">
                <Button variant="primary" size="lg">
                  Get Started Free
                </Button>
              </Link>
              <a href="#features" style={{ textDecoration: 'none' }}>
                <Button variant="secondary" size="lg">
                  Learn More
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing__footer">
        <div className="landing__container">
          <div className="landing__footer-content">
            <div className="landing__footer-brand">
              <div className="landing__footer-logo">
                <span className="landing__logo-icon">🌱</span>
                <span>ResQFeed</span>
              </div>
              <p className="landing__footer-tagline">
                Fighting hunger, reducing waste, building community.
              </p>
            </div>
            <div className="landing__footer-links">
              <div className="landing__footer-column">
                <h4 className="landing__footer-heading">Platform</h4>
                <Link to="/register" className="landing__footer-link">Get Started</Link>
                <Link to="/login" className="landing__footer-link">Sign In</Link>
                <a href="#features" className="landing__footer-link">Features</a>
              </div>
              <div className="landing__footer-column">
                <h4 className="landing__footer-heading">Resources</h4>
                <a href="#" className="landing__footer-link">How It Works</a>
                <a href="#" className="landing__footer-link">FAQ</a>
                <a href="#" className="landing__footer-link">Support</a>
              </div>
              <div className="landing__footer-column">
                <h4 className="landing__footer-heading">Legal</h4>
                <a href="#" className="landing__footer-link">Privacy Policy</a>
                <a href="#" className="landing__footer-link">Terms of Service</a>
                <a href="#" className="landing__footer-link">Contact Us</a>
              </div>
            </div>
          </div>
          <div className="landing__footer-bottom">
            <p>&copy; 2024 ResQFeed. All rights reserved. Made with ❤️ for the community.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
