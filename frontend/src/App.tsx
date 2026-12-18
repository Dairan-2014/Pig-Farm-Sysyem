import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { LanguageProvider } from './LanguageContext';

import bgImage from './assets/farm-bg.jpg';

import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Breeding from './pages/Breeding';
import Pens from './pages/Pens';
import Feeding from './pages/Feeding';
import FeedAnalytics from './pages/FeedAnalytics';
import Health from './pages/Health';
import Finance from './pages/Finances';
import Bookings from './pages/Booking';
import Storefront from './pages/Storefront';
import Settings from './pages/Settings';
import Inventory from './pages/Inventory';
import Herd from './pages/Herd';

function useCurrentUser() {
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const isWorker = user?.role === 'WORKER';
  return { user, isWorker };
}

// Layout wrapper for all protected dashboard routes
function FarmLayout() {
  const { user } = useCurrentUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
}

function App() {
  const { user, isWorker } = useCurrentUser();
  const homeForRole = isWorker ? '/inventory' : '/';

  useEffect(() => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const overlay = isLight
      ? 'linear-gradient(to bottom, rgba(248, 250, 249, 0.7), rgba(248, 250, 249, 0.95))'
      : 'linear-gradient(to bottom, rgba(6, 18, 12, 0.8), rgba(6, 18, 12, 0.95))';

    document.body.style.backgroundImage = `${overlay}, url(${bgImage})`;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center';
    document.body.style.backgroundAttachment = 'fixed';
    document.body.style.backgroundRepeat = 'no-repeat';
  }, []);

  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/shop" element={<Storefront />} />
          <Route path="/login" element={user ? <Navigate to={homeForRole} replace /> : <Login />} />

          {/* PROTECTED FARM ROUTES */}
          <Route element={<FarmLayout />}>
            <Route path="/" element={isWorker ? <Navigate to="/inventory" replace /> : <Dashboard />} />
            <Route path="/herd" element={isWorker ? <Navigate to="/inventory" replace /> : <Herd />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/breeding" element={isWorker ? <Navigate to="/inventory" replace /> : <Breeding />} />
            <Route path="/pens" element={isWorker ? <Navigate to="/inventory" replace /> : <Pens />} />
            <Route path="/feeding" element={isWorker ? <Navigate to="/inventory" replace /> : <Feeding />} />
            <Route path="/feed-analytics" element={isWorker ? <Navigate to="/inventory" replace /> : <FeedAnalytics />} />
            <Route path="/health" element={isWorker ? <Navigate to="/inventory" replace /> : <Health />} />
            <Route path="/finance" element={isWorker ? <Navigate to="/inventory" replace /> : <Finance />} />
            <Route path="/bookings" element={isWorker ? <Navigate to="/inventory" replace /> : <Bookings />} />
            <Route path="/settings" element={isWorker ? <Navigate to="/inventory" replace /> : <Settings />} />
            <Route path="*" element={<Navigate to={homeForRole} replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;