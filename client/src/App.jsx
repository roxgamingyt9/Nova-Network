import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { api } from './lib/api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import LegalConsentModal from './components/LegalConsentModal';
import SecurityGateModal from './components/SecurityGateModal';
import BannedScreen from './components/BannedScreen';
import AnnouncementBanner from './components/AnnouncementBanner';
import MaintenanceScreen from './components/MaintenanceScreen';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import ListingDetailPage from './pages/ListingDetailPage';
import SubmitPage from './pages/SubmitPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import LegalPage from './pages/LegalPage';
import UserProfilePage from './pages/UserProfilePage';
import ReportBugsPage from './pages/ReportBugsPage';
import DevAnnouncementsPage from './pages/DevAnnouncementsPage';

export default function App() {
  const [humanGatePassed, setHumanGatePassed] = useState(
    () =>
      localStorage.getItem('nova_human_verified') === '1' ||
      Boolean(localStorage.getItem('nova_auth_token'))
  );
  const [siteStatus, setSiteStatus] = useState({
    announcement_text: '',
    announcement_type: 'promo',
    maintenance_mode: false,
    maintenance_message: ''
  });
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    api.getSiteStatus().then(setSiteStatus).catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            {!bannerDismissed && (
              <AnnouncementBanner
                announcement={siteStatus.announcement_text}
                type={siteStatus.announcement_type}
                onDismiss={() => setBannerDismissed(true)}
              />
            )}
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
                <Route path="/user/:username" element={<UserProfilePage />} />
                <Route path="/report-bugs" element={<ReportBugsPage />} />
                <Route path="/dev-announcements" element={<DevAnnouncementsPage channel="dev" />} />
                <Route path="/bug-fixes" element={<DevAnnouncementsPage channel="bug_fixes" />} />
                <Route path="/updates" element={<DevAnnouncementsPage channel="updates" />} />
              </Routes>
            </main>
            <Footer />
            {siteStatus.maintenance_mode && (
              <MaintenanceScreen message={siteStatus.maintenance_message} />
            )}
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
