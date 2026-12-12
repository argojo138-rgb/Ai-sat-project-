import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import RoleGuard from './components/shared/RoleGuard';

// Public & Operational Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import LiveMap from './pages/LiveMap';
import Ambulances from './pages/Ambulances';
import Hospitals from './pages/Hospitals';
import SafeZones from './pages/SafeZones';
import Alerts from './pages/Alerts';
import InjuryHelp from './pages/InjuryHelp';
import Weather from './pages/Weather';
import Analytics from './pages/Analytics';
import BloodBank from './pages/BloodBank';
import Community from './pages/Community';
import SatelliteIntelligence from './pages/SatelliteIntelligence';
import DisasterPredictions from './pages/DisasterPredictions';
import RoadAccidentIntelligence from './pages/RoadAccidentIntelligence';
import SosGateway from './pages/SosGateway';
import CitizenTracker from './pages/CitizenTracker';
import NotFound from './pages/NotFound';

// Command & Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageAmbulances from './pages/admin/ManageAmbulances';
import ManageHospitals from './pages/admin/ManageHospitals';
import ManageZones from './pages/admin/ManageZones';
import ManageRoads from './pages/admin/ManageRoads';
import ManageAlerts from './pages/admin/ManageAlerts';
import ManageUsers from './pages/admin/ManageUsers';
import SatelliteUpload from './pages/admin/SatelliteUpload';
import ResourceAllocation from './pages/admin/ResourceAllocation';
import AuditLog from './pages/admin/AuditLog';

const OPERATOR_ROLES = ['admin', 'dispatcher', 'disaster_officer', 'responder'];

const AppShell = () => {
  const [searchQuery] = useState('');
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Strictly Horizontal Floating Navigation (Zero Sidebars) */}
      <Navbar />

      <main className="flex-1 min-w-0 px-3 sm:px-6 pt-5 pb-4 flex flex-col justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mx-auto w-full max-w-[1440px]"
          >
            <Routes location={location}>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/map" element={<LiveMap searchQuery={searchQuery} />} />
              <Route path="/ambulances" element={<Ambulances searchQuery={searchQuery} />} />
              <Route path="/hospitals" element={<Hospitals searchQuery={searchQuery} />} />
              <Route path="/safe-zones" element={<SafeZones />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/injury-help" element={<InjuryHelp />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/blood-bank" element={<BloodBank />} />
              <Route path="/community" element={<Community />} />

              {/* RESCUE360 Core Intelligence & Public Gateway Routes */}
              <Route path="/satellite" element={<SatelliteIntelligence />} />
              <Route path="/predictions" element={<DisasterPredictions />} />
              <Route path="/accidents" element={<RoadAccidentIntelligence />} />
              <Route path="/sos" element={<SosGateway />} />
              <Route path="/track" element={<CitizenTracker />} />
              <Route path="/track/:trackingCode" element={<CitizenTracker />} />

              {/* Command Center Protected Routes */}
              <Route
                path="/admin"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <AdminDashboard />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/ambulances"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <ManageAmbulances />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/hospitals"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <ManageHospitals />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/zones"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <ManageZones />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/roads"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <ManageRoads />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/alerts"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <ManageAlerts />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <RoleGuard roles={['admin']}>
                    <ManageUsers />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/satellite"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <SatelliteUpload />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/resources"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <ResourceAllocation />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/audit"
                element={
                  <RoleGuard roles={OPERATOR_ROLES}>
                    <AuditLog />
                  </RoleGuard>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
        <Footer />
      </main>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <AppShell />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#0F1A2E',
                  color: '#E5E7EB',
                  border: '1px solid rgba(0,229,255,0.25)',
                },
              }}
            />
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
