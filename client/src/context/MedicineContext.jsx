import { createContext, useContext, useState, useCallback } from 'react';
import { mockMedicines } from '../data/mockData';
import { computeStatus } from '../utils/helpers';

const MedicineContext = createContext(null);

export const MedicineProvider = ({ children }) => {
  const [medicines, setMedicines] = useState(mockMedicines);
  const [loading, setLoading] = useState(false);

  const addMedicine = useCallback(async (data) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const newMed = {
      ...data,
      _id: Date.now().toString(),
      status: computeStatus(data),
      createdAt: new Date().toISOString(),
    };
    setMedicines(prev => [newMed, ...prev]);
    setLoading(false);
    return newMed;
  }, []);

  const updateMedicine = useCallback(async (id, data) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    setMedicines(prev => prev.map(m =>
      m._id === id ? { ...m, ...data, status: computeStatus({ ...m, ...data }) } : m
    ));
    setLoading(false);
  }, []);

  const deleteMedicine = useCallback(async (id) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    setMedicines(prev => prev.filter(m => m._id !== id));
    setLoading(false);
  }, []);

  const getMedicineById = useCallback((id) => {
    return medicines.find(m => m._id === id) || null;
  }, [medicines]);

  return (
    <MedicineContext.Provider value={{
      medicines, loading,
      addMedicine, updateMedicine, deleteMedicine, getMedicineById
    }}>
      {children}
    </MedicineContext.Provider>
  );
};

export const useMedicines = () => {
  const ctx = useContext(MedicineContext);
  if (!ctx) throw new Error('useMedicines must be used within MedicineProvider');
  return ctx;
};
