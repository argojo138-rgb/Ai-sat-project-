import React, { useContext, useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Moon,
  Languages,
  Menu,
  X,
  Radio,
  LogOut,
  LogIn,
  UserCircle,
  ChevronDown,
  Satellite,
  CloudRainWind,
  BrainCircuit,
  AlertTriangle,
  CarFront,
  QrCode,
  Bell,
  Map,
  Truck,
  HeartPulse,
  Users,
  Hospital,
  Droplets,
  ShieldCheck,
  Route,
  BarChart3,
  Shield,
  Sliders,
  ClipboardList,
  LayoutDashboard,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ThemeContext } from '../../context/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import NotificationBell from '../shared/NotificationBell';
import api from '../../services/api';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const [openMenu, setOpenMenu] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sosSending, setSosSending] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleLanguage = () => {
    const next = i18n.language === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(next);
    localStorage.setItem('rescue360_lang', next);
  };

  const triggerQuickSos = async () => {
    setSosSending(true);
    const sendBeacon = async (lat, lng) => {
      try {
        const { data } = await api.post('/incidents', {
          type: 'sos',
          category: 'SOS',
          location: { lat, lng, address: 'Quick SOS GPS Beacon' },
          injuries: 1,
          description: 'One-touch high-priority SOS beacon activated from RESCUE360 top command bar',
        });
        const code = data?.data?.trackingCode;
        toast.success(`SOS transmitted! Pass ${code || ''} generated.`);
        if (code) {
          navigate(`/track/${code}`);
        } else {
          navigate('/sos');
        }
      } catch {
        toast.error('Failed to transmit SOS signal. Call 112 immediately.');
      } finally {
        setSosSending(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => sendBeacon(pos.coords.latitude, pos.coords.longitude),
        () => sendBeacon(19.076, 72.8777),
        { timeout: 3500 }
      );
    } else {
      sendBeacon(19.076, 72.8777);
    }
  };

  const megaSections = [
    {
      id: 'dashboard',
      label: t('navDashboard'),
      to: '/',
      items: [
        { to: '/', label: 'Command Overview', desc: 'Live aero-cyber KPIs & telemetry grid', icon: LayoutDashboard },
        ...(isAdmin
          ? [{ to: '/admin', label: 'Incident Command Center', desc: 'Dispatcher triage, unit assignments & ops', icon: Shield }]
          : []),
      ],
    },
    {
      id: 'intelligence',
      label: t('navIntelligence'),
      items: [
        { to: '/satellite', label: t('satellite'), desc: 'NDWI/dNBR scans, Before/After slider & sensor HUD', icon: Satellite },
        { to: '/predictions', label: t('predictions'), desc: 'Flood, landslide, wildfire & cyclone Explainable AI', icon: BrainCircuit },
        { to: '/weather', label: t('weather'), desc: 'Atmospheric radar, rainfall & wind surge metrics', icon: CloudRainWind },
        ...(isAdmin
          ? [{ to: '/admin/satellite', label: 'Upload EO Imagery', desc: 'Ingest SAR/Sentinel-2 frames for CV analysis', icon: Satellite }]
          : []),
      ],
    },
    {
      id: 'incidents',
      label: t('navIncidents'),
      items: [
        { to: '/sos', label: t('sosGateway'), desc: 'One-touch SOS dispatcher & encrypted QR pass', icon: QrCode },
        { to: '/accidents', label: t('accidents'), desc: 'YOLOv8 CCTV detection & DBSCAN accident hotspots', icon: CarFront },
        { to: '/track', label: t('tracker'), desc: 'Live citizen incident & responder status tracker', icon: Radio },
        { to: '/alerts', label: t('alerts'), desc: 'Real-time threat ticker & public advisories', icon: Bell },
      ],
    },
    {
      id: 'operations',
      label: t('navOperations'),
      items: [
        { to: '/map', label: t('liveMap'), desc: 'GIS clusters, hazard avoidance & evacuation vectors', icon: Map },
        { to: '/ambulances', label: t('ambulances'), desc: 'Multi-agency GPS fleet telemetry & dispatch states', icon: Truck },
        { to: '/injury-help', label: t('injuryHelp'), desc: 'Smart triage matching to nearest ICU & ambulance', icon: HeartPulse },
        { to: '/community', label: t('community'), desc: 'Missing persons registry & volunteer deployment', icon: Users },
      ],
    },
    {
      id: 'infrastructure',
      label: t('navInfrastructure'),
      items: [
        { to: '/hospitals', label: t('hospitals'), desc: 'ER surge status, ICU beds, oxygen & trauma levels', icon: Hospital },
        { to: '/blood-bank', label: t('bloodBank'), desc: 'Live blood group unit inventory across hospitals', icon: Droplets },
        { to: '/safe-zones', label: t('safeZones'), desc: 'Verified shelter camps, beds, food & hydration stock', icon: ShieldCheck },
        ...(isAdmin
          ? [
              { to: '/admin/roads', label: 'Roads & Closures', desc: 'Manage blocked corridors & alternate routes', icon: Route },
              { to: '/admin/zones', label: 'Hazard Zones', desc: 'Configure polygon risk zones & telemetry', icon: AlertTriangle },
            ]
          : []),
      ],
    },
    {
      id: 'resources',
      label: t('navResources'),
      to: isAdmin ? '/admin/resources' : '/safe-zones',
      items: [
        { to: '/safe-zones', label: 'Evacuation Shelters & Camps', desc: 'Food packs, water liters & medical kits stock', icon: ShieldCheck },
        { to: '/map', label: 'OSRM Hazard-Free Routing', desc: 'Dynamic evacuation corridors avoiding floods', icon: Route },
        ...(isAdmin
          ? [{ to: '/admin/resources', label: 'AI Resource Allocation', desc: 'Supply vs demand balancing across sectors', icon: Sliders }]
          : []),
      ],
    },
    {
      id: 'analytics',
      label: t('navAnalytics'),
      to: '/analytics',
      items: [
        { to: '/analytics', label: 'Prediction & Fleet Analytics', desc: 'Risk trends, fleet readiness & PDF SITREP export', icon: BarChart3 },
        ...(isAdmin
          ? [
              { to: '/admin/alerts', label: 'Broadcast Alert Console', desc: 'Push & email alerts across target sectors', icon: Bell },
              { to: '/admin/users', label: 'Operator Access Control', desc: 'Manage citizen, dispatcher & responder roles', icon: Users },
              { to: '/admin/audit', label: 'Command Audit Log', desc: 'Immutable operational & dispatch audit trail', icon: ClipboardList },
            ]
          : []),
      ],
    },
  ];

  return (
    <div ref={navRef} className="sticky top-0 z-50 px-3 sm:px-5 pt-2.5 no-print">
      <header className="mx-auto max-w-[1440px] rounded-2xl border border-sky-200/80 dark:border-[#00E5FF]/20 bg-white/90 dark:bg-[#0F1A2E]/85 backdrop-blur-xl px-3 sm:px-5 py-2.5 shadow-lightGlow dark:shadow-glow transition-colors duration-300">
        <div className="flex items-center justify-between gap-2">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0099FF] to-[#00E5FF] text-slate-950 shadow-glow">
              <span className="text-lg leading-none" role="img" aria-label="satellite">
                🛰️
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-wider text-slate-900 dark:text-white">
                  {t('brand')} <span className="text-[#0099FF] dark:text-[#00E5FF]">| {t('brandTag')}</span>
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono ${
                    connected
                      ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30'
                      : 'bg-[#FF9500]/20 text-[#FF9500] border border-[#FF9500]/30'
                  }`}
                >
                  <Radio className="h-2.5 w-2.5 animate-pulse" />
                  {connected ? 'LIVE' : 'SYNC'}
                </span>
              </div>
              <p className="hidden xl:block text-[10px] font-mono text-slate-500 dark:text-slate-400">
                {t('subtitle')}
              </p>
            </div>
          </Link>

          {/* Desktop Horizontal Mega-Menu Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {megaSections.map((sec) => {
              const isOpen = openMenu === sec.id;
              return (
                <div
                  key={sec.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(sec.id)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (sec.items.length === 1 && sec.to) {
                        navigate(sec.to);
                        setOpenMenu(null);
                      } else {
                        setOpenMenu(isOpen ? null : sec.id);
                      }
                    }}
                    className={`flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all ${
                      isOpen
                        ? 'bg-[#00E5FF]/15 text-[#0099FF] dark:text-[#00E5FF]'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-[#0099FF] dark:hover:text-[#00E5FF]'
                    }`}
                  >
                    <span>{sec.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 top-full pt-2 w-80 z-50"
                      >
                        <div className="rounded-2xl border border-sky-200 dark:border-[#00E5FF]/25 bg-white/95 dark:bg-[#0F1A2E]/95 backdrop-blur-xl p-2 shadow-2xl">
                          {sec.items.map((item) => {
                            const Icon = item.icon;
                            return (
                              <NavLink
                                key={item.to + item.label}
                                to={item.to}
                                end={item.to === '/' || item.to === '/admin'}
                                className={({ isActive }) =>
                                  `flex items-start gap-3 rounded-xl p-2.5 transition ${
                                    isActive
                                      ? 'bg-[#00E5FF]/15 border border-[#00E5FF]/30 text-[#0099FF] dark:text-[#00E5FF]'
                                      : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-800 dark:text-slate-200'
                                  }`
                                }
                              >
                                <div className="mt-0.5 rounded-lg bg-[#0099FF]/10 dark:bg-[#00E5FF]/15 p-1.5 text-[#0099FF] dark:text-[#00E5FF]">
                                  <Icon className="h-4 w-4" />
                                </div>
                                <div>
                                  <p className="text-xs font-bold leading-tight">{item.label}</p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    {item.desc}
                                  </p>
                                </div>
                              </NavLink>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={triggerQuickSos}
              disabled={sosSending}
              className="flex items-center gap-1.5 rounded-xl bg-[#FF3B30] px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-extrabold text-white shadow-dangerGlow hover:brightness-110 active:scale-95 transition"
            >
              <span className="h-2 w-2 rounded-full bg-white animate-ping" />
              <span className="keep-white">{sosSending ? 'SENDING...' : t('sos')}</span>
            </button>

            <NotificationBell />

            <button
              onClick={toggleLanguage}
              className="hidden sm:flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-2.5 py-2 text-xs font-mono text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 transition"
              title="Switch Language (EN / TA)"
            >
              <Languages className="h-3.5 w-3.5 text-[#0099FF] dark:text-[#00E5FF]" />
              <span>{i18n.language === 'ta' ? 'TA' : 'EN'}</span>
            </button>

            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 p-2 text-slate-700 dark:text-slate-300 hover:bg-cyan-50 dark:hover:bg-white/10 transition-colors"
              title="Toggle Dark/Light Theme"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={darkMode ? 'dark' : 'light'}
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                >
                  {darkMode ? (
                    <Sun className="h-4 w-4 text-[#FF9500]" />
                  ) : (
                    <Moon className="h-4 w-4 text-[#0099FF]" />
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.button>

            {/* Profile Dropdown */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-2.5 py-1.5 hover:bg-slate-200 dark:hover:bg-white/10 transition"
                >
                  <UserCircle className="h-4 w-4 text-[#0099FF] dark:text-[#00E5FF]" />
                  <span className="hidden xl:inline text-xs font-semibold text-slate-800 dark:text-white max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-sky-200 dark:border-[#00E5FF]/25 bg-white dark:bg-[#0F1A2E] p-3 shadow-2xl z-50 space-y-2"
                    >
                      <div className="border-b border-slate-200 dark:border-white/10 pb-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{user.name}</p>
                        <p className="text-[10px] font-mono uppercase text-[#0099FF] dark:text-[#00E5FF]">
                          {user.role}
                        </p>
                      </div>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                        >
                          <Shield className="h-3.5 w-3.5 text-[#00E5FF]" />
                          Command Center
                        </Link>
                      )}
                      <Link
                        to="/track"
                        className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                      >
                        <QrCode className="h-3.5 w-3.5 text-[#10B981]" />
                        Track Incident Pass
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          navigate('/');
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#FF3B30] hover:bg-[#FF3B30]/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        {t('logout')}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0099FF] to-[#00E5FF] px-3 py-2 text-xs font-bold text-slate-950 shadow-glow hover:brightness-110 transition"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t('login')}</span>
              </Link>
            )}

            {/* Mobile Hamburger Button (NO DRAWER - triggers full-screen dropdown overlay) */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 p-2 text-slate-700 dark:text-slate-200"
              aria-label="Toggle full-screen menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Overlay Dropdown Mobile Menu (ZERO SIDEBAR / NO DRAWER) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[74px] bottom-0 z-40 overflow-y-auto bg-[#F8FAFC]/95 dark:bg-[#070D19]/95 backdrop-blur-2xl p-4 sm:p-6 lg:hidden"
          >
            <div className="mx-auto max-w-2xl space-y-5 pb-16">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
                <span className="text-xs font-mono uppercase tracking-widest text-[#0099FF] dark:text-[#00E5FF]">
                  RESCUE360 Horizontal Grid Navigation
                </span>
                <button
                  onClick={toggleLanguage}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/15 px-3 py-1.5 text-xs font-mono"
                >
                  <Languages className="h-3.5 w-3.5 text-[#00E5FF]" />
                  {i18n.language === 'ta' ? 'தமிழ் (TA)' : 'English (EN)'}
                </button>
              </div>

              {megaSections.map((sec) => (
                <div key={sec.id} className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {sec.label}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sec.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to + item.label}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0F1A2E] p-3"
                        >
                          <Icon className="h-4 w-4 text-[#0099FF] dark:text-[#00E5FF] shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {item.desc}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Navbar;
