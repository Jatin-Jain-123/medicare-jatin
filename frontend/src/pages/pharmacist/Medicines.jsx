import { Info, Pencil, Plus, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { api, errorMessage, fieldErrors } from '../../api/client';
import { StatusBadge, StockBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState } from '../../components/ui/Feedback';
import { Field, FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, money } from '../../utils/format';
import { RULES } from '../../utils/rules';

const STOCK_FILTERS = [
  { value: '', label: 'All' },
  { value: 'low', label: 'Low stock (<10)' },
  { value: 'out', label: 'Out of stock' },
  { value: 'expired', label: 'Expired' },
  { value: 'expiring', label: 'Expiring in 30d' },
];

const EMPTY = { name: '', category: '', manufacturer: '', description: '', price: '', stock: '', expiryDate: '' };

function MedicineForm({ medicine, onClose, onSaved }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  useEffect(() => {
    reset(medicine ? { ...EMPTY, ...medicine, manufacturer: medicine.manufacturer ?? '', description: medicine.description ?? '' } : EMPTY);
  }, [medicine, reset]);

  const onSubmit = async (v) => {
    const body = {
      name: v.name,
      category: v.category,
      manufacturer: v.manufacturer,
      description: v.description,
      price: Number(v.price),
      stock: Number(v.stock),
      expiryDate: v.expiryDate,
    };
    try {
      if (medicine?.id) await api.put(`/medicines/${medicine.id}`, body);
      else await api.post('/medicines', body);
      toast.success(medicine?.id ? 'Medicine updated' : 'Medicine added');
      onSaved();
    } catch (err) {
      const fields = fieldErrors(err);
      Object.entries(fields).forEach(([k, message]) => setError(k, { message }));
      toast.error(errorMessage(err));
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={medicine?.id ? `Edit ${medicine.name}` : 'Add medicine'}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="medicine-form" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</button>
        </>
      }
    >
      <form id="medicine-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Name" error={errors.name} className="sm:col-span-2">
          <input className={`input ${errors.name ? 'input-error' : ''}`} {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })} />
        </Field>
        <Field label="Category" error={errors.category}>
          <input className={`input ${errors.category ? 'input-error' : ''}`} placeholder="e.g. Analgesic" {...register('category', { required: 'Category is required' })} />
        </Field>
        <Field label="Manufacturer" error={errors.manufacturer}>
          <input className="input" {...register('manufacturer')} />
        </Field>
        <Field label="Price (₹)" error={errors.price}>
          <input type="number" step="0.01" className={`input ${errors.price ? 'input-error' : ''}`} {...register('price', RULES.nonNegative('Price'))} />
        </Field>
        <Field label="Stock (units)" error={errors.stock}>
          <input
            type="number"
            className={`input ${errors.stock ? 'input-error' : ''}`}
            {...register('stock', { ...RULES.nonNegative('Stock'), validate: (v) => Number.isInteger(Number(v)) || 'Whole numbers only' })}
          />
        </Field>
        <Field label="Expiry date" error={errors.expiryDate} className="sm:col-span-2">
          <input type="date" className={`input ${errors.expiryDate ? 'input-error' : ''}`} {...register('expiryDate', { required: 'Expiry date is required' })} />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <textarea rows={2} className="input" {...register('description')} />
        </Field>
      </form>
    </Modal>
  );
}

