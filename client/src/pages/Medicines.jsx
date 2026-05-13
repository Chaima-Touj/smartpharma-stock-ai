import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  RiSearchLine, RiFilterLine, RiAddLine, RiEditLine,
  RiDeleteBinLine, RiMedicineBottleLine, RiEyeLine,
} from 'react-icons/ri';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/ui/StatusBadge';
import Modal from '../components/ui/Modal';
import { useMedicines } from '../context/MedicineContext';
import { formatDate, daysUntilExpiry, formatCurrency, categories } from '../utils/helpers';
import { staggerContainer, staggerItem } from '../animations/variants';
import toast from 'react-hot-toast';

export default function Medicines() {
  const { medicines, deleteMedicine, updateMedicine } = useMedicines();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [viewMed, setViewMed] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() => {
    return medicines
      .filter(m => {
        const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
          m.category.toLowerCase().includes(search.toLowerCase()) ||
          m.supplier.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || m.status === filterStatus;
        const matchCat = filterCategory === 'all' || m.category === filterCategory;
        return matchSearch && matchStatus && matchCat;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'quantity') return a.quantity - b.quantity;
        if (sortBy === 'expiry') return new Date(a.expirationDate) - new Date(b.expirationDate);
        if (sortBy === 'price') return b.price - a.price;
        return 0;
      });
  }, [medicines, search, filterStatus, filterCategory, sortBy]);

  const handleDelete = async () => {
    await deleteMedicine(deleteId);
    toast.success('Médicament supprimé');
    setDeleteId(null);
  };

  return (
    <DashboardLayout title="Médicaments" subtitle={`${filtered.length} sur ${medicines.length} médicaments`}>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-10"
            placeholder="Rechercher par nom, catégorie, fournisseur..."
          />
        </div>

        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-field w-auto">
          <option value="all">Tous statuts</option>
          <option value="healthy">Normal</option>
          <option value="warning">Attention</option>
          <option value="critical">Critique</option>
        </select>

        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="input-field w-auto">
          <option value="all">Toutes catégories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field w-auto">
          <option value="name">Trier par nom</option>
          <option value="quantity">Par quantité</option>
          <option value="expiry">Par expiration</option>
          <option value="price">Par prix</option>
        </select>

        <Link to="/add-medicine" className="btn-primary flex items-center gap-2 whitespace-nowrap">
          <RiAddLine /> Ajouter
        </Link>
      </div>

      {/* Status quick filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { label: 'Tous', value: 'all', count: medicines.length },
          { label: 'Normal', value: 'healthy', count: medicines.filter(m => m.status === 'healthy').length, cls: 'badge-success' },
          { label: 'Attention', value: 'warning', count: medicines.filter(m => m.status === 'warning').length, cls: 'badge-warning' },
          { label: 'Critique', value: 'critical', count: medicines.filter(m => m.status === 'critical').length, cls: 'badge-danger' },
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setFilterStatus(f.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filterStatus === f.value ? (f.cls || 'badge-info') : 'text-slate-400 hover:text-slate-200'}`}
            style={filterStatus === f.value ? {} : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            {f.label} <span className="opacity-70">{f.count}</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="glass-card rounded-2xl overflow-hidden"
      >
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Médicament</th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Catégorie</th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Expiration</th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Prix</th>
              <th className="text-left px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
              <th className="text-right px-5 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filtered.map((med, i) => {
                const expDays = daysUntilExpiry(med.expirationDate);
                return (
                  <motion.tr
                    key={med._id}
                    variants={staggerItem}
                    exit={{ opacity: 0, x: -20 }}
                    className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors group"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: 'rgba(14,165,233,0.1)' }}>
                          <RiMedicineBottleLine className="text-primary-400" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-200">{med.name}</div>
                          <div className="text-[10px] text-slate-600 font-mono">{med.barcode}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="badge-info text-[10px]">{med.category}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${med.quantity <= med.minQuantity ? 'text-danger-400' : 'text-slate-200'}`}>
                          {med.quantity}
                        </span>
                        <div className="hidden sm:block w-16">
                          <div className="h-1 rounded-full bg-white/10">
                            <div className="h-full rounded-full transition-all"
                              style={{
                                width: `${Math.min(100, (med.quantity / (med.minQuantity * 2)) * 100)}%`,
                                background: med.status === 'critical' ? '#ef4444' : med.status === 'warning' ? '#f97316' : '#22c55e'
                              }} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <div className={`text-xs ${expDays <= 30 ? 'text-danger-400 font-semibold' : expDays <= 90 ? 'text-warning-400' : 'text-slate-400'}`}>
                        {formatDate(med.expirationDate)}
                        {expDays <= 90 && <div className="text-[10px] opacity-70">dans {expDays}j</div>}
                      </div>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="text-sm font-semibold text-slate-300">{med.price.toFixed(2)} TND</span>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={med.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setViewMed(med)}
                          className="p-2 rounded-lg text-slate-400 hover:text-primary-400 hover:bg-primary-400/10 transition-all">
                          <RiEyeLine />
                        </button>
                        <Link to={`/medicines/edit/${med._id}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-accent-400 hover:bg-accent-400/10 transition-all">
                          <RiEditLine />
                        </Link>
                        <button onClick={() => setDeleteId(med._id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-danger-400 hover:bg-danger-400/10 transition-all">
                          <RiDeleteBinLine />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-600">
            <RiMedicineBottleLine className="text-4xl mx-auto mb-3 opacity-40" />
            <p className="font-medium">Aucun médicament trouvé</p>
            <p className="text-xs mt-1">Modifiez vos filtres ou ajoutez un médicament</p>
          </div>
        )}
      </motion.div>

      {/* View Modal */}
      <Modal open={!!viewMed} onClose={() => setViewMed(null)} title="Détails médicament" size="md">
        {viewMed && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Nom', viewMed.name],
                ['Catégorie', viewMed.category],
                ['Quantité', `${viewMed.quantity} unités`],
                ['Minimum', `${viewMed.minQuantity} unités`],
                ['Prix', `${viewMed.price.toFixed(2)} TND`],
                ['Fournisseur', viewMed.supplier],
                ['Expiration', formatDate(viewMed.expirationDate)],
                ['Code barre', viewMed.barcode],
              ].map(([k, v]) => (
                <div key={k} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">{k}</div>
                  <div className="text-sm font-semibold text-slate-200">{v}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2">
              <StatusBadge status={viewMed.status} />
              <Link to={`/medicines/edit/${viewMed._id}`} className="btn-primary text-sm py-2 px-4"
                onClick={() => setViewMed(null)}>
                Modifier
              </Link>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Confirmer la suppression" size="sm">
        <p className="text-slate-400 mb-5 text-sm">Cette action est irréversible. Voulez-vous vraiment supprimer ce médicament ?</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Annuler</button>
          <button onClick={handleDelete} className="btn-danger flex-1">Supprimer</button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
