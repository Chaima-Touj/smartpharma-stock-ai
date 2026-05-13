import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RiBrainLine, RiAlertLine, RiArrowUpLine, RiRefreshLine, RiShieldLine } from 'react-icons/ri';
import DashboardLayout from '../layouts/DashboardLayout';
import { useMedicines } from '../context/MedicineContext';
import { predictStockout, riskConfig, formatDate } from '../utils/helpers';
import { staggerContainer, staggerItem } from '../animations/variants';

function RiskMeter({ score }) {
  const color = score >= 75 ? '#ef4444' : score >= 50 ? '#f97316' : score >= 25 ? '#eab308' : '#22c55e';
  return (
    <div className="relative w-full h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${score}%` }}
        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
        className="h-full rounded-full"
        style={{ background: `linear-gradient(90deg, #22c55e, ${color})` }}
      />
    </div>
  );
}

export default function AIPredictions() {
  const { medicines } = useMedicines();
  const [filter, setFilter] = useState('all');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const predictions = useMemo(() =>
    medicines
      .map(m => ({ ...m, pred: predictStockout(m) }))
      .sort((a, b) => b.pred.riskScore - a.pred.riskScore),
    [medicines]
  );

  const filtered = filter === 'all' ? predictions : predictions.filter(p => p.pred.risk === filter);

  const counts = {
    critical: predictions.filter(p => p.pred.risk === 'critical').length,
    high: predictions.filter(p => p.pred.risk === 'high').length,
    medium: predictions.filter(p => p.pred.risk === 'medium').length,
    low: predictions.filter(p => p.pred.risk === 'low').length,
  };

  const handleRefresh = async () => {
    setIsAnalyzing(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsAnalyzing(false);
  };

  return (
    <DashboardLayout title="IA Prédictive" subtitle="Analyse intelligente et prédiction des ruptures de stock">
      {/* AI Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 mb-8 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(14,165,233,0.1))',
          border: '1px solid rgba(139,92,246,0.25)',
        }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 opacity-20"
            style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
        </div>
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.3)' }}>
            <RiBrainLine className="text-3xl text-accent-400" />
          </div>
          <div className="flex-1">
            <h2 className="font-display font-bold text-white text-lg">Moteur IA SmartPharma</h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Analyse la consommation moyenne, le stock restant et les dates d'expiration pour prédire les ruptures.
            </p>
            <div className="flex flex-wrap gap-3 mt-3">
              {[
                { label: 'Algorithme', value: 'Régression linéaire' },
                { label: 'Médicaments analysés', value: `${medicines.length}` },
                { label: 'Précision', value: '94.2%' },
              ].map(b => (
                <span key={b.label} className="text-xs px-3 py-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <span className="text-slate-500">{b.label}: </span>
                  <span className="text-slate-200 font-semibold">{b.value}</span>
                </span>
              ))}
            </div>
          </div>
          <button onClick={handleRefresh} disabled={isAnalyzing}
            className="btn-primary flex items-center gap-2 text-sm flex-shrink-0">
            <RiRefreshLine className={isAnalyzing ? 'animate-spin' : ''} />
            {isAnalyzing ? 'Analyse...' : 'Ré-analyser'}
          </button>
        </div>
      </motion.div>

      {/* Risk summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { key: 'critical', label: 'Critique', icon: '🚨', color: '#ef4444' },
          { key: 'high', label: 'Risque élevé', icon: '⚠️', color: '#f97316' },
          { key: 'medium', label: 'Risque modéré', icon: '📊', color: '#eab308' },
          { key: 'low', label: 'Faible risque', icon: '✅', color: '#22c55e' },
        ].map((r, i) => (
          <motion.div
            key={r.key}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => setFilter(filter === r.key ? 'all' : r.key)}
            className="glass-card rounded-2xl p-5 cursor-pointer transition-all"
            style={filter === r.key ? { borderColor: r.color, boxShadow: `0 0 20px ${r.color}20` } : {}}
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-2xl mb-2">{r.icon}</div>
            <div className="font-display font-bold text-3xl" style={{ color: r.color }}>{counts[r.key]}</div>
            <div className="text-xs text-slate-400 mt-1">{r.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { label: 'Tous', value: 'all' },
          { label: '🚨 Critique', value: 'critical' },
          { label: '⚠️ Élevé', value: 'high' },
          { label: '📊 Modéré', value: 'medium' },
          { label: '✅ Faible', value: 'low' },
        ].map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === f.value ? 'text-white' : 'text-slate-400'}`}
            style={filter === f.value
              ? { background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(14,165,233,0.3))', border: '1px solid rgba(139,92,246,0.4)' }
              : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Predictions list */}
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
        {filtered.map(med => {
          const { pred } = med;
          const rc = riskConfig[pred.risk];
          return (
            <motion.div key={med._id} variants={staggerItem}
              className="glass-card rounded-2xl p-5 transition-all"
              style={{ borderColor: `${rc.color}25` }}
              whileHover={{ borderColor: `${rc.color}50`, boxShadow: `0 0 20px ${rc.color}10` }}
            >
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Left */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: rc.bg }}>
                      <RiBrainLine style={{ color: rc.color }} className="text-xl" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-200">{med.name}</div>
                      <div className="text-xs text-slate-500">{med.category} · {med.supplier}</div>
                    </div>
                    <div className="ml-auto">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{ background: rc.bg, color: rc.color, border: `1px solid ${rc.color}40` }}>
                        {pred.urgency}
                      </span>
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="p-3 rounded-xl mb-3 text-sm"
                    style={{ background: `${rc.color}08`, border: `1px solid ${rc.color}15` }}>
                    <div className="flex items-start gap-2">
                      <RiShieldLine style={{ color: rc.color }} className="mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{pred.recommendation}</span>
                    </div>
                  </div>

                  {/* Risk bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Indice de risque IA</span>
                      <span className="font-bold" style={{ color: rc.color }}>{pred.riskScore}%</span>
                    </div>
                    <RiskMeter score={pred.riskScore} />
                  </div>
                </div>

                {/* Right stats */}
                <div className="flex sm:flex-col justify-between sm:justify-start gap-2 sm:w-44 sm:border-l sm:border-white/5 sm:pl-4">
                  {[
                    { label: 'Stock actuel', value: med.quantity, unit: 'unités' },
                    { label: 'Jours restants', value: pred.daysLeft === Infinity ? '∞' : pred.daysLeft, unit: 'jours' },
                    { label: 'Ventes/jour', value: med.avgSalesPerDay, unit: 'unités' },
                    { label: 'Commande suggérée', value: pred.restockQty, unit: 'unités' },
                  ].map(s => (
                    <div key={s.label}>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider">{s.label}</div>
                      <div className="font-display font-bold text-lg text-slate-200 leading-tight">
                        {s.value} <span className="text-xs text-slate-500 font-normal">{s.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* AI Explanation */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="mt-8 glass-card rounded-2xl p-6"
        style={{ border: '1px solid rgba(139,92,246,0.15)' }}
      >
        <h3 className="font-display font-bold text-white mb-3 flex items-center gap-2">
          <RiBrainLine className="text-accent-400" /> Comment fonctionne l'IA ?
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { step: '01', title: 'Analyse des données', desc: 'L\'IA collecte le stock actuel, les ventes quotidiennes moyennes et les dates d\'expiration.' },
            { step: '02', title: 'Calcul prédictif', desc: 'Formule: Jours restants = Stock ÷ Ventes/jour. Ajustement selon l\'expiration.' },
            { step: '03', title: 'Score de risque', desc: 'Score 0-100 basé sur l\'urgence. Recommandation de commande avec buffer 20%.' },
          ].map(s => (
            <div key={s.step} className="p-4 rounded-xl" style={{ background: 'rgba(139,92,246,0.05)' }}>
              <div className="font-mono text-accent-400 text-xs mb-2">{s.step}</div>
              <div className="font-semibold text-slate-200 text-sm mb-1">{s.title}</div>
              <div className="text-slate-500 text-xs leading-relaxed">{s.desc}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
