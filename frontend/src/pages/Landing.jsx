import { Link } from 'react-router-dom';
import { Logo } from '../App.jsx';

const FEATURES = [
  { icon: '▦', title: 'Know your stock', text: 'See product levels and low-stock alerts at a glance.' },
  { icon: '⇅', title: 'Track every movement', text: 'Keep a clear history of stock coming in and going out.' },
  { icon: '▤', title: 'Reports that make sense', text: 'Review inventory value and export the reports you need.' }
];

export default function Landing() {
  return (
    <main className="landing">
      <header className="landing-nav">
        <Link className="landing-brand" to="/"><Logo size={34} /><span>StockTrace</span></Link>
        <Link className="landing-signin" to="/login">Sign in</Link>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <div className="landing-eyebrow"><span /> INVENTORY, IN CONTROL</div>
          <h1>Stock clarity for <span>better decisions.</span></h1>
          <p>Keep products, stock movements, and reports in one place. StockTrace makes it easier to know what you have and what needs attention.</p>
          <div className="landing-actions">
            <Link className="btn grad landing-cta" to="/login">Get started <span aria-hidden="true">→</span></Link>
            <span className="landing-note">A clearer view of your inventory starts here.</span>
          </div>
        </div>

        <div className="landing-preview" aria-label="Inventory dashboard preview">
          <div className="preview-top">
            <div><span className="preview-dot" /><span className="preview-dot" /><span className="preview-dot" /></div>
            <span>INVENTORY OVERVIEW</span>
          </div>
          <div className="preview-content">
            <div className="preview-heading"><div><small>YOUR INVENTORY</small><h2>Everything in view.</h2></div><span className="preview-period">LIVE</span></div>
            <div className="preview-stats">
              <div><small>PRODUCTS</small><b>Organized</b><span>One clear catalogue</span></div>
              <div><small>STOCK LEVELS</small><b>Monitored</b><span>Low stock surfaced</span></div>
            </div>
            <div className="preview-chart">
              <div><span>Stock activity</span><span className="preview-chart-label">IN <i /> OUT <i /></span></div>
              <div className="chart-bars" aria-hidden="true">
                {[38, 57, 44, 75, 52, 88, 63, 48, 70, 56, 82, 66].map((height, i) => (
                  <span key={i} style={{ height: `${height}%` }}><i /></span>
                ))}
              </div>
              <div className="chart-days"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span></div>
            </div>
          </div>
          <div className="preview-glow" />
        </div>
      </section>

      <section className="landing-features" aria-label="StockTrace features">
        {FEATURES.map(feature => (
          <article className="landing-feature" key={feature.title}>
            <span className="feature-icon" aria-hidden="true">{feature.icon}</span>
            <div><h2>{feature.title}</h2><p>{feature.text}</p></div>
          </article>
        ))}
      </section>
      <footer className="landing-footer"><span><Logo size={20} /> StockTrace</span><span> inventory management</span></footer>
    </main>
  );
}
