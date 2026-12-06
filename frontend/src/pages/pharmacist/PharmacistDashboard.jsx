import { Ban, IndianRupee, Info, Package, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StockBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState, Skeleton } from '../../components/ui/Feedback';
import { PageHeader, StatCard } from '../../components/ui/Layout';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, fmtDateTime, money } from '../../utils/format';

export default function PharmacistDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch('/dashboard/pharmacist');

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]}`}
        subtitle="Pharmacy stock, alerts and pending orders"
        actions={
          <>
            <Link to="/orders" className="btn-primary">Fulfil orders</Link>
            <Link to="/medicines" className="btn-secondary">Manage stock</Link>
          </>
        }
      />
      <AsyncBlock
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        skeleton={<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>}
      >
        {(d) => (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Medicines in catalogue" value={d.stats.totalMedicines} icon={Package} />
              <StatCard label="Low / out of stock" value={`${d.stats.lowStock} / ${d.stats.outOfStock}`} hint="low stock = fewer than 10 units" icon={Info} tone="amber" />
              <StatCard label="Expired" value={d.stats.expired} hint="blocked from ordering" icon={Ban} tone="rose" />
              <StatCard label="Today’s sales" value={money(d.stats.todaySales)} hint={`${d.stats.todayOrders} orders · ${d.stats.pendingOrders} pending`} icon={IndianRupee} tone="emerald" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="card">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h2 className="font-semibold text-ink-900">Pending orders</h2>
                  <Link to="/orders" className="text-sm font-semibold text-brand-700 hover:underline">Open queue →</Link>
                </div>
                {d.pendingOrders.length === 0 ? (
                  <EmptyState icon={ShoppingCart} title="No pending orders" />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {d.pendingOrders.map((o) => (
                      <li key={o.id} className="flex items-center justify-between px-5 py-3 text-sm">
                        <div>
                          <p className="font-medium text-slate-800">#{o.id} · {o.patientName}</p>
                          <p className="text-xs text-slate-500">{o.itemCount} item(s) · {fmtDateTime(o.createdAt)}</p>
                        </div>
                        <span className="font-semibold">{money(o.totalAmount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              <section className="card">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <h2 className="font-semibold text-ink-900">Needs attention</h2>
                  <Link to="/medicines?stock=low" className="text-sm font-semibold text-brand-700 hover:underline">Restock →</Link>
                </div>
                {d.attention.length === 0 ? (
                  <EmptyState title="Stock looks healthy" />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {d.attention.map((m) => (
                      <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                        <div>
                          <p className="font-medium text-slate-800">{m.name}</p>
                          <p className={`text-xs ${m.isExpired ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>
                            {m.isExpired ? 'Expired on ' : 'Expires '}{fmtDate(m.expiryDate, { weekday: undefined })}
                          </p>
                        </div>
                        <StockBadge medicine={m} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}
      </AsyncBlock>
    </>
  );
}
