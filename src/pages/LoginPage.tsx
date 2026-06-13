import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login } from '../services/api';
import { useAuth } from '../context/AuthContext';

const LoginPage: React.FC = () => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ userId?: string; password?: string }>({});
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const e: { userId?: string; password?: string } = {};
    if (!userId.trim()) e.userId = 'User ID is required';
    if (!password.trim()) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await login(userId, password);
      const { token, user } = res.data.data;
      loginUser(token, user);
      toast.success('Logged in successfully!');
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #EEF2FF 0%, #F0F9FF 100%)',
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        background: 'linear-gradient(145deg, #EEF2FF 0%, #DBEAFE 100%)',
      }}>
        <div style={{ textAlign: 'center', maxWidth: 340 }}>
          {/* Illustration */}
          <svg width="280" height="220" viewBox="0 0 280 220" fill="none">
            {/* Desk */}
            <rect x="30" y="150" width="220" height="12" rx="4" fill="#CBD5E1" />
            <rect x="55" y="162" width="10" height="40" rx="3" fill="#94A3B8" />
            <rect x="215" y="162" width="10" height="40" rx="3" fill="#94A3B8" />
            {/* Laptop */}
            <rect x="90" y="100" width="110" height="52" rx="6" fill="#475569" />
            <rect x="94" y="104" width="102" height="44" rx="4" fill="#1E293B" />
            <rect x="96" y="106" width="98" height="40" rx="3" fill="#0F172A" />
            {/* Screen glow */}
            <rect x="98" y="108" width="94" height="36" rx="2" fill="#4F6BF6" fillOpacity="0.15" />
            <rect x="106" y="114" width="60" height="4" rx="2" fill="#4F6BF6" fillOpacity="0.5" />
            <rect x="106" y="122" width="78" height="3" rx="2" fill="#64748B" />
            <rect x="106" y="129" width="50" height="3" rx="2" fill="#64748B" />
            {/* Laptop base */}
            <rect x="78" y="152" width="134" height="6" rx="3" fill="#334155" />
            {/* Character - hourglass */}
            <ellipse cx="145" cy="82" rx="16" ry="18" fill="#FED7AA" />
            <circle cx="145" cy="70" r="14" fill="#FDBA74" />
            {/* Face */}
            <circle cx="140" cy="69" r="2" fill="#1E293B" />
            <circle cx="150" cy="69" r="2" fill="#1E293B" />
            <path d="M141 75 Q145 78 149 75" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            {/* Body */}
            <path d="M130 88 Q135 100 145 100 Q155 100 160 88" fill="#4F6BF6" />
            {/* Arms */}
            <path d="M130 92 Q118 98 115 110" stroke="#FDBA74" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M160 92 Q172 98 175 110" stroke="#FDBA74" strokeWidth="5" strokeLinecap="round" fill="none" />
            {/* Plus signs */}
            <text x="52" y="95" fontSize="18" fill="#94A3B8" fontWeight="bold">+</text>
            <text x="210" y="80" fontSize="14" fill="#CBD5E1" fontWeight="bold">+</text>
            <circle cx="92" cy="58" r="4" fill="#E2E8F0" />
          </svg>

          <div style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
              <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="20" fill="#4F6BF6" fillOpacity="0.12" />
                <path d="M12 28V16l8-6 8 6v12" stroke="#4F6BF6" strokeWidth="2.2" strokeLinejoin="round" />
                <rect x="16" y="20" width="8" height="8" rx="1" fill="#4F6BF6" />
              </svg>
              <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 22, color: '#4F6BF6' }}>
                Prep<span style={{ color: '#1E293B' }}>route</span>
              </span>
            </div>
            <p style={{ fontSize: 14, color: '#64748B' }}>Test Management Platform</p>
          </div>
        </div>
      </div>

      {/* Right panel - login form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        background: 'white',
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
              <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="20" fill="#4F6BF6" fillOpacity="0.12" />
                <path d="M12 28V16l8-6 8 6v12" stroke="#4F6BF6" strokeWidth="2.2" strokeLinejoin="round" />
                <rect x="16" y="20" width="8" height="8" rx="1" fill="#4F6BF6" />
              </svg>
              <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 20, color: '#4F6BF6' }}>
                Prep<span style={{ color: '#1E293B' }}>route</span>
              </span>
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 6 }}>Login</h2>
            <p style={{ fontSize: 14, color: 'var(--gray-400)' }}>Use your company provided Login credentials</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">User ID</label>
              <input
                className="form-input"
                type="text"
                placeholder="Enter User ID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                style={errors.userId ? { borderColor: 'var(--danger)' } : {}}
              />
              {errors.userId && <div className="form-error">{errors.userId}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={errors.password ? { borderColor: 'var(--danger)' } : {}}
              />
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>

            <div style={{ textAlign: 'right', marginBottom: 24, marginTop: -8 }}>
              <a href="#!" style={{ fontSize: 14, color: 'var(--primary)', fontWeight: 500 }}>
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '13px', fontSize: 15, fontWeight: 600 }}
              disabled={loading}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                  <div style={{ width: 18, height: 18, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                  Logging in...
                </span>
              ) : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
