import { PackageCheck, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import { StatusBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState } from '../../components/ui/Feedback';
import { FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { ConfirmDialog } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { fmtDateTime, money } from '../../utils/format';

const STATUSES = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function Orders() {
  const { user } = useAuth();
  const isStaff = user.role !== 'PATIENT';
  const [status, setStatus] = useState(isStaff ? 'PENDING' : '');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const debouncedQ = useDebounce(q);
  const [pending, setPending] = useState(null); // { order, action }
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useFetch('/orders', { page, ...(status && { status }), ...(debouncedQ && { q: debouncedQ }) });

  const run = async () => {
    const { order, action } = pending;
    setBusy(true);
    try {
      if (action === 'CANCEL_OWN') await api.patch(`/orders/${order.id}/cancel`);
      else await api.patch(`/orders/${order.id}/status`, { status: action });
      toast.success(action === 'DELIVERED' ? `Order #${order.id} marked delivered` : `Order #${order.id} cancelled — stock restored`);
      setPending(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title={isStaff ? 'Medicine orders' : 'My orders'}
        subtitle={isStaff ? 'Fulfil pending orders (Pending → Delivered). Cancelling restores stock.' : 'Track your pharmacy orders'}
        actions={!isStaff && <Link to="/pharmacy" className="btn-primary"><ShoppingCart className="h-4 w-4" /> Order medicines</Link>}
      />
      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
          <FilterChips options={STATUSES} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={isStaff ? 'Order #, patient or medicine…' : 'Search medicine or order #…'} className="md:w-72" />
        </div>
        <AsyncBlock
          loading={loading}
          error={error}
          data={data}
          onRetry={reload}
          isEmpty={(d) => d.items.length === 0}
          empty={<EmptyState icon={PackageCheck} title="No orders found" message={status === 'PENDING' ? 'All caught up — no pending orders.' : undefined} />}
        >
          {(d) => (
            <>
              <ul className={`divide-y divide-slate-100 ${loading ? 'opacity-60' : ''}`}>
                {d.items.map((o) => (
                  <li key={o.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-ink-900">Order #{o.id}</p>
                        <StatusBadge status={o.status} />
                        {o.prescriptionId && (
                          <Link to={`/prescriptions/${o.prescriptionId}`} className="text-xs font-semibold text-brand-700 hover:underline">
                            RX-{String(o.prescriptionId).padStart(4, '0')}
                          </Link>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {fmtDateTime(o.createdAt)}
                        {isStaff && <> · {o.patient.name} ({o.patient.phone})</>}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</p>
                      {isStaff && o.deliveryAddress && <p className="text-xs text-slate-400">Deliver to: {o.deliveryAddress}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <p className="text-lg font-bold text-ink-900">{money(o.totalAmount)}</p>
                      {o.status === 'PENDING' && isStaff && (
                        <>
                          <button type="button" className="btn-primary btn-sm" onClick={() => setPending({ order: o, action: 'DELIVERED' })}>Mark delivered</button>
                          <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => setPending({ order: o, action: 'CANCELLED' })}>Cancel</button>
                        </>
                      )}
                      {o.status === 'PENDING' && !isStaff && (
                        <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => setPending({ order: o, action: 'CANCEL_OWN' })}>Cancel order</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination pagination={d.pagination} onPage={setPage} />
            </>
          )}
        </AsyncBlock>
      </div>
      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.action === 'DELIVERED' ? `Mark order #${pending?.order.id} as delivered?` : `Cancel order #${pending?.order.id}?`}
        message={pending?.action === 'DELIVERED' ? 'Confirm the medicines have been handed over.' : 'The order will be cancelled and its quantities returned to stock.'}
        confirmLabel={pending?.action === 'DELIVERED' ? 'Mark delivered' : 'Cancel order'}
        danger={pending?.action !== 'DELIVERED'}
        busy={busy}
        onConfirm={run}
        onClose={() => setPending(null)}
      />
    </>
  );
}
