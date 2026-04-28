import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Results from './pages/Results';
import History from './pages/History';
import { ShieldCheck, Clock } from 'lucide-react';

function Nav() {
  const loc = useLocation();
  const active = (path) => loc.pathname === path;
  return (
    <header style={{
      background: 'rgba(255,255,255,0.75)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(102,126,234,0.12)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            borderRadius: 12,
            width: 38, height: 38,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(102,126,234,0.4)',
          }}>
            <ShieldCheck size={20} color="white" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, background: 'linear-gradient(135deg, #667eea, #764ba2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            SportShield
          </span>
        </Link>
        <nav style={{ display: 'flex', gap: 6 }}>
          {[{ to: '/', label: 'Verify' }, { to: '/history', label: 'History' }].map(({ to, label }) => (
            <Link key={to} to={to} style={{
              textDecoration: 'none',
              padding: '8px 18px',
              borderRadius: 50,
              fontSize: 14,
              fontWeight: 600,
              transition: 'all 0.2s',
              background: active(to) ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'transparent',
              color: active(to) ? 'white' : '#667eea',
              boxShadow: active(to) ? '0 4px 14px rgba(102,126,234,0.35)' : 'none',
            }}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Nav />
        <main style={{ flex: 1, padding: '48px 24px' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/results" element={<Results />} />
            <Route path="/history" element={<History />} />
          </Routes>
        </main>
        <footer style={{ textAlign: 'center', padding: '24px', color: '#9ca3af', fontSize: 13, borderTop: '1px solid rgba(102,126,234,0.08)' }}>
          © 2026 SportShield · AI-Powered Sports Media Forensics
        </footer>
      </div>
    </Router>
  );
}

export default App;
