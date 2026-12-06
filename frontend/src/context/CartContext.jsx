import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

/**
 * Patient pharmacy cart. Only medicine ids + quantities + a display snapshot are kept;
 * price and stock are always re-validated by the backend at checkout.
 */
export function CartProvider({ children }) {
  const { user } = useAuth();
  const storageKey = user ? `medicare_cart_${user.id}` : null;
  const [items, setItems] = useState([]);
  const [prescriptionId, setPrescriptionId] = useState(null);

  useEffect(() => {
    if (!storageKey) return setItems([]);
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
      setItems(saved.items || []);
      setPrescriptionId(saved.prescriptionId || null);
    } catch {
      setItems([]);
    }
    return undefined;
  }, [storageKey]);

  useEffect(() => {
    if (storageKey) localStorage.setItem(storageKey, JSON.stringify({ items, prescriptionId }));
  }, [items, prescriptionId, storageKey]);

  const add = useCallback((medicine, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.medicine.id === medicine.id);
      const max = medicine.stock;
      if (existing) {
        return prev.map((i) => (i.medicine.id === medicine.id ? { ...i, quantity: Math.min(i.quantity + quantity, max) } : i));
      }
      return [...prev, { medicine, quantity: Math.min(quantity, max) }];
    });
  }, []);

  const setQuantity = useCallback((medicineId, quantity) => {
    setItems((prev) =>
      quantity <= 0 ? prev.filter((i) => i.medicine.id !== medicineId) : prev.map((i) => (i.medicine.id === medicineId ? { ...i, quantity } : i)),
    );
  }, []);

  const remove = useCallback((medicineId) => setItems((prev) => prev.filter((i) => i.medicine.id !== medicineId)), []);
  const clear = useCallback(() => {
    setItems([]);
    setPrescriptionId(null);
  }, []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const total = items.reduce((s, i) => s + i.quantity * i.medicine.price, 0);
    return { items, count, total, prescriptionId, setPrescriptionId, add, setQuantity, remove, clear };
  }, [items, prescriptionId, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
