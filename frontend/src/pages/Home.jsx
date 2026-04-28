import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Loader2, Image as ImageIcon, Sparkles, Shield, Zap } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const card = {
  background: 'rgba(255,255,255,0.85)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  borderRadius: 24,
  border: '1px solid rgba(102,126,234,0.12)',
  boxShadow: '0 8px 40px rgba(102,126,234,0.12)',
};

const features = [
  { icon: <Shield size={20} />, title: 'ELA Forensics', desc: 'Error level analysis detects copy-paste splicing' },
  { icon: <Zap size={20} />, title: 'Noise Profiling', desc: 'AI-generated images have unnaturally low noise' },
  { icon: <Sparkles size={20} />, title: 'Color Analysis', desc: 'Synthetic images show abnormal channel correlation' },
];

export default function Home() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (f && f.type.startsWith('image/')) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setError(null);
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleVerify = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await axios.post(`${API_URL}/verify`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/results', { state: { result: response.data } });
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to verify image. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(102,126,234,0.08)', border: '1px solid rgba(102,126,234,0.2)',
          borderRadius: 50, padding: '6px 16px', marginBottom: 20,
          fontSize: 13, fontWeight: 600, color: '#667eea',
        }}>
          <Sparkles size={14} /> AI-Powered Image Forensics
        </div>
        <h1 style={{
          fontSize: 'clamp(36px, 6vw, 56px)', fontWeight: 900, lineHeight: 1.1,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          marginBottom: 16,
        }}>
          SportShield
        </h1>
        <p style={{ fontSize: 18, color: '#6b7280', maxWidth: 480, margin: '0 auto', lineHeight: 1.6 }}>
          Detect tampering & deepfakes in sports media using advanced pixel-level forensic analysis.
        </p>
      </div>

      {/* Upload Card */}
      <div style={{ ...card, padding: 8, marginBottom: 24 }}>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-upload').click()}
          style={{
            border: `2px dashed ${dragging ? '#667eea' : 'rgba(102,126,234,0.25)'}`,
            borderRadius: 18,
            padding: preview ? '24px' : '60px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s',
            background: dragging ? 'rgba(102,126,234,0.04)' : 'transparent',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {preview ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <img src={preview} alt="Preview" style={{ maxHeight: 240, maxWidth: '100%', borderRadius: 12, boxShadow: '0 4px 20px rgba(0,0,0,0.10)' }} />
              <p style={{ fontSize: 14, color: '#667eea', fontWeight: 600 }}>{file.name}</p>
              <p style={{ fontSize: 12, color: '#9ca3af' }}>Click or drag to replace</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 72, height: 72, borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(102,126,234,0.12), rgba(240,147,251,0.12))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <UploadCloud size={32} color="#667eea" />
              </div>
              <div>
                <p style={{ fontSize: 18, fontWeight: 700, color: '#1e1b4b', marginBottom: 6 }}>Drop your image here</p>
                <p style={{ fontSize: 14, color: '#9ca3af' }}>or <span style={{ color: '#667eea', fontWeight: 600 }}>click to browse</span> · JPG, PNG, WEBP</p>
              </div>
            </div>
          )}
          <input id="file-upload" type="file" accept="image/*" style={{ display: 'none' }}
            onChange={(e) => handleFile(e.target.files[0])} />
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 14, padding: '14px 18px', marginBottom: 20, color: '#dc2626', fontSize: 14,
        }}>
          {error}
        </div>
      )}

      <button
        onClick={handleVerify}
        disabled={!file || loading}
        style={{
          width: '100%', padding: '16px 32px', borderRadius: 16, border: 'none',
          fontSize: 16, fontWeight: 700, cursor: file && !loading ? 'pointer' : 'not-allowed',
          background: file && !loading ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'rgba(156,163,175,0.3)',
          color: file && !loading ? 'white' : '#9ca3af',
          boxShadow: file && !loading ? '0 8px 24px rgba(102,126,234,0.4)' : 'none',
          transition: 'all 0.3s',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          transform: file && !loading ? 'translateY(0)' : 'none',
          marginBottom: 48,
        }}
        onMouseEnter={e => { if (file && !loading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
      >
        {loading ? <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing Image...</> : 'Verify Image Authenticity'}
      </button>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* Feature Pills */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {features.map((f, i) => (
          <div key={i} style={{
            ...card, padding: '20px',
            display: 'flex', flexDirection: 'column', gap: 8,
          }}>
            <div style={{ color: '#667eea' }}>{f.icon}</div>
            <p style={{ fontWeight: 700, fontSize: 14, color: '#1e1b4b' }}>{f.title}</p>
            <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.5 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
