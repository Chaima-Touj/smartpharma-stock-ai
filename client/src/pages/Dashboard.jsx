import { motion } from 'framer-motion';
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  RiMedicineBottleLine, RiAlertLine, RiCalendarLine,
  RiMoneyDollarCircleLine, RiArrowRightLine, RiBrainLine,
} from 'react-icons/ri';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import { useMedicines } from '../context/MedicineContext';
import { useAuth } from '../context/AuthContext';
import { mockSalesHistory, mockCategoryData, mockStockTrend, mockAlerts } from '../data/mockData';
import { formatDate, daysUntilExpiry, predictStockout, formatCurrency } from '../utils/helpers';
import { staggerContainer, staggerItem } from '../animations/variants';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-4 py-3 text-sm">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { medicines } = useMedicines();
  const { user } = useAuth();

  const criticalCount = medicines.filter(m => m.status === 'critical').length;
  const warningCount = medicines.filter(m => m.status === 'warning').length;
  const expiringSoon = medicines.filter(m => daysUntilExpiry(m.expirationDate) <= 90).length;
  const totalValue = medicines.reduce((sum, m) => sum + m.price * m.quantity, 0);

  const aiAlerts = medicines
    .map(m => ({ ...m, pred: predictStockout(m) }))
    .filter(m => m.pred.risk === 'critical' || m.pred.risk === 'high')
    .slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bonsoir' : 'Bonsoir';

  return (
    <DashboardLayout
      title={`${greeting}, ${user?.name?.split(' ')[0]} 👋`}
      subtitle="Voici l'état de votre stock aujourd'hui"
    >
      {/* Stats */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
      >
        <StatCard icon={RiMedicineBottleLine} label="Total Médicaments" value={medicines.length} color="blue" trend={8} />
        <StatCard icon={RiAlertLine} label="Stock Critique" value={criticalCount} color="red" suffix="" />
        <StatCard icon={RiCalendarLine} label="Expirent bientôt" value={expiringSoon} color="orange" />
        <StatCard icon={RiMoneyDollarCircleLine} label="Valeur stock" value={Math.round(totalValue)} color="green" prefix="" suffix=" TND" />
      </motion.div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Sales chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-bold text-white">Évolution des ventes</h3>
              <p className="text-slate-500 text-xs mt-0.5">7 derniers mois</p>
            </div>
            <span className="badge-success">+22% ce mois</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={mockSalesHistory}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#475569" tick={{ fontSize: 11 }} />
              <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="sales" name="Ventes" stroke="#0ea5e9" fill="url(#salesGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="revenue" name="Revenus" stroke="#8b5cf6" fill="url(#revGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="mb-4">
            <h3 className="font-display font-bold text-white">Par catégorie</h3>
            <p className="text-slate-500 text-xs mt-0.5">Répartition stock</p>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={mockCategoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                {mockCategoryData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {mockCategoryData.slice(0, 4).map(c => (
              <div key={c.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: c.fill }} />
                  <span className="text-xs text-slate-400">{c.name}</span>
                </div>
                <span className="text-xs font-semibold text-slate-300">{c.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical medicines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-white">Médicaments critiques</h3>
            <Link to="/medicines" className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1">
              Voir tout <RiArrowRightLine />
            </Link>
          </div>
          <div className="space-y-3">
            {medicines.filter(m => m.status === 'critical').slice(0, 4).map(med => (
              <div key={med._id} className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.1)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(239,68,68,0.12)' }}>
                  <RiMedicineBottleLine className="text-danger-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-200 truncate">{med.name}</div>
                  <div className="text-xs text-slate-500">{med.category}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-danger-400">{med.quantity}</div>
                  <div className="text-[10px] text-slate-600">/ {med.minQuantity} min</div>
                </div>
              </div>
            ))}
            {medicines.filter(m => m.status === 'critical').length === 0 && (
              <div className="text-center py-6 text-slate-600 text-sm">✅ Aucun médicament critique</div>
            )}
          </div>
        </motion.div>

        {/* AI Predictions preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass-card rounded-2xl p-6"
          style={{ border: '1px solid rgba(139,92,246,0.2)' }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <RiBrainLine className="text-accent-400 text-xl" />
              <h3 className="font-display font-bold text-white">Alertes IA</h3>
            </div>
            <Link to="/ai-predictions" className="text-xs text-accent-400 hover:text-accent-300 flex items-center gap-1">
              Analyse complète <RiArrowRightLine />
            </Link>
          </div>
          <div className="space-y-3">
            {aiAlerts.map(med => (
              <div key={med._id} className="p-3 rounded-xl"
                style={{ background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.12)' }}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-slate-200">{med.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${med.pred.risk === 'critical' ? 'badge-danger' : 'badge-warning'}`}>
                    {med.pred.urgency}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{med.pred.recommendation}</p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex-1 h-1.5 rounded-full bg-white/10">
                    <div className="h-full rounded-full transition-all"
                      style={{
                        width: `${med.pred.riskScore}%`,
                        background: med.pred.risk === 'critical' ? '#ef4444' : '#f97316'
                      }} />
                  </div>
                  <span className="text-[10px] text-slate-500">{med.pred.riskScore}% risque</span>
                </div>
              </div>
            ))}
            {aiAlerts.length === 0 && (
              <div className="text-center py-8">
                <div className="text-3xl mb-2">🤖</div>
                <p className="text-slate-500 text-sm">Aucune alerte IA critique</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
