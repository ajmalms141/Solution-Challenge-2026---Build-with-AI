import { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, AlertTriangle, ShieldAlert, Loader2, ClockIcon, BarChart2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const card = {
  background: 'rgba(255,255,255,0.9)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  borderRadius: 24,
  border: '1px solid rgba(102,126,234,0.12)',
  boxShadow: '0 8px 32px rgba(102,126,234,0.10)',
};

const verdictStyle = {
  AUTHENTIC: { bg: 'rgba(16,185,129,0.10)', color: '#065f46', icon: <ShieldCheck size={13} />, border: 'rgba(16,185,129,0.2)' },
  SUSPICIOUS: { bg: 'rgba(245,158,11,0.10)', color: '#92400e', icon: <AlertTriangle size={13} />, border: 'rgba(245,158,11,0.2)' },
  TAMPERED:   { bg: 'rgba(239,68,68,0.10)',  color: '#991b1b', icon: <ShieldAlert size={13} />,   border: 'rgba(239,68,68,0.2)' },
};

function ScorePill({ score }) {
  const color = score > 75 ? '#10b981' : score > 45 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 56, height: 6, borderRadius: 50, background: 'rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${score}%`, background: color, borderRadius: 50 }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 700, color }}>{score}</span>
    </div>
  );
}

function Badge({ verdict }) {
  const s = verdictStyle[verdict?.toUpperCase()] || verdictStyle.AUTHENTIC;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '4px 12px', borderRadius: 50, fontSize: 12, fontWeight: 700,
      background: s.bg, color: s.color, border: `1px solid ${s.border}`,
    }}>
      {s.icon} {verdict}
    </span>
  );
}

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/history`)
      .then(r => setHistory(r.data))
      .catch(() => setError('Failed to load history.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
      <div style={{ textAlign: 'center' }}>
        <Loader2 size={36} color="#667eea" style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }} />
        <p style={{ color: '#9ca3af', fontSize: 14 }}>Loading history...</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(102,126,234,0.15), rgba(240,147,251,0.15))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#667eea',
          }}>
            <ClockIcon size={20} />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#1e1b4b' }}>Verification History</h1>
        </div>
        <p style={{ color: '#9ca3af', fontSize: 14, marginLeft: 52 }}>All past image authenticity analyses</p>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 14, padding: '14px 18px', color: '#dc2626', marginBottom: 20, fontSize: 14 }}>
          {error}
        </div>
      )}

      <div style={{ ...card, overflow: 'hidden' }}>
        {/* Table header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1.2fr',
          padding: '14px 24px', background: 'rgba(102,126,234,0.04)',
          borderBottom: '1px solid rgba(102,126,234,0.10)',
        }}>
          {['Date & Time', 'File Name', 'Score', 'Verdict'].map(h => (
            <span key={h} style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8 }}>{h}</span>
          ))}
        </div>

        {history.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <BarChart2 size={40} color="#e5e7eb" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: '#9ca3af', fontSize: 15, fontWeight: 500 }}>No verifications yet</p>
            <p style={{ color: '#d1d5db', fontSize: 13, marginTop: 4 }}>Upload an image to get started</p>
          </div>
        ) : (
          history.map((item, i) => (
            <div key={i} style={{
              display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1.2fr',
              padding: '16px 24px', alignItems: 'center',
              borderBottom: i < history.length - 1 ? '1px solid rgba(102,126,234,0.07)' : 'none',
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(102,126,234,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontSize: 13, color: '#6b7280' }}>{new Date(item.timestamp).toLocaleString()}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1e1b4b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 16 }}>
                {item.filename || 'Unknown'}
              </span>
              <ScorePill score={item.score} />
              <Badge verdict={item.verdict} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
