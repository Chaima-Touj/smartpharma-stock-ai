const Medicine = require('../models/Medicine');

// GET /api/medicines
exports.getMedicines = async (req, res) => {
  try {
    const { status, category, search, sort = '-createdAt', page = 1, limit = 50 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    const total = await Medicine.countDocuments(query);
    const medicines = await Medicine.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, count: medicines.length, total, medicines });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/medicines/:id
exports.getMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ success: false, message: 'Médicament introuvable' });
    res.json({ success: true, medicine });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/medicines
exports.createMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, medicine });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Code barre déjà utilisé' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/medicines/:id
exports.updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!medicine) return res.status(404).json({ success: false, message: 'Médicament introuvable' });
    res.json({ success: true, medicine });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/medicines/:id
exports.deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id);
    if (!medicine) return res.status(404).json({ success: false, message: 'Médicament introuvable' });
    res.json({ success: true, message: 'Médicament supprimé' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
