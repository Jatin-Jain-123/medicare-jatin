import { Minus, Pill, Plus, ShoppingCart, Trash } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import { StockBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState, SkeletonCards } from '../../components/ui/Feedback';
import { FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';

function CartModal({ open, onClose, onOrdered }) {
  const cart = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState(user.patient?.address ?? '');
  const [placing, setPlacing] = useState(false);

  const checkout = async () => {
    setPlacing(true);
    try {
      const res = await api.post('/orders', {
        items: cart.items.map((i) => ({ medicineId: i.medicine.id, quantity: i.quantity })),
        prescriptionId: cart.prescriptionId,
        deliveryAddress: address,
      });
      cart.clear();
      toast.success(`Order #${res.data.id} placed — ${money(res.data.totalAmount)}`);
      onOrdered(res.data);
    } catch (err) {
      // e.g. "Only 3 left in stock for Clopidogrel 75mg" — stock is checked on the server.
      toast.error(errorMessage(err), { duration: 6000 });
    } finally {
      setPlacing(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Your cart (${cart.count})`}
      size="max-w-xl"
      footer={
        cart.items.length > 0 && (
          <>
            <button type="button" className="btn-ghost" onClick={cart.clear}>Clear cart</button>
            <button type="button" className="btn-primary" onClick={checkout} disabled={placing}>
              {placing ? 'Placing order…' : `Place order · ${money(cart.total)}`}
            </button>
          </>
        )
      }
    >
      {cart.items.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="Your cart is empty" message="Add medicines from the list or from a prescription." />
      ) : (
        <div className="space-y-3">
          {cart.prescriptionId && (
            <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800">Linked to prescription RX-{String(cart.prescriptionId).padStart(4, '0')}</p>
          )}
          {cart.items.map(({ medicine, quantity }) => (
            <div key={medicine.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-800">{medicine.name}</p>
                <p className="text-xs text-slate-500">{money(medicine.price)} each</p>
                {quantity > medicine.stock && (
                  <p className="text-xs font-semibold text-amber-600">Only {medicine.stock} in stock — the order will be rejected</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button type="button" className="btn-secondary btn-sm" onClick={() => cart.setQuantity(medicine.id, quantity - 1)} aria-label="Decrease">
                  <Minus className="h-3 w-3" />
                </button>
                <input
                  type="number"
                  min="1"
                  max="500"
                  className="input w-16 text-center"
                  value={quantity}
                  onChange={(e) => cart.setQuantity(medicine.id, Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
                  aria-label={`Quantity of ${medicine.name}`}
                />
                <button type="button" className="btn-secondary btn-sm" onClick={() => cart.setQuantity(medicine.id, quantity + 1)} aria-label="Increase">
                  <Plus className="h-3 w-3" />
                </button>
                <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => cart.remove(medicine.id)} aria-label="Remove">
                  <Trash className="h-4 w-4" />
                </button>
              </div>
              <p className="w-20 text-right text-sm font-semibold">{money(medicine.price * quantity)}</p>
            </div>
          ))}
          <div>
            <label className="label" htmlFor="address">Delivery address</label>
            <textarea id="address" rows={2} className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, city" />
          </div>
          <p className="text-xs text-slate-400">Payment is simulated (cash on delivery). Stock is reserved when the order is placed.</p>
        </div>
      )}
    </Modal>
  );
}

export default function Pharmacy() {
  const cart = useCart();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const debouncedQ = useDebounce(q);
  const cartOpen = params.get('cart') === '1';
  const setCartOpen = (open) => setParams(open ? { cart: '1' } : {}, { replace: true });

  const { data, loading, error, reload } = useFetch('/medicines', { page, limit: 12, ...(debouncedQ && { q: debouncedQ }), ...(category && { category }) });
  const { data: categories } = useFetch('/medicines/categories');

  return (
    <>
      <PageHeader
        title="Pharmacy"
        subtitle="Order medicines — stock is checked and reduced on the server when you order"
        actions={
          <button type="button" className="btn-primary" onClick={() => setCartOpen(true)}>
            <ShoppingCart className="h-4 w-4" /> View cart ({cart.count}) · {money(cart.total)}
          </button>
        }
      />

      <div className="card mb-6 space-y-4 p-4">
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search medicines by name, category or brand…" className="max-w-lg" />
        <FilterChips
          value={category}
          onChange={(v) => { setCategory(v); setPage(1); }}
          options={[{ value: '', label: 'All' }, ...(categories ?? []).map((c) => ({ value: c.name, label: c.name }))]}
        />
      </div>

      <AsyncBlock
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        skeleton={<SkeletonCards />}
        isEmpty={(d) => d.items.length === 0}
        empty={<div className="card"><EmptyState icon={Pill} title="No medicines found" /></div>}
      >
        {(d) => (
          <>
            <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
              {d.items.map((m) => {
                const inCart = cart.items.find((i) => i.medicine.id === m.id);
                return (
                  <div key={m.id} className="card flex flex-col p-4">
                    <div className="flex-1">
                      <p className="font-semibold text-ink-900">{m.name}</p>
                      <p className="text-xs text-slate-500">{m.category}{m.manufacturer ? ` · ${m.manufacturer}` : ''}</p>
                      <p className="mt-2 line-clamp-2 text-xs text-slate-500">{m.description}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-lg font-bold text-ink-900">{money(m.price)}</p>
                      <StockBadge medicine={m} />
                    </div>
                    <button
                      type="button"
                      className={m.isOrderable ? 'btn-primary btn-sm mt-3' : 'btn-secondary btn-sm mt-3'}
                      disabled={!m.isOrderable}
                      onClick={() => {
                        cart.add(m, 1);
                        toast.success(`${m.name} added to cart`);
                      }}
                    >
                      {m.isExpired ? 'Expired — unavailable' : m.isOutOfStock ? 'Out of stock' : inCart ? `Add more (${inCart.quantity} in cart)` : 'Add to cart'}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="card mt-4">
              <Pagination pagination={d.pagination} onPage={setPage} />
            </div>
          </>
        )}
      </AsyncBlock>

      <CartModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrdered={() => {
          setCartOpen(false);
          navigate('/orders');
        }}
      />
    </>
  );
}
