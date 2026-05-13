const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['Antibiotiques', 'Analgésiques', 'Anti-inflammatoires', 'Cardiologie', 'Gastro-entérologie',
           'Diabétologie', 'Neurologie', 'Endocrinologie', 'Antihistaminiques', 'Ophtalmologie', 'Dermatologie', 'Autres'],
  },
  quantity: { type: Number, required: true, min: 0 },
  minQuantity: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  supplier: { type: String, required: true, trim: true },
  expirationDate: { type: Date, required: true },
  barcode: { type: String, required: true, unique: true, trim: true },
  description: { type: String },
  avgSalesPerDay: { type: Number, default: 5, min: 0 },
  image: { type: String },
  status: {
    type: String,
    enum: ['healthy', 'warning', 'critical'],
    default: 'healthy',
  },
  pharmacy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Auto-compute status before save
medicineSchema.pre('save', function (next) {
  const daysToExpiry = Math.ceil((this.expirationDate - Date.now()) / (1000 * 60 * 60 * 24));
  if (this.quantity <= this.minQuantity * 0.5 || daysToExpiry <= 30) {
    this.status = 'critical';
  } else if (this.quantity <= this.minQuantity || daysToExpiry <= 90) {
    this.status = 'warning';
  } else {
    this.status = 'healthy';
  }
  next();
});

module.exports = mongoose.model('Medicine', medicineSchema);
