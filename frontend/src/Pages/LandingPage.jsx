import './LandingPage.css'

const features = [
  {
    title: 'AI Task Assignment',
    description:
      'Automatically prioritize and assign portering, supply, and support tasks to the right team at the right time.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v2h-2V8h-2v2h-2V8h-4v2H7V8H5v4H3V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3h2Zm0 2h-2a1 1 0 0 0-1 1v1h4V5a1 1 0 0 0-1-1Zm-7 8h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7Zm2 2v5h10v-5H7Z" />
      </svg>
    ),
  },
  {
    title: 'Smart Routing',
    description:
      'Optimize movement across wards, corridors, and elevators with live route guidance that reduces delays.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 18a3 3 0 1 1 3-3H6a1 1 0 1 0 1 1h4a3 3 0 1 1 3 3h-1.1a1 1 0 1 0 0 2H18a1 1 0 1 0 0-2h-1.1a5 5 0 0 0-3.9-5.91V8h2a3 3 0 1 0 0-2h-2V4.5a1 1 0 1 0-2 0V6h-2a3 3 0 1 0 0 2h2v4.09A5 5 0 0 0 7.9 18H6Zm12-11a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm-9 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" />
      </svg>
    ),
  },
  {
    title: 'Analytics',
    description:
      'Monitor turnaround times, task load, SLA compliance, and performance trends from a clean executive dashboard.',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 3a1 1 0 0 1 1 1v15h14a1 1 0 1 1 0 2H5a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1Zm4 11a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1Zm4-5a1 1 0 0 1 1 1v7a1 1 0 1 1-2 0v-7a1 1 0 0 1 1-1Zm4-3a1 1 0 0 1 1 1v10a1 1 0 1 1-2 0V7a1 1 0 0 1 1-1Z" />
      </svg>
    ),
  },
]

const highlights = ['Real-time visibility', 'Role-based workflows', 'SLA-driven operations']

const stats = [
  { value: '98%', label: 'Task accuracy' },
  { value: '42%', label: 'Faster dispatch' },
  { value: '24/7', label: 'Operations support' },
]

function LandingPage({ isAuthenticated = false }) {
  return (
    <div className="landing-shell">
      <header className="topbar navbar navbar-expand-lg navbar-dark">
        <div className="container py-3">
          <a className="navbar-brand brand-mark" href="#home" aria-label="Hospital Logistics home">
            <span className="brand-badge">HL</span>
            <span className="brand-copy">
              <strong>Hospital Logistics</strong>
              <small>Internal Management System</small>
            </span>
          </a>
          <div className="d-flex flex-wrap gap-2 align-items-center ms-auto mt-3 mt-lg-0">
            <a className="nav-link soft-link" href="#features">
              Features
            </a>
            <a className="btn btn-login px-4" href={isAuthenticated ? '/dashboard' : '/login'} data-app-route>
              {isAuthenticated ? 'Dashboard' : 'Login'}
            </a>
          </div>
        </div>
      </header>

      <main id="home">
        <section className="hero-section">
          <div className="hero-glow hero-glow-a" />
          <div className="hero-glow hero-glow-b" />
          <div className="container position-relative">
            <div className="row align-items-center g-5 py-5">
              <div className="col-lg-6 reveal-up">
                <span className="eyebrow">Enterprise hospital operations</span>
                <h1 className="display-title mt-3">
                  Hospital Internal Logistics Management System
                </h1>
                <p className="hero-copy mt-4">
                  Coordinate transport, delivery, and support workflows with intelligent task assignment,
                  smart routing, and analytics built for high-pressure clinical environments.
                </p>
                <div className="d-flex flex-wrap gap-3 mt-4">
                  <a className="btn btn-primary btn-hero" href={isAuthenticated ? '/dashboard' : '/login'} data-app-route>
                    {isAuthenticated ? 'Open dashboard' : 'Login'}
                  </a>
                  <a className="btn btn-outline-light btn-hero-secondary" href="#features">
                    Explore features
                  </a>
                </div>
                <div className="hero-tags mt-4">
                  {highlights.map((item) => (
                    <span key={item} className="hero-tag">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="row g-3 stats-row mt-4">
                  {stats.map((stat) => (
                    <div key={stat.label} className="col-4">
                      <div className="stat-card">
                        <strong>{stat.value}</strong>
                        <span>{stat.label}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-lg-6 reveal-up delay-1">
                <div className="dashboard-card">
                  <div className="dashboard-header d-flex align-items-center justify-content-between">
                    <div>
                      <span className="status-dot" />
                      Live operations
                    </div>
                    <span className="badge rounded-pill bg-light text-dark px-3 py-2">System online</span>
                  </div>

                  <div className="dashboard-body">
                    <div className="dashboard-panel panel-main">
                      <span className="panel-label">Active priority task</span>
                      <h2>ICU equipment transfer</h2>
                      <p>
                        Assigned to portering team with optimized corridor route and estimated arrival in 6 minutes.
                      </p>
                      <div className="progress-line">
                        <span />
                      </div>
                      <div className="d-flex justify-content-between small mt-2 text-white-50">
                        <span>Routing lock enabled</span>
                        <span>88% complete</span>
                      </div>
                    </div>

                    <div className="row g-3 mt-1">
                      <div className="col-sm-6">
                        <div className="mini-panel">
                          <span>AI dispatcher</span>
                          <strong>12 pending tasks</strong>
                          <small>Balanced across available staff</small>
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="mini-panel accent">
                          <span>Routing engine</span>
                          <strong>Shortest path</strong>
                          <small>Elevator congestion avoided</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="features-section py-5">
          <div className="container py-4">
            <div className="section-heading text-center mx-auto reveal-up">
              <span className="eyebrow eyebrow-dark">Core capabilities</span>
              <h2 className="section-title mt-3">Built for speed, control, and clinical reliability</h2>
              <p className="section-copy mt-3">
                A polished internal logistics platform that helps hospitals move resources efficiently while keeping staff focused on patient care.
              </p>
            </div>

            <div className="row g-4 mt-2">
              {features.map((feature, index) => (
                <div className="col-md-6 col-lg-4" key={feature.title}>
                  <article className={`feature-card reveal-up delay-${index + 1}`}>
                    <div className="feature-icon">{feature.icon}</div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="login">
        <div className="container py-4 py-md-5">
          <div className="row g-4 align-items-start">
            <div className="col-lg-5">
              <div className="footer-brand">
                <span className="brand-badge">HL</span>
                <div>
                  <h3>Hospital Logistics</h3>
                  <p>Internal Logistics Management System</p>
                </div>
              </div>
              <p className="footer-copy mt-3">
                Contact the operations desk for access, onboarding, and support for your department's internal logistics workflows.
              </p>
            </div>

            <div className="col-md-6 col-lg-3">
              <h4>Contact</h4>
              <ul className="footer-list">
                <li>Operations Desk</li>
                <li>+91 98765 43210</li>
                <li>support@hospital-logistics.com</li>
              </ul>
            </div>

            <div className="col-md-6 col-lg-4">
              <h4>Coverage</h4>
              <ul className="footer-list">
                <li>Ward support</li>
                <li>Equipment movement</li>
                <li>Supply distribution</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom mt-4 pt-3 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">
            <span>Designed for modern hospital operations.</span>
            <span>Blue, teal, and white enterprise interface.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