export default function Medicines() {
  const [params, setParams] = useSearchParams();
  const stock = params.get('stock') ?? '';
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [showInactive, setShowInactive] = useState(false);
  const [editing, setEditing] = useState(null); // medicine | {} for new
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const debouncedQ = useDebounce(q);

  const { data, loading, error, reload } = useFetch('/medicines', {
    page,
    sort: stock === 'expiring' || stock === 'expired' ? 'expiry' : stock ? 'stock_asc' : 'name',
    ...(stock && { stock }),
    ...(debouncedQ && { q: debouncedQ }),
    ...(showInactive && { includeInactive: 'true' }),
  });
  const alerts = useFetch('/medicines/alerts');

  const refresh = () => {
    reload();
    alerts.reload();
  };

  const softDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/medicines/${deleting.id}`);
      toast.success(`${deleting.name} removed from the catalogue`);
      setDeleting(null);
      refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const restore = async (m) => {
    try {
      await api.put(`/medicines/${m.id}`, { isActive: true });
      toast.success(`${m.name} restored`);
      refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const a = alerts.data;
  return (
    <>
      <PageHeader
        title="Medicine stock"
        subtitle="Medicine master — add, update stock and track expiry"
        actions={<button type="button" className="btn-primary" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Add medicine</button>}
      />

      {a && (a.lowStock.length + a.outOfStock.length + a.expired.length > 0) && (
        <div className="mb-6 grid gap-3 md:grid-cols-3">
          {[
            ['low', 'Low stock', a.lowStock, 'border-amber-200 bg-amber-50 text-amber-800'],
            ['out', 'Out of stock', a.outOfStock, 'border-rose-200 bg-rose-50 text-rose-800'],
            ['expired', 'Expired — blocked from ordering', a.expired, 'border-rose-200 bg-rose-50 text-rose-800'],
          ].map(([key, label, list, cls]) => (
            <button key={key} type="button" onClick={() => setParams(key === stock ? {} : { stock: key })} className={`rounded-2xl border p-4 text-left ${cls}`}>
              <p className="flex items-center gap-2 text-sm font-semibold"><Info className="h-4 w-4" /> {label}: {list.length}</p>
              <p className="mt-1 truncate text-xs opacity-80">{list.map((m) => m.name).join(', ') || 'None'}</p>
            </button>
          ))}
        </div>
      )}

      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <FilterChips options={STOCK_FILTERS} value={stock} onChange={(v) => { setParams(v ? { stock: v } : {}); setPage(1); }} />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" className="accent-brand-700" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} /> Show removed
            </label>
            <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name, category, brand…" className="w-full lg:w-64" />
          </div>
        </div>
        <AsyncBlock loading={loading} error={error} data={data} onRetry={reload} isEmpty={(d) => d.items.length === 0} empty={<EmptyState title="No medicines match" />}>
          {(d) => (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Medicine</th><th>Category</th><th>Price</th><th>Stock</th><th>Expiry</th><th className="text-right">Actions</th></tr>
                  </thead>
                  <tbody className={loading ? 'opacity-60' : ''}>
                    {d.items.map((m) => (
                      <tr key={m.id} className={m.isActive ? '' : 'bg-slate-50 text-slate-400'}>
                        <td>
                          <p className="font-semibold text-slate-800">{m.name}</p>
                          <p className="text-xs text-slate-500">{m.manufacturer}</p>
                        </td>
                        <td>{m.category}</td>
                        <td>{money(m.price)}</td>
                        <td>{m.isActive ? <StockBadge medicine={{ ...m, isExpired: false }} /> : <StatusBadge status="INACTIVE" label="Removed" />}</td>
                        <td className="whitespace-nowrap">
                          <span className={m.isExpired ? 'font-semibold text-rose-600' : m.isExpiringSoon ? 'font-semibold text-amber-600' : ''}>{fmtDate(m.expiryDate, { weekday: undefined })}</span>
                          {m.isExpired && <span className="block text-xs text-rose-600">Expired</span>}
                          {m.isExpiringSoon && <span className="block text-xs text-amber-600">Expiring soon</span>}
                        </td>
                        <td className="text-right whitespace-nowrap">
                          {m.isActive ? (
                            <>
                              <button type="button" className="btn-ghost btn-sm" onClick={() => setEditing(m)} aria-label={`Edit ${m.name}`}><Pencil className="h-4 w-4" /></button>
                              <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => setDeleting(m)} aria-label={`Remove ${m.name}`}><Trash className="h-4 w-4" /></button>
                            </>
                          ) : (
                            <button type="button" className="btn-secondary btn-sm" onClick={() => restore(m)}>Restore</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination pagination={d.pagination} onPage={setPage} />
            </>
          )}
        </AsyncBlock>
      </div>

      {editing && <MedicineForm medicine={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Remove ${deleting?.name}?`}
        message="This is a soft delete: the medicine is hidden from ordering and prescribing, but past prescriptions and orders keep their history. You can restore it later."
        confirmLabel="Remove"
        danger
        busy={busy}
        onConfirm={softDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
