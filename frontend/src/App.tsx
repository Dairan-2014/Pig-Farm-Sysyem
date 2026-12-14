import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { LanguageProvider } from './LanguageContext';

// --- IMPORT THE BACKGROUND IMAGE ---
import bgImage from './assets/farm-bg.jpg';

// Import all your pages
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

function App() {
  const { user, isWorker } = useCurrentUser();
  const homeForRole = isWorker ? '/inventory' : '/';

  // --- APPLY BACKGROUND IMAGE TO THE BODY ---
  useEffect(() => {
    // Determine if it's light or dark mode to set the correct overlay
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
          <Route path="/login" element={user ? <Navigate to={homeForRole} /> : <Login />} />

          {/* PROTECTED FARM ROUTES */}
          <Route
            path="/*"
            element={
              user ? (
                <div className="app-container">
                  <Sidebar />
                  <div className="main-content">
                    <Routes>
                      {/* "/" → Dashboard for farmer, Inventory for worker */}
                      <Route
                        path="/"
                        element={isWorker ? <Navigate to="/inventory" /> : <Dashboard />}
                      />

                      {/* New Herd Overview Tab */}
                      <Route path="/herd" element={isWorker ? <Navigate to="/inventory" /> : <Herd />} />

                      {/* Inventory — allowed for everyone */}
                      <Route path="/inventory" element={<Inventory />} />

                      {/* Worker attempting restricted pages gets redirected to Inventory */}
                      <Route path="/breeding" element={isWorker ? <Navigate to="/inventory" /> : <Breeding />} />
                      <Route path="/pens" element={isWorker ? <Navigate to="/inventory" /> : <Pens />} />
                      <Route path="/feeding" element={isWorker ? <Navigate to="/inventory" /> : <Feeding />} />
                      <Route path="/feed-analytics" element={isWorker ? <Navigate to="/inventory" /> : <FeedAnalytics />} />
                      <Route path="/health" element={isWorker ? <Navigate to="/inventory" /> : <Health />} />
                      <Route path="/finance" element={isWorker ? <Navigate to="/inventory" /> : <Finance />} />
                      <Route path="/bookings" element={isWorker ? <Navigate to="/inventory" /> : <Bookings />} />
                      <Route path="/settings" element={isWorker ? <Navigate to="/inventory" /> : <Settings />} />

                      {/* Fallback */}
                      <Route path="*" element={<Navigate to={homeForRole} />} />
                    </Routes>
                  </div>
                </div>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;