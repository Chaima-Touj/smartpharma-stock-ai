import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { RiShieldLine, RiBrainLine, RiBarChartBoxLine, RiAlertLine, RiArrowRightLine, RiCheckLine } from 'react-icons/ri';
import { fadeInUp, staggerContainer, staggerItem, fadeIn } from '../animations/variants';

const features = [
  { icon: RiBrainLine, title: 'IA Prédictive', desc: 'Algorithmes intelligents qui prédisent les ruptures de stock avant qu\'elles surviennent.', color: '#8b5cf6' },
  { icon: RiBarChartBoxLine, title: 'Dashboard Analytique', desc: 'Visualisations temps réel de votre inventaire avec KPIs essentiels.', color: '#0ea5e9' },
  { icon: RiAlertLine, title: 'Alertes Automatiques', desc: 'Notifications intelligentes pour stocks critiques et expirations proches.', color: '#f97316' },
  { icon: RiShieldLine, title: 'Sécurité Avancée', desc: 'Authentification JWT, rôles granulaires et données chiffrées.', color: '#22c55e' },
];

const stats = [
  { value: '98%', label: 'Précision IA' },
  { value: '3x', label: 'Moins de pertes' },
  { value: '24/7', label: 'Monitoring' },
  { value: '< 1s', label: 'Temps réponse' },
];

export default function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/5"
        style={{ background: 'rgba(3,7,18,0.8)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 50 }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' }}>
            <RiShieldLine className="text-white text-lg" />
          </div>
          <span className="font-display font-bold text-white">SmartPharma</span>
          <span className="badge-info text-[10px]">AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary text-sm py-2 px-4">Connexion</Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-4">Commencer</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center text-center px-6 pt-24 pb-20 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-30 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(14,165,233,0.3) 0%, transparent 70%)' }} />
        <div className="absolute top-40 left-1/4 w-64 h-64 opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.4) 0%, transparent 70%)' }} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)', color: '#38bdf8' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-pulse" />
            Hackathon Demo — Nerolina 2024
          </span>
          <h1 className="font-display font-extrabold text-5xl md:text-7xl text-white leading-tight mb-6">
            Gestion Pharma<br />
            <span className="gradient-text">Propulsée par l'IA</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
            Éliminez les ruptures de stock, détectez les expirations et obtenez des prédictions intelligentes pour votre pharmacie — en temps réel.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary flex items-center gap-2 text-base">
              Démarrer gratuitement <RiArrowRightLine />
            </Link>
            <Link to="/login" className="btn-secondary flex items-center gap-2 text-base">
              Voir la démo
            </Link>
          </div>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-8 mt-16 pt-8 border-t border-white/5 w-full max-w-2xl"
        >
          {stats.map(s => (
            <div key={s.label} className="text-center">
              <div className="font-display font-bold text-2xl gradient-text">{s.value}</div>
              <div className="text-slate-500 text-xs mt-0.5">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={staggerItem}
              whileHover={{ y: -6 }}
              className="glass-card rounded-2xl p-6"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${f.color}20` }}>
                <f.icon className="text-2xl" style={{ color: f.color }} />
              </div>
              <h3 className="font-display font-bold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto glass-card rounded-3xl p-12"
          style={{ background: 'linear-gradient(135deg, rgba(14,165,233,0.08), rgba(139,92,246,0.08))' }}
        >
          <h2 className="font-display font-bold text-3xl text-white mb-4">
            Prêt à transformer votre pharmacie ?
          </h2>
          <p className="text-slate-400 mb-8">
            Rejoignez les pharmacies qui utilisent SmartPharma pour optimiser leur gestion de stock.
          </p>
          <Link to="/register" className="btn-primary inline-flex items-center gap-2">
            Créer mon compte <RiArrowRightLine />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 border-t border-white/5 text-slate-600 text-sm">
        © 2024 SmartPharma Stock AI — Projet Hackathon Nerolina
      </footer>
    </div>
  );
}
