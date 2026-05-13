import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import { useMedicines } from '../context/MedicineContext';
import { mockSalesHistory, mockCategoryData, mockStockTrend } from '../data/mockData';
import { staggerContainer, staggerItem } from '../animations/variants';

const TooltipStyle = {
  contentStyle: {
    background: 'rgba(10,15,30,0.95)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    color: '#e2e8f0',
    fontSize: '12px',
  },
};

const radarData = [
  { subject: 'Antibiotiques', value: 85 },
  { subject: 'Cardiologie', value: 72 },
  { subject: 'Analgésiques', value: 90 },
  { subject: 'Diabétologie', value: 60 },
  { subject: 'Gastro', value: 78 },
  { subject: 'Neurologie', value: 55 },
];

export default function Analytics() {
  const { medicines } = useMedicines();

  const totalValue = medicines.reduce((s, m) => s + m.price * m.quantity, 0);
  const avgPrice = medicines.length ? medicines.reduce((s, m) => s + m.price, 0) / medicines.length : 0;
  const criticalCount = medicines.filter(m => m.status === 'critical').length;
  const healthyPct = medicines.length ? Math.round((medicines.filter(m => m.status === 'healthy').length / medicines.length) * 100) : 0;

  return (
    <DashboardLayout title="Analytics" subtitle="Statistiques et indicateurs de performance">

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Valeur totale stock', value: `${totalValue.toFixed(0)} TND`, sub: 'Inventaire complet', color: '#0ea5e9' },
          { label: 'Prix moyen', value: `${avgPrice.toFixed(2)} TND`, sub: 'Par médicament', color: '#8b5cf6' },
          { label: 'Taux stock sain', value: `${healthyPct}%`, sub: 'Des médicaments', color: '#22c55e' },
          { label: 'Ventes mensuelles', value: '310', sub: 'Ce mois (jan)', color: '#f97316' },
        ].map((k, i) => (
          <motion.div key={k.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-2xl p-5">
            <div className="text-2xl font-display font-bold mb-1" style={{ color: k.color }}>{k.value}</div>
            <div className="text-sm font-semibold text-slate-200">{k.label}</div>
            <div className="text-xs text-slate-500 mt-0.5">{k.sub}</div>
          </motion.div>
        ))}
      </div>

      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6">
        {/* Sales & Revenue */}
        <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
          <h3 className="font-display font-bold text-white mb-1">Ventes & Revenus mensuels</h3>
          <p className="text-slate-500 text-xs mb-6">Évolution sur les 7 derniers mois</p>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={mockSalesHistory}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#475569" tick={{ fontSize: 12 }} />
              <YAxis stroke="#475569" tick={{ fontSize: 12 }} />
              <Tooltip {...TooltipStyle} />
              <Legend />
              <Area type="monotone" dataKey="sales" name="Ventes" stroke="#0ea5e9" fill="url(#g1)" strokeWidth={2.5} />
              <Area type="monotone" dataKey="revenue" name="Revenus (TND)" stroke="#8b5cf6" fill="url(#g2)" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Stock Status trend */}
          <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
            <h3 className="font-display font-bold text-white mb-1">Évolution statut stock</h3>
            <p className="text-slate-500 text-xs mb-6">7 derniers jours</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={mockStockTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="#475569" tick={{ fontSize: 11 }} />
                <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
                <Tooltip {...TooltipStyle} />
                <Legend />
                <Bar dataKey="healthy" name="Normal" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="warning" name="Attention" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="critical" name="Critique" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Category Distribution */}
          <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
            <h3 className="font-display font-bold text-white mb-1">Distribution par catégorie</h3>
            <p className="text-slate-500 text-xs mb-4">Répartition du stock</p>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="60%" height={200}>
                <PieChart>
                  <Pie data={mockCategoryData} cx="50%" cy="50%" outerRadius={80} innerRadius={45} paddingAngle={3} dataKey="value">
                    {mockCategoryData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip {...TooltipStyle} formatter={v => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1">
                {mockCategoryData.map(c => (
                  <div key={c.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.fill }} />
                    <span className="text-xs text-slate-400 flex-1 truncate">{c.name}</span>
                    <span className="text-xs font-bold" style={{ color: c.fill }}>{c.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Radar */}
        <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
          <h3 className="font-display font-bold text-white mb-1">Santé stock par catégorie</h3>
          <p className="text-slate-500 text-xs mb-6">Score de performance (0-100)</p>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
              <Radar name="Score" dataKey="value" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.2} strokeWidth={2} />
              <Tooltip {...TooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
