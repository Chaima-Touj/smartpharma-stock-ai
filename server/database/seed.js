require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const connectDB = require('./config/db');
const User = require('./models/User');
const Medicine = require('./models/Medicine');

const seedData = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  await User.deleteMany();
  await Medicine.deleteMany();

  // Create admin user
  const admin = await User.create({
    name: 'Dr. Amira Benali',
    email: 'admin@smartpharma.tn',
    password: 'admin1234',
    role: 'admin',
    pharmacy: 'Pharmacie Centrale Tunis',
  });

  console.log(`✅ Utilisateur créé: ${admin.email} / admin1234`);

  // Create medicines
  const medicines = [
    { name: 'Amoxicilline 500mg', category: 'Antibiotiques', quantity: 45, minQuantity: 50, price: 12.5, supplier: 'PharmaCorp', expirationDate: new Date('2025-03-15'), barcode: 'MED-001-AMX', avgSalesPerDay: 8, description: 'Antibiotique à large spectre', createdBy: admin._id },
    { name: 'Paracétamol 1g', category: 'Analgésiques', quantity: 320, minQuantity: 100, price: 3.2, supplier: 'MediSupply', expirationDate: new Date('2026-08-20'), barcode: 'MED-002-PAR', avgSalesPerDay: 15, createdBy: admin._id },
    { name: 'Ibuprofène 400mg', category: 'Anti-inflammatoires', quantity: 18, minQuantity: 60, price: 5.8, supplier: 'PharmaCorp', expirationDate: new Date('2025-01-10'), barcode: 'MED-003-IBU', avgSalesPerDay: 10, createdBy: admin._id },
    { name: 'Oméprazole 20mg', category: 'Gastro-entérologie', quantity: 95, minQuantity: 40, price: 8.9, supplier: 'BioPharm', expirationDate: new Date('2026-11-30'), barcode: 'MED-004-OME', avgSalesPerDay: 6, createdBy: admin._id },
    { name: 'Metformine 850mg', category: 'Diabétologie', quantity: 62, minQuantity: 60, price: 6.4, supplier: 'DiabCare', expirationDate: new Date('2025-05-22'), barcode: 'MED-005-MET', avgSalesPerDay: 7, createdBy: admin._id },
    { name: 'Amlodipine 5mg', category: 'Cardiologie', quantity: 130, minQuantity: 50, price: 11.2, supplier: 'CardioMed', expirationDate: new Date('2027-02-14'), barcode: 'MED-006-AML', avgSalesPerDay: 4, createdBy: admin._id },
  ];

  await Medicine.insertMany(medicines);
  console.log(`✅ ${medicines.length} médicaments créés`);
  console.log('🎉 Seed terminé!');
  process.exit(0);
};

seedData().catch(err => { console.error(err); process.exit(1); });
