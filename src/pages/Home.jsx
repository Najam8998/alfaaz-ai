import { Link } from 'react-router-dom';
import '../index.css';

function Home() {
  return (
    <div className="landing-page">
      {/* GLASSS NAVBAR */}
      <nav className="glass-navbar">
        <div className="nav-brand">
          <h1>Alfaaz<span className="title-accent">AI</span></h1>
        </div>
        <div className="nav-links">
          <Link to="/studio" className="btn btn-secondary" style={{textDecoration:'none', opacity:0.8}}>Sign In</Link>
          <Link to="/studio" className="btn btn-generate" style={{padding:'0.6rem 1.5rem', width:'auto', marginBottom:0, fontSize:'0.9rem'}}>Try the Studio</Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">✨ Groundbreaking AI Poetry Generation</div>
          <h1 className="hero-title">Where Empathy<br/>Meets <span className="title-accent">Intelligence.</span></h1>
          <p className="hero-description">
            Alfaaz AI is a revolutionary lyric generation engine designed specifically for Urdu and English artists. 
            Infuse your tracks with heartbreaking ghazals or hard-hitting rap verses instantly, then record your flow deeply integrated into the app.
          </p>
          <div className="hero-actions">
            <Link to="/studio" className="btn btn-launch">
              Enter The AI Studio 🚀
            </Link>
          </div>
        </div>
        
        {/* Abstract Background Glows */}
        <div className="glow-sphere sphere-1"></div>
        <div className="glow-sphere sphere-2"></div>
      </section>
      
      {/* FEATURES SECTION */}
      <section className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">📝</div>
          <h3>Limitless Lyrics</h3>
          <p>Generate endless variations of Verses, Choruses, and Bridges dynamically structured for a 2-minute hit track.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🎙️</div>
          <h3>Voice Studio</h3>
          <p>Instantly perform and record your vocals directly inside the browser using our robust Web Audio integration.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🧠</div>
          <h3>Dynamic Routing</h3>
          <p>Powered by advanced OpenAI language models fine-tuned to construct deep rhythmic rhymes and metaphors.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;
