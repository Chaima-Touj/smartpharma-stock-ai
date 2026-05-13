import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiShieldLine, RiUserLine, RiMailLine, RiLockLine, RiHospitalLine } from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { fadeInUp } from '../animations/variants';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', pharmacy: '', role: 'pharmacien' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Compte créé avec succès ! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
      </div>

      <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)', boxShadow: '0 0 40px rgba(14,165,233,0.3)' }}>
            <RiShieldLine className="text-white text-3xl" />
          </div>
          <h1 className="font-display font-bold text-2xl text-white">Créer un compte</h1>
          <p className="text-slate-500 text-sm mt-1">Rejoignez SmartPharma aujourd'hui</p>
        </div>

        <div className="glass-card rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Nom complet</label>
              <div className="relative">
                <RiUserLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input name="name" value={form.name} onChange={handleChange}
                  className="input-field pl-10" placeholder="Dr. Nom Prénom" required />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Email</label>
              <div className="relative">
                <RiMailLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input name="email" type="email" value={form.email} onChange={handleChange}
                  className="input-field pl-10" placeholder="votre@email.com" required />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Pharmacie</label>
              <div className="relative">
                <RiHospitalLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input name="pharmacy" value={form.pharmacy} onChange={handleChange}
                  className="input-field pl-10" placeholder="Nom de la pharmacie" />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Rôle</label>
              <select name="role" value={form.role} onChange={handleChange} className="input-field">
                <option value="pharmacien">Pharmacien</option>
                <option value="admin">Administrateur</option>
                <option value="assistant">Assistant</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Mot de passe</label>
              <div className="relative">
                <RiLockLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input name="password" type="password" value={form.password} onChange={handleChange}
                  className="input-field pl-10" placeholder="••••••••" required />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Création...</>
              ) : 'Créer mon compte'}
            </button>
          </form>

          <div className="text-center mt-6 text-sm text-slate-500">
            Déjà inscrit ?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-semibold">Se connecter</Link>
          </div>
        </div>
        <Link to="/" className="block text-center mt-4 text-xs text-slate-600 hover:text-slate-400">← Retour</Link>
      </motion.div>
    </div>
  );
}
