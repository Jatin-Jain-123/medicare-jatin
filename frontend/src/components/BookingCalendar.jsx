import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Skeleton } from './ui/Feedback';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const STYLES = {
  available: 'bg-white text-slate-800 ring-1 ring-slate-200 hover:ring-brand-600 hover:text-brand-700',
  full: 'bg-amber-100 text-amber-700 cursor-not-allowed',
  off: 'bg-slate-100 text-slate-400 line-through cursor-not-allowed',
  past: 'text-slate-300 cursor-not-allowed',
  closed: 'text-slate-300 cursor-not-allowed',
};

/**
 * Month calendar coloured by the API's per-day availability
 * (available / full / weekly off / past). Only "available" days are selectable.
 */
export default function BookingCalendar({ month, onMonthChange, days, loading, selected, onSelect, minMonth, maxMonth }) {
  const [y, m] = month.split('-').map(Number);
  const title = new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const leadingBlanks = (new Date(y, m - 1, 1).getDay() + 6) % 7; // Monday-first grid
  const shift = (delta) => {
    const d = new Date(y, m - 1 + delta, 1);
    onMonthChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-ink-900">{title}</h3>
        <div className="flex gap-1">
          <button type="button" className="btn-ghost btn-sm" disabled={month <= minMonth} onClick={() => shift(-1)} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" className="btn-ghost btn-sm" disabled={month >= maxMonth} onClick={() => shift(1)} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>
      {loading && !days ? (
        <Skeleton className="mt-1 h-56 w-full" />
      ) : (
        <div className={`mt-1 grid grid-cols-7 gap-y-1.5 ${loading ? 'opacity-60' : ''}`}>
          {Array.from({ length: leadingBlanks }, (_, i) => (
            <div key={`b${i}`} />
          ))}
          {(days ?? []).map(({ date, status }) => {
            const isSelected = date === selected;
            return (
              <button
                key={date}
                type="button"
                disabled={status !== 'available'}
                onClick={() => onSelect(date)}
                title={status === 'off' ? 'Weekly off' : status === 'full' ? 'Fully booked' : undefined}
                className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition ${
                  isSelected ? 'bg-brand-700 text-white ring-0' : STYLES[status]
                }`}
              >
                {Number(date.slice(8))}
              </button>
            );
          })}
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-brand-700" /> Selected</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full ring-1 ring-slate-300" /> Available</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-amber-100" /> Fully booked</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-slate-100" /> Weekly off</span>
      </div>
    </div>
  );
}
