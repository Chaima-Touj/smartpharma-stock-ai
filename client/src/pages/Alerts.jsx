import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiAlertLine, RiCheckLine, RiCloseLine, RiTimeLine } from 'react-icons/ri';
import DashboardLayout from '../layouts/DashboardLayout';
import { useMedicines } from '../context/MedicineContext';
import { mockAlerts } from '../data/mockData';
import { daysUntilExpiry, formatDate, predictStockout } from '../utils/helpers';
import { staggerContainer, staggerItem } from '../animations/variants';

export default function Alerts() {
  const { medicines } = useMedicines();
  const [alerts, setAlerts] = useState(mockAlerts);
  const [filter, setFilter] = useState('all');

  // Generate dynamic alerts from medicines
  const dynamicAlerts = medicines.flatMap(med => {
    const a = [];
    if (med.quantity <= med.minQuantity * 0.5) {
      a.push({ _id: `d-c-${med._id}`, type: 'critical', title: `Stock critique — ${med.name}`, message: `Seulement ${med.quantity} unités restantes (min: ${med.minQuantity}).`, medicine: med.name, createdAt: new Date().toISOString(), read: false, dynamic: true });
    } else if (med.quantity <= med.minQuantity) {
      a.push({ _id: `d-w-${med._id}`, type: 'warning', title: `Stock faible — ${med.name}`, message: `${med.quantity} unités restantes. Seuil minimum: ${med.minQuantity}.`, medicine: med.name, createdAt: new Date().toISOString(), read: false, dynamic: true });
    }
    const days = daysUntilExpiry(med.expirationDate);
    if (days <= 30 && days >= 0) {
      a.push({ _id: `d-e-${med._id}`, type: 'critical', title: `Expiration imminente — ${med.name}`, message: `Expire dans ${days} jours (${formatDate(med.expirationDate)}).`, medicine: med.name, createdAt: new Date().toISOString(), read: false, dynamic: true });
    } else if (days <= 90 && days >= 0) {
      a.push({ _id: `d-ew-${med._id}`, type: 'warning', title: `Expiration proche — ${med.name}`, message: `Expire dans ${days} jours (${formatDate(med.expirationDate)}).`, medicine: med.name, createdAt: new Date().toISOString(), read: false, dynamic: true });
    }
    return a;
  });

  const allAlerts = [...dynamicAlerts, ...alerts].filter(a => filter === 'all' || a.type === filter);

  const markRead = (id) => setAlerts(p => p.map(a => a._id === id ? { ...a, read: true } : a));
  const dismiss = (id) => setAlerts(p => p.filter(a => a._id !== id));

  const typeConfig = {
    critical: { color: 'text-danger-400', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', dot: 'bg-danger-400', label: 'Critique', icon: '🔴' },
    warning: { color: 'text-warning-400', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.2)', dot: 'bg-warning-400', label: 'Attention', icon: '🟠' },
    info: { color: 'text-primary-400', bg: 'rgba(14,165,233,0.08)', border: 'rgba(14,165,233,0.2)', dot: 'bg-primary-400', label: 'Info', icon: '🔵' },
  };

  const counts = {
    all: dynamicAlerts.length + alerts.length,
    critical: allAlerts.filter(a => a.type === 'critical').length,
    warning: allAlerts.filter(a => a.type === 'warning').length,
    info: allAlerts.filter(a => a.type === 'info').length,
  };

  return (
    <DashboardLayout title="Alertes" subtitle="Surveillance automatique du stock et des expirations">
      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { label: 'Toutes', value: 'all' },
          { label: '🔴 Critiques', value: 'critical' },
          { label: '🟠 Attentions', value: 'warning' },
          { label: '🔵 Infos', value: 'info' },
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${filter === f.value ? 'text-white' : 'text-slate-400'}`}
            style={filter === f.value
              ? { background: 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(139,92,246,0.2))', border: '1px solid rgba(14,165,233,0.3)' }
              : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            {f.label}
            <span className="opacity-70">{counts[f.value]}</span>
          </button>
        ))}
      </div>

      {/* Alerts list */}
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
        <AnimatePresence>
          {allAlerts.map(alert => {
            const c = typeConfig[alert.type] || typeConfig.info;
            return (
              <motion.div
                key={alert._id}
                variants={staggerItem}
                exit={{ opacity: 0, x: -20, height: 0 }}
                className={`glass-card rounded-2xl p-5 ${!alert.read ? 'ring-1' : ''}`}
                style={{
                  background: c.bg,
                  borderColor: c.border,
                  ...(alert.read ? {} : { ringColor: c.border })
                }}
              >
                <div className="flex items-start gap-4">
                  <div className="text-2xl mt-0.5 flex-shrink-0">{c.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-sm font-bold ${c.color}`}>{alert.title}</span>
                      {!alert.read && !alert.dynamic && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-400">Nouveau</span>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed">{alert.message}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <RiTimeLine className="text-slate-600 text-xs" />
                      <span className="text-[11px] text-slate-600">{formatDate(alert.createdAt)}</span>
                      {alert.medicine && (
                        <span className="text-[11px] text-slate-600">• {alert.medicine}</span>
                      )}
                    </div>
                  </div>
                  {!alert.dynamic && (
                    <div className="flex gap-2 flex-shrink-0">
                      {!alert.read && (
                        <button onClick={() => markRead(alert._id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-success-400 hover:bg-success-400/10 transition-all">
                          <RiCheckLine />
                        </button>
                      )}
                      <button onClick={() => dismiss(alert._id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-danger-400 hover:bg-danger-400/10 transition-all">
                        <RiCloseLine />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {allAlerts.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">✅</div>
            <h3 className="font-display font-bold text-white text-lg mb-2">Tout est sous contrôle</h3>
            <p className="text-slate-500 text-sm">Aucune alerte active pour le moment</p>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
