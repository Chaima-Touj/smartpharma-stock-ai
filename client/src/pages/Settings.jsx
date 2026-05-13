import { useState } from 'react';
import { motion } from 'framer-motion';
import { RiUserLine, RiShieldLine, RiBellLine, RiPaletteLine, RiSaveLine } from 'react-icons/ri';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { staggerContainer, staggerItem } from '../animations/variants';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    pharmacy: user?.pharmacy || '',
    role: user?.role || 'pharmacien',
  });
  const [notifications, setNotifications] = useState({
    criticalStock: true,
    expiration: true,
    aiAlerts: true,
    dailyReport: false,
    emailNotifs: true,
  });

  const handleSave = () => {
    toast.success('Paramètres sauvegardés ✅');
  };

  const Toggle = ({ value, onChange, label, desc }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <div className="text-sm font-semibold text-slate-200">{label}</div>
        {desc && <div className="text-xs text-slate-500 mt-0.5">{desc}</div>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-all duration-300 ${value ? '' : 'bg-white/10'}`}
        style={value ? { background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' } : {}}
      >
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${value ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  );

  return (
    <DashboardLayout title="Paramètres" subtitle="Configurer votre compte et préférences">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6 max-w-2xl">

        {/* Profile */}
        <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <RiUserLine className="text-primary-400 text-xl" />
            <h3 className="font-display font-bold text-white">Profil</h3>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)' }}>
              {profile.name?.charAt(0) || 'A'}
            </div>
            <div>
              <div className="font-bold text-white">{profile.name}</div>
              <div className="text-sm text-slate-500">{profile.role}</div>
              <button className="text-xs text-primary-400 hover:text-primary-300 mt-1">Changer la photo</button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'name', label: 'Nom complet', placeholder: 'Dr. Nom Prénom' },
              { key: 'email', label: 'Email', placeholder: 'email@exemple.com', type: 'email' },
              { key: 'pharmacy', label: 'Pharmacie', placeholder: 'Nom pharmacie' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">{f.label}</label>
                <input type={f.type || 'text'} value={profile[f.key]}
                  onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                  className="input-field" placeholder={f.placeholder} />
              </div>
            ))}
            <div>
              <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Rôle</label>
              <select value={profile.role} onChange={e => setProfile(p => ({ ...p, role: e.target.value }))} className="input-field">
                <option value="admin">Administrateur</option>
                <option value="pharmacien">Pharmacien</option>
                <option value="assistant">Assistant</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <RiBellLine className="text-warning-400 text-xl" />
            <h3 className="font-display font-bold text-white">Notifications</h3>
          </div>
          <div className="divide-y divide-white/5">
            <Toggle value={notifications.criticalStock} onChange={v => setNotifications(p => ({ ...p, criticalStock: v }))}
              label="Alertes stock critique" desc="Notifier quand le stock passe sous le seuil minimum" />
            <Toggle value={notifications.expiration} onChange={v => setNotifications(p => ({ ...p, expiration: v }))}
              label="Alertes expiration" desc="Notifier 90, 30 et 7 jours avant expiration" />
            <Toggle value={notifications.aiAlerts} onChange={v => setNotifications(p => ({ ...p, aiAlerts: v }))}
              label="Alertes IA prédictive" desc="Notifications basées sur l'analyse IA" />
            <Toggle value={notifications.dailyReport} onChange={v => setNotifications(p => ({ ...p, dailyReport: v }))}
              label="Rapport quotidien" desc="Recevoir un résumé chaque matin" />
            <Toggle value={notifications.emailNotifs} onChange={v => setNotifications(p => ({ ...p, emailNotifs: v }))}
              label="Notifications email" desc="Recevoir les alertes par email" />
          </div>
        </motion.div>

        {/* Security */}
        <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <RiShieldLine className="text-success-400 text-xl" />
            <h3 className="font-display font-bold text-white">Sécurité</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Mot de passe actuel</label>
              <input type="password" className="input-field" placeholder="••••••••" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Nouveau mot de passe</label>
                <input type="password" className="input-field" placeholder="••••••••" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Confirmer</label>
                <input type="password" className="input-field" placeholder="••••••••" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Save */}
        <motion.div variants={staggerItem}>
          <button onClick={handleSave} className="btn-primary flex items-center gap-2">
            <RiSaveLine /> Sauvegarder les paramètres
          </button>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
