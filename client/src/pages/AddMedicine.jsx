import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiSaveLine, RiArrowLeftLine, RiMedicineBottleLine } from 'react-icons/ri';
import DashboardLayout from '../layouts/DashboardLayout';
import { useMedicines } from '../context/MedicineContext';
import { categories, suppliers } from '../utils/helpers';
import { staggerContainer, staggerItem } from '../animations/variants';
import toast from 'react-hot-toast';

const defaultForm = {
  name: '', category: 'Antibiotiques', quantity: '', minQuantity: '',
  price: '', supplier: 'PharmaCorp', expirationDate: '', barcode: '', description: '', avgSalesPerDay: '',
};

export default function AddMedicine() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { addMedicine, updateMedicine, getMedicineById, loading } = useMedicines();
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      const med = getMedicineById(id);
      if (med) {
        setForm({
          ...med,
          expirationDate: med.expirationDate?.split('T')[0] || med.expirationDate,
        });
      } else {
        navigate('/medicines');
      }
    }
  }, [id, isEdit]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Nom requis';
    if (!form.quantity || form.quantity <= 0) e.quantity = 'Quantité invalide';
    if (!form.minQuantity || form.minQuantity <= 0) e.minQuantity = 'Seuil requis';
    if (!form.price || form.price <= 0) e.price = 'Prix invalide';
    if (!form.expirationDate) e.expirationDate = 'Date requise';
    if (!form.barcode.trim()) e.barcode = 'Code barre requis';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const data = {
      ...form,
      quantity: parseInt(form.quantity),
      minQuantity: parseInt(form.minQuantity),
      price: parseFloat(form.price),
      avgSalesPerDay: parseFloat(form.avgSalesPerDay) || 5,
    };

    try {
      if (isEdit) {
        await updateMedicine(id, data);
        toast.success('Médicament modifié ✅');
      } else {
        await addMedicine(data);
        toast.success('Médicament ajouté ✅');
      }
      navigate('/medicines');
    } catch (err) {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const Field = ({ name, label, type = 'text', placeholder, options, required }) => (
    <div>
      <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">
        {label} {required && <span className="text-danger-400">*</span>}
      </label>
      {options ? (
        <select name={name} value={form[name]} onChange={handleChange} className="input-field">
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input
          name={name} type={type} value={form[name]} onChange={handleChange}
          className={`input-field ${errors[name] ? 'border-danger-500/50' : ''}`}
          placeholder={placeholder}
        />
      )}
      {errors[name] && <p className="text-danger-400 text-xs mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <DashboardLayout
      title={isEdit ? 'Modifier médicament' : 'Ajouter médicament'}
      subtitle={isEdit ? 'Modifier les informations' : 'Ajouter un nouveau médicament au stock'}
    >
      <div className="max-w-3xl">
        <motion.form
          onSubmit={handleSubmit}
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Basic info */}
          <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <RiMedicineBottleLine className="text-primary-400 text-xl" />
              <h3 className="font-display font-bold text-white">Informations générales</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Field name="name" label="Nom du médicament" placeholder="Ex: Amoxicilline 500mg" required />
              </div>
              <Field name="category" label="Catégorie" options={categories} required />
              <Field name="supplier" label="Fournisseur" options={suppliers} required />
              <Field name="barcode" label="Code barre" placeholder="MED-001-XXX" required />
              <Field name="expirationDate" label="Date d'expiration" type="date" required />
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={2}
                  className="input-field resize-none" placeholder="Description optionnelle..." />
              </div>
            </div>
          </motion.div>

          {/* Stock info */}
          <motion.div variants={staggerItem} className="glass-card rounded-2xl p-6">
            <h3 className="font-display font-bold text-white mb-5">Stock & Prix</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Field name="quantity" label="Quantité actuelle" type="number" placeholder="0" required />
              <Field name="minQuantity" label="Seuil minimum" type="number" placeholder="0" required />
              <Field name="price" label="Prix (TND)" type="number" placeholder="0.00" required />
              <Field name="avgSalesPerDay" label="Ventes/jour (moy.)" type="number" placeholder="5" />
            </div>

            {/* Preview */}
            {form.quantity && form.minQuantity && (
              <div className="mt-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-slate-500">Niveau de stock</span>
                  <span className="text-xs font-semibold text-slate-300">
                    {form.quantity} / {form.minQuantity} min
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <div className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (form.quantity / (form.minQuantity * 2)) * 100)}%`,
                      background: form.quantity <= form.minQuantity * 0.5 ? '#ef4444' :
                        form.quantity <= form.minQuantity ? '#f97316' : '#22c55e'
                    }} />
                </div>
              </div>
            )}
          </motion.div>

          {/* Actions */}
          <motion.div variants={staggerItem} className="flex gap-4">
            <button type="button" onClick={() => navigate('/medicines')} className="btn-secondary flex items-center gap-2">
              <RiArrowLeftLine /> Annuler
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Enregistrement...</>
              ) : (
                <><RiSaveLine /> {isEdit ? 'Modifier' : 'Ajouter médicament'}</>
              )}
            </button>
          </motion.div>
        </motion.form>
      </div>
    </DashboardLayout>
  );
}
