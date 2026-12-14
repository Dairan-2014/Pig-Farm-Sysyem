import { NavLink } from 'react-router-dom';
import { useState, useEffect, useContext } from 'react';
import { LanguageContext } from '../LanguageContext';
import logoImg from '../assets/Gemini_Generated_Image_slych7slych7slyc.jpeg';

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function Sidebar() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const { t } = useContext(LanguageContext);

  const userStr = localStorage.getItem('user');
  const user: UserData | null = userStr ? JSON.parse(userStr) : null;
  const isWorker = user?.role === 'WORKER';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const isLight = theme === 'light';

  const textColor = isLight ? '#1e293b' : '#f4f6fb'; 
  const mutedColor = isLight ? '#64748b' : '#8b97b1'; 
  const dimColor = isLight ? '#94a3b8' : '#5c6884'; 
  const bgSidebar = isLight ? '#ffffff' : '#0e1628';
  const bgCard = isLight ? '#f8fafc' : '#131c31'; 
  const borderColor = isLight ? '#e2e8f0' : '#1f2a44'; 
  
  const logoutBg = isLight ? '#fef2f2' : 'rgba(239, 68, 68, 0.15)';
  const logoutColor = isLight ? '#dc2626' : '#f87171';
  const logoutBorder = isLight ? '#fecaca' : 'rgba(239, 68, 68, 0.3)';

  const linkStyle = ({ isActive }: { isActive: boolean }) => ({
    display: 'flex', alignItems: 'center', padding: '10px 14px',
    borderRadius: '8px', textDecoration: 'none', fontSize: '0.9rem',
    fontWeight: isActive ? 700 : 500,
    color: isActive ? (isLight ? '#0f172a' : '#ffffff') : mutedColor, 
    backgroundColor: isActive ? 'var(--accent)' : 'transparent',
    borderLeft: isActive ? `4px solid ${isLight ? '#0f172a' : '#ffffff'}` : '4px solid transparent',
    transition: 'all 0.15s ease', marginBottom: '4px',
    boxShadow: isActive ? '0 4px 12px rgba(59, 91, 253, 0.4)' : 'none'
  });

  const btnStyle = {
    width: '100%', padding: '10px', background: 'transparent', color: textColor, 
    border: `1px solid ${borderColor}`, borderRadius: '8px', cursor: 'pointer', 
    fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px',
    transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', 
    justifyContent: 'center', gap: '8px'
  };

  return (
    <aside style={{
      width: '260px', flexShrink: 0, backgroundColor: bgSidebar,
      borderRight: `1px solid ${borderColor}`, display: 'flex',
      flexDirection: 'column', padding: '24px 16px', height: '100vh',
      position: 'sticky', top: 0, overflowY: 'auto',
      transition: 'background-color 0.3s ease, border-color 0.3s ease'
    }}>
      {/* BRAND */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 8px 24px' }}>
        <div style={{ 
          width: '40px', height: '40px', borderRadius: '12px', 
          backgroundColor: isLight ? 'rgba(59, 91, 253, 0.08)' : 'rgba(59, 91, 253, 0.2)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' 
        }}>
          <img 
  src={logoImg} 
  alt="JOSAM Logo" 
  style={{ width: '50px', height: '50px', borderRadius: '10px', objectFit: 'cover' }} 
/>
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em', color: textColor }}>JOSAM</div>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', color: mutedColor }}>PIG FARM</div>
        </div>
      </div>

      {/* USER PROFILE */}
      <div style={{ 
        display: 'flex', alignItems: 'center', gap: '14px', padding: '14px', 
        border: `1px solid ${isLight ? '#cbd5e1' : '#2a3958'}`, borderRadius: '12px', 
        marginBottom: '24px', backgroundColor: bgCard,
        boxShadow: isLight ? '0 2px 6px rgba(0,0,0,0.05)' : '0 4px 12px rgba(0,0,0,0.15)' 
      }}>
        <div style={{ 
          width: '42px', height: '42px', borderRadius: '10px', 
          backgroundColor: 'var(--accent)', color: '#05ee66', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          fontWeight: 800, fontSize: '1.1rem', boxShadow: '0 2px 8px rgba(59, 91, 253, 0.3)'
        }}>
          {user?.name?.charAt(0).toUpperCase() || 'F'}
        </div>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: textColor, whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
            {user?.name || 'Farmer'}
          </div>
          <div style={{ fontSize: '0.75rem', fontWeight: 500, color: mutedColor }}>
            {isWorker ? 'Field worker' : 'Farm owner'}
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        
        {!isWorker && (
          <>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.15em', color: dimColor, padding: '0 10px 10px' }}>FARM OPS</div>
            <NavLink to="/" end style={linkStyle}>{t('Dashboard')}</NavLink>
            <NavLink to="/breeding" style={linkStyle}>{t('Breeding')}</NavLink>
            <NavLink to="/herd" style={linkStyle}>{t('Herd Overview') || 'Herd Overview'}</NavLink>
            <NavLink to="/pens" style={linkStyle}>{t('Pens')}</NavLink>
          </>
        )}

        <NavLink to="/inventory" style={linkStyle}>{t('Inventory')}</NavLink>

        {!isWorker && (
          <>
            <NavLink to="/feeding" style={linkStyle}>{t('Feeding and Growth')}</NavLink>
            <NavLink to="/feed-analytics" style={linkStyle}>{t('FeedAnalytics')}</NavLink>
            <NavLink to="/health" style={linkStyle}>{t('Health')}</NavLink>
            <NavLink to="/finance" style={linkStyle}>{t('Finance') || 'Finance'}</NavLink>
            <NavLink to="/bookings" style={linkStyle}>{t('Bookings')}</NavLink>
            
            <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.15em', color: dimColor, padding: '20px 10px 10px' }}>ACCOUNT</div>
            
            {/* NEW STORE LINK */}
            <NavLink to="/shop" target="_blank" rel="noopener noreferrer" style={linkStyle}>
             View Store
            </NavLink>
            
            <NavLink to="/settings" style={linkStyle}>Settings</NavLink>
          </>
        )}
      </nav>

      {/* BOTTOM CONTROLS */}
      <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: `1px solid ${borderColor}` }}>
     
        <button onClick={toggleTheme} style={btnStyle}>
          {theme === 'light' ? '🌙 Dark mode' : '☀️ Light mode'}
        </button>
        <button 
          onClick={handleLogout} 
          style={{ 
            width: '100%', padding: '10px', background: logoutBg, color: logoutColor, 
            border: `1px solid ${logoutBorder}`, borderRadius: '8px', cursor: 'pointer', 
            fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.2s ease',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
          onMouseOver={(e) => { e.currentTarget.style.background = isLight ? '#fee2e2' : 'rgba(239, 68, 68, 0.25)'; }}
          onMouseOut={(e) => { e.currentTarget.style.background = logoutBg; }}
        >
          Log out
        </button>
      </div>
    </aside>
  );
}