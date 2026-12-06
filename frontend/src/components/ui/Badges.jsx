import { Star } from 'lucide-react';
import { initials, titleCase } from '../../utils/format';

const STATUS_STYLES = {
  CONFIRMED: 'bg-brand-50 text-brand-700 ring-brand-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 ring-rose-200',
  NO_SHOW: 'bg-amber-50 text-amber-700 ring-amber-200',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  BOOKED: 'bg-sky-50 text-sky-700 ring-sky-200',
  SAMPLE_COLLECTED: 'bg-violet-50 text-violet-700 ring-violet-200',
  REPORT_READY: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export function StatusBadge({ status, label }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${
        STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-600 ring-slate-200'
      }`}
    >
      {label ?? (status === 'NO_SHOW' ? 'No-show' : titleCase(status))}
    </span>
  );
}

/** Stock / expiry badge for a medicine (low stock threshold is computed by the API). */
export function StockBadge({ medicine }) {
  if (medicine.isExpired) return <StatusBadge status="CANCELLED" label="Expired" />;
  if (medicine.isOutOfStock) return <StatusBadge status="CANCELLED" label="Out of stock" />;
  if (medicine.isLowStock) return <StatusBadge status="PENDING" label={`Low stock · ${medicine.stock}`} />;
  return <StatusBadge status="DELIVERED" label={`In stock · ${medicine.stock}`} />;
}

const AVATAR_COLORS = ['bg-brand-600', 'bg-sky-500', 'bg-amber-500', 'bg-violet-500', 'bg-rose-500', 'bg-emerald-600'];

export function Avatar({ name, size = 'h-11 w-11 text-sm' }) {
  const color = AVATAR_COLORS[(name || '').length % AVATAR_COLORS.length];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white ${color} ${size}`}>
      {initials(name) || '?'}
    </span>
  );
}

export function Stars({ rating, count }) {
  if (!rating) return <span className="text-xs text-slate-400">No ratings yet</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      {Number(rating).toFixed(1)}
      {count !== undefined && <span className="font-normal text-slate-400">({count})</span>}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} star`} className="p-0.5">
          <Star className={`h-6 w-6 ${n <= value ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
        </button>
      ))}
    </div>
  );
}
