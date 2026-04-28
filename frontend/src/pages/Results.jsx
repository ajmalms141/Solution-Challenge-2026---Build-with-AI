import { useLocation, Navigate, Link } from 'react-router-dom';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { ShieldCheck, AlertTriangle, ShieldAlert, ArrowLeft, FileImage, Calendar, Flag } from 'lucide-react';

const card = {
  background: 'rgba(255,255,255,0.9)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  borderRadius: 24,
  border: '1px solid rgba(102,126,234,0.12)',
  boxShadow: '0 12px 48px rgba(102,126,234,0.14)',
};

const verdictConfig = {
  AUTHENTIC: {
    color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.25)',
    text: '#065f46', gradStart: '#d1fae5', gradEnd: '#a7f3d0',
    icon: <ShieldCheck size={24} />, label: 'Authentic',
  },
  SUSPICIOUS: {
    color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)',
    text: '#92400e', gradStart: '#fef3c7', gradEnd: '#fde68a',
    icon: <AlertTriangle size={24} />, label: 'Suspicious',
  },
  TAMPERED: {
    color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.25)',
    text: '#991b1b', gradStart: '#fee2e2', gradEnd: '#fecaca',
    icon: <ShieldAlert size={24} />, label: 'Tampered',
  },
};

export default function Results() {
  const location = useLocation();
  const result = location.state?.result;
  if (!result) return <Navigate to="/" />;

  const cfg = verdictConfig[result.verdict?.toUpperCase()] || verdictConfig.AUTHENTIC;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <Link to="/" style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        color: '#667eea', textDecoration: 'none', fontWeight: 600, fontSize: 14,
        marginBottom: 32, padding: '8px 16px', borderRadius: 50,
        background: 'rgba(102,126,234,0.08)',
        transition: 'all 0.2s',
      }}>
        <ArrowLeft size={16} /> Verify Another Image
      </Link>

      {/* Verdict Banner */}
      <div style={{
        background: `linear-gradient(135deg, ${cfg.gradStart}, ${cfg.gradEnd})`,
        border: `1px solid ${cfg.border}`,
        borderRadius: 20, padding: '24px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 24, flexWrap: 'wrap', gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ color: cfg.color, display: 'flex' }}>{cfg.icon}</div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, color: cfg.text, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 1 }}>Analysis Complete</p>
            <p style={{ fontSize: 24, fontWeight: 800, color: cfg.text }}>{cfg.label}</p>
          </div>
        </div>
        <div style={{
          background: cfg.color, color: 'white', borderRadius: 50,
          padding: '6px 20px', fontSize: 13, fontWeight: 700,
        }}>
          {result.manipulation_detected ? '⚠ Manipulation Detected' : '✓ No Manipulation'}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 24, marginBottom: 24 }}>
        {/* Score Card */}
        <div style={{ ...card, padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
          <p style={{ fontWeight: 700, fontSize: 15, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, fontSize: 12 }}>Authenticity Score</p>
          <div style={{ width: 180, height: 180 }}>
            <CircularProgressbar
              value={result.score}
              text={`${result.score}`}
              styles={buildStyles({
                pathColor: cfg.color,
                textColor: cfg.color,
                trailColor: 'rgba(0,0,0,0.06)',
                textSize: '28px',
                pathTransitionDuration: 1.5,
                strokeLinecap: 'round',
              })}
            />
          </div>
          <p style={{ fontSize: 13, color: '#9ca3af' }}>out of 100</p>
        </div>

        {/* Explanation Card */}
        <div style={{ ...card, padding: 32, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontWeight: 700, fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1 }}>Forensic Analysis Report</p>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: '#374151', flex: 1 }}>{result.explanation}</p>

          <div style={{ borderTop: '1px solid rgba(102,126,234,0.10)', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { icon: <FileImage size={14} />, label: 'File', value: result.filename || 'Unknown' },
              { icon: <Calendar size={14} />, label: 'Analyzed', value: new Date(result.timestamp).toLocaleString() },
              { icon: <Flag size={14} />, label: 'Flags', value: result.manipulation_detected ? 'Anomalies detected' : 'Clean' },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#667eea', display: 'flex' }}>{icon}</span>
                <span style={{ fontSize: 13, color: '#9ca3af', minWidth: 60 }}>{label}</span>
                <span style={{ fontSize: 13, color: '#374151', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Score Bar */}
      <div style={{ ...card, padding: '20px 28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280' }}>Confidence Meter</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: cfg.color }}>{result.score}% Authentic</span>
        </div>
        <div style={{ height: 10, borderRadius: 50, background: 'rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 50,
            background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}aa)`,
            width: `${result.score}%`,
            transition: 'width 1.5s cubic-bezier(.4,0,.2,1)',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
          <span style={{ fontSize: 11, color: '#ef4444' }}>Tampered</span>
          <span style={{ fontSize: 11, color: '#f59e0b' }}>Suspicious</span>
          <span style={{ fontSize: 11, color: '#10b981' }}>Authentic</span>
        </div>
      </div>
    </div>
  );
}
