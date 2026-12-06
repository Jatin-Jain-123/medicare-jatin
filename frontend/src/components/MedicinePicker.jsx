import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { money } from '../utils/format';
import { StockBadge } from './ui/Badges';
import { Spinner } from './ui/Feedback';
import { SearchInput } from './ui/Layout';

/** Type-ahead search over the medicine master (GET /medicines?q=). */
export default function MedicinePicker({ onPick, excludeIds = [] }) {
  const [q, setQ] = useState('');
  const debounced = useDebounce(q, 250);
  const { data, loading } = useFetch(debounced.length >= 2 ? '/medicines' : null, { q: debounced, limit: 8 });
  const results = (data?.items ?? []).filter((m) => !excludeIds.includes(m.id));

  return (
    <div className="relative">
      <SearchInput value={q} onChange={setQ} placeholder="Search medicine master (min 2 letters)…" />
      {debounced.length >= 2 && q && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {loading && !data ? (
            <div className="p-3"><Spinner label="Searching…" /></div>
          ) : results.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">No medicines match “{debounced}”.</p>
          ) : (
            results.map((m) => (
              <button
                key={m.id}
                type="button"
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50"
                onClick={() => {
                  onPick(m);
                  setQ('');
                }}
              >
                <span>
                  <span className="font-medium text-slate-800">{m.name}</span>
                  <span className="ml-2 text-xs text-slate-500">{m.category} · {money(m.price)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <StockBadge medicine={m} />
                  <Plus className="h-4 w-4 text-brand-700" />
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
