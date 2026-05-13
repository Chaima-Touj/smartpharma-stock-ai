import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { RiCalendarLine, RiAlertLine, RiCheckLine } from 'react-icons/ri';
import DashboardLayout from '../layouts/DashboardLayout';
import { useMedicines } from '../context/MedicineContext';
import { daysUntilExpiry, formatDate } from '../utils/helpers';
import { staggerContainer, staggerItem } from '../animations/variants';

export default function Expiration() {
  const { medicines } = useMedicines();

  const groups = useMemo(() => {
    const sorted = [...medicines].sort((a, b) =>
      new Date(a.expirationDate) - new Date(b.expirationDate)
    );
    return {
      expired: sorted.filter(m => daysUntilExpiry(m.expirationDate) < 0),
      critical: sorted.filter(m => { const d = daysUntilExpiry(m.expirationDate); return d >= 0 && d <= 30; }),
      warning: sorted.filter(m => { const d = daysUntilExpiry(m.expirationDate); return d > 30 && d <= 90; }),
      ok: sorted.filter(m => daysUntilExpiry(m.expirationDate) > 90),
    };
  }, [medicines]);

  const Section = ({ title, items, color, icon, emptyMsg }) => (
    <motion.div variants={staggerItem} className="glass-card rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-white/5"
        style={{ background: `${color}08` }}>
        <span className="text-xl">{icon}</span>
        <h3 className="font-display font-bold text-white">{title}</h3>
        <span className="ml-auto text-xs px-2 py-1 rounded-full font-semibold"
          style={{ background: `${color}20`, color }}>
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="py-8 text-center text-slate-600 text-sm">{emptyMsg}</div>
      ) : (
        <div className="divide-y divide-white/[0.04]">
          {items.map(med => {
            const days = daysUntilExpiry(med.expirationDate);
            return (
              <div key={med._id} className="flex items-center gap-4 px-6 py-4 hover:bg-white/[0.02] transition-all">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}15` }}>
                  <RiCalendarLine style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-200">{med.name}</div>
                  <div className="text-xs text-slate-500">{med.category} · {med.supplier}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold" style={{ color }}>
                    {days < 0 ? `Expiré il y a ${Math.abs(days)}j` : days === 0 ? 'Expire aujourd\'hui!' : `${days} jours`}
                  </div>
                  <div className="text-[11px] text-slate-600">{formatDate(med.expirationDate)}</div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-xs text-slate-400">{med.quantity} unités</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );

  return (
    <DashboardLayout title="Suivi Expiration" subtitle="Détection automatique des médicaments proches de l'expiration">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Expirés', count: groups.expired.length, color: '#dc2626', icon: '💀' },
          { label: 'Critiques (< 30j)', count: groups.critical.length, color: '#ef4444', icon: '🔴' },
          { label: 'Attention (< 90j)', count: groups.warning.length, color: '#f97316', icon: '🟠' },
          { label: 'OK', count: groups.ok.length, color: '#22c55e', icon: '✅' },
        ].map(s => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-5 text-center">
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="font-display font-bold text-2xl mb-1" style={{ color: s.color }}>{s.count}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </motion.div>
        ))}
      </div>

      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
        <Section title="Expirés" items={groups.expired} color="#dc2626" icon="💀" emptyMsg="Aucun médicament expiré ✅" />
        <Section title="Expiration critique (< 30 jours)" items={groups.critical} color="#ef4444" icon="🔴" emptyMsg="Aucun médicament dans cette zone" />
        <Section title="Expiration proche (30-90 jours)" items={groups.warning} color="#f97316" icon="🟠" emptyMsg="Aucun médicament dans cette zone" />
        <Section title="Stock sain (> 90 jours)" items={groups.ok} color="#22c55e" icon="✅" emptyMsg="Aucun médicament disponible" />
      </motion.div>
    </DashboardLayout>
  );
}
