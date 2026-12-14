import { useState } from 'react';
import axios from 'axios';
import logoImg from '../assets/Gemini_Generated_Image_slych7slych7slyc.jpeg';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    axios.post('https://josam-farm-api.onrender.com/api/login', { email, password })
      .then(res => {
        // Save user data to localStorage so the app remembers them
        localStorage.setItem('user', JSON.stringify(res.data.user));

        // Workers go to Inventory; farmers go to Dashboard
        const role = res.data.user?.role;
        window.location.href = role === 'WORKER' ? '/inventory' : '/';
      })
      .catch(err => {
        setError(err.response?.data?.error || "Login failed");
      });
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ 
            width: '56px', height: '56px', borderRadius: '16px', 
            background: 'var(--accent-soft)', display: 'flex', 
            alignItems: 'center', justifyContent: 'center', 
            fontSize: '28px', margin: '0 auto 16px' 
          }}>
          <img 
  src={logoImg} 
  alt="JOSAM Logo" 
  style={{ width: '64px', height: '64px', borderRadius: '16px', objectFit: 'cover', margin: '0 auto 16px' }} 
/>
          </div>
          <h1 className="page-title" style={{ fontSize: '1.75rem', marginBottom: 6 }}>
            JOSAM PIG FARM
          </h1>
          <p className="page-subtitle" style={{ margin: 0 }}>
            Sign in to manage your farm
          </p>
        </div>

        {error && (
          <div style={{ 
            background: 'rgba(239, 68, 68, 0.15)', 
            color: '#f87171', 
            border: '1px solid rgba(239, 68, 68, 0.3)',
            padding: '12px', 
            borderRadius: '8px', 
            marginBottom: '20px', 
            fontSize: '0.9rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
              Email address
            </label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder="admin@josamfarm.com"
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
              Password
            </label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px', padding: '12px', fontSize: '1rem' }}>
            Log in
          </button>
        </form>

        <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-dim)', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
          Protected account — only farm staff can access this portal.
        </div>
      </div>
    </div>
  );
}