import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiDashboardLine, RiMedicineBottleLine, RiAlertLine,
  RiBarChartBoxLine, RiBrainLine, RiCalendarLine,
  RiSettingsLine, RiLogoutBoxLine, RiMenuFoldLine,
  RiMenuUnfoldLine, RiShieldLine, RiAddLine,
} from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';
import { fadeInLeft, staggerContainer, staggerItem } from '../../animations/variants';

const navItems = [
  { path: '/dashboard', icon: RiDashboardLine, label: 'Dashboard' },
  { path: '/medicines', icon: RiMedicineBottleLine, label: 'Médicaments' },
  { path: '/add-medicine', icon: RiAddLine, label: 'Ajouter' },
  { path: '/alerts', icon: RiAlertLine, label: 'Alertes', badge: 3 },
  { path: '/expiration', icon: RiCalendarLine, label: 'Expiration' },
  { path: '/analytics', icon: RiBarChartBoxLine, label: 'Analytics' },
  { path: '/ai-predictions', icon: RiBrainLine, label: 'IA Prédictive' },
  { path: '/settings', icon: RiSettingsLine, label: 'Paramètres' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="relative flex flex-col h-screen flex-shrink-0 overflow-hidden"
      style={{
        background: 'rgba(10, 15, 30, 0.95)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-white/5">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' }}>
                <RiShieldLine className="text-white text-lg" />
              </div>
              <div>
                <div className="font-display font-bold text-white text-sm leading-none">SmartPharma</div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">Stock AI v1.0</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {collapsed && (
          <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' }}>
            <RiShieldLine className="text-white text-lg" />
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all ml-auto"
        >
          {collapsed ? <RiMenuUnfoldLine /> : <RiMenuFoldLine />}
        </button>
      </div>

      {/* Nav */}
      <motion.nav
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden"
      >
        {navItems.map((item) => (
          <motion.div key={item.path} variants={staggerItem}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link relative ${isActive ? 'active' : ''} ${collapsed ? 'justify-center px-2' : ''}`
              }
            >
              <item.icon className="text-xl flex-shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="text-sm whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {item.badge && !collapsed && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-danger-500/20 text-danger-400 border border-danger-500/30">
                  {item.badge}
                </span>
              )}
              {item.badge && collapsed && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger-500" />
              )}
            </NavLink>
          </motion.div>
        ))}
      </motion.nav>

      {/* User + Logout */}
      <div className="p-3 border-t border-white/5">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl mb-2"
              style={{ background: 'rgba(255,255,255,0.03)' }}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' }}>
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-semibold text-slate-200 truncate">{user?.name}</div>
                <div className="text-[10px] text-slate-500 truncate">{user?.role}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium ${collapsed ? 'justify-center' : ''}`}
        >
          <RiLogoutBoxLine className="text-lg flex-shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Déconnexion
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
