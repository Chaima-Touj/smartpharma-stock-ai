import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiBellLine, RiSearchLine, RiMoonLine } from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';
import { mockAlerts } from '../../data/mockData';
import { formatDate } from '../../utils/helpers';
import { useNavigate } from 'react-router-dom';

const alertIcons = { critical: '🔴', warning: '🟠', info: '🔵' };

export default function Header({ title, subtitle }) {
  const { user } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const navigate = useNavigate();
  const unread = mockAlerts.filter(a => !a.read).length;

  return (
    <header className="flex items-center justify-between px-8 py-5 border-b border-white/5"
      style={{ background: 'rgba(10,15,30,0.6)', backdropFilter: 'blur(10px)' }}>
      {/* Title */}
      <div>
        <h1 className="font-display font-bold text-xl text-white">{title}</h1>
        {subtitle && <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-400 text-sm"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <RiSearchLine />
          <span className="text-xs hidden sm:block">Rechercher...</span>
          <span className="text-[10px] font-mono px-1 py-0.5 rounded bg-white/10 hidden sm:block">⌘K</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative p-2.5 rounded-xl text-slate-400 hover:text-white transition-all"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <RiBellLine className="text-lg" />
            {unread > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-danger-500 text-white text-[9px] flex items-center justify-center font-bold"
              >
                {unread}
              </motion.span>
            )}
          </button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-12 w-80 rounded-2xl overflow-hidden z-50"
                style={{
                  background: 'rgba(10,15,30,0.98)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <div className="p-4 border-b border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white text-sm">Notifications</span>
                    <span className="badge-danger text-[10px]">{unread} nouvelles</span>
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {mockAlerts.slice(0, 4).map(alert => (
                    <div
                      key={alert._id}
                      onClick={() => { navigate('/alerts'); setShowNotifs(false); }}
                      className={`p-3 border-b border-white/5 cursor-pointer hover:bg-white/5 transition-all ${!alert.read ? 'bg-white/[0.02]' : ''}`}
                    >
                      <div className="flex gap-2">
                        <span>{alertIcons[alert.type]}</span>
                        <div>
                          <div className="text-xs font-semibold text-slate-200">{alert.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{alert.message}</div>
                          <div className="text-[10px] text-slate-600 mt-1">{formatDate(alert.createdAt)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 text-center">
                  <button
                    onClick={() => { navigate('/alerts'); setShowNotifs(false); }}
                    className="text-xs text-primary-400 hover:text-primary-300 font-medium"
                  >
                    Voir toutes les alertes →
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-2 pl-3 border-l border-white/10">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' }}>
            {user?.name?.charAt(0) || 'A'}
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold text-slate-300">{user?.name?.split(' ')[0]}</div>
            <div className="text-[10px] text-slate-500">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
