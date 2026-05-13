const Medicine = require('../models/Medicine');

// GET /api/analytics/overview
exports.getOverview = async (req, res) => {
  try {
    const [total, critical, warning, healthy] = await Promise.all([
      Medicine.countDocuments(),
      Medicine.countDocuments({ status: 'critical' }),
      Medicine.countDocuments({ status: 'warning' }),
      Medicine.countDocuments({ status: 'healthy' }),
    ]);

    const soon = await Medicine.countDocuments({
      expirationDate: { $lte: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) }
    });

    const valueAgg = await Medicine.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ['$price', '$quantity'] } } } }
    ]);

    const byCategory = await Medicine.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalMedicines: total,
        criticalStock: critical,
        warningStock: warning,
        healthyStock: healthy,
        expiringSoon: soon,
        totalValue: valueAgg[0]?.total || 0,
        byCategory,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/analytics/predictions
exports.getPredictions = async (req, res) => {
  try {
    const medicines = await Medicine.find();
    const predictions = medicines.map(med => {
      const daysLeft = med.avgSalesPerDay > 0
        ? Math.floor(med.quantity / med.avgSalesPerDay)
        : Infinity;
      const daysToExpiry = Math.ceil((med.expirationDate - Date.now()) / (1000 * 60 * 60 * 24));

      let risk = 'low';
      if (daysLeft <= 3 || daysToExpiry <= 15) risk = 'critical';
      else if (daysLeft <= 7 || daysToExpiry <= 45) risk = 'high';
      else if (daysLeft <= 14 || daysToExpiry <= 90) risk = 'medium';

      return {
        medicine: { _id: med._id, name: med.name, category: med.category, quantity: med.quantity },
        daysLeft: daysLeft === Infinity ? 999 : daysLeft,
        daysToExpiry,
        risk,
        riskScore: Math.min(100, Math.round(100 - (daysLeft / 30) * 100)),
        restockQty: Math.ceil(med.avgSalesPerDay * 30 * 1.2),
      };
    }).sort((a, b) => b.riskScore - a.riskScore);

    res.json({ success: true, predictions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
