import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import LegalConsentModal from './components/LegalConsentModal';
import SecurityGateModal from './components/SecurityGateModal';
import BannedScreen from './components/BannedScreen';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ListingDetailPage from './pages/ListingDetailPage';
import SubmitPage from './pages/SubmitPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import LegalPage from './pages/LegalPage';

export default function App() {
  const [humanGatePassed, setHumanGatePassed] = useState(
    () => sessionStorage.getItem('nova_human_verified') === '1'
  );

  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/listing/:slug" element={<ListingDetailPage />} />
                <Route path="/submit" element={<SubmitPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/legal" element={<LegalPage />} />
              </Routes>
            </main>
            <Footer />
            <BannedScreen />
            <SecurityGateModal
              open={!humanGatePassed}
              onVerified={() => setHumanGatePassed(true)}
            />
            {humanGatePassed && (
              <>
                <LoginModal />
                <LegalConsentModal />
              </>
            )}
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
