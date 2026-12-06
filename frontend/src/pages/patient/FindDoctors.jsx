import { SlidersHorizontal, Stethoscope } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Avatar, Stars } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState, SkeletonCards } from '../../components/ui/Feedback';
import { FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { fmtTime, money, relativeDay } from '../../utils/format';

const SORTS = [
  { value: 'rating', label: 'Top rated' },
  { value: 'fee_asc', label: 'Fees: low → high' },
  { value: 'fee_desc', label: 'Fees: high → low' },
  { value: 'experience', label: 'Most experienced' },
];

function DoctorCard({ doctor, canBook }) {
  return (
    <div className="card flex flex-col p-5">
      <div className="flex gap-3">
        <Avatar name={doctor.name} size="h-12 w-12" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink-900">{doctor.name}</p>
          <p className="text-sm font-medium text-brand-700">{doctor.specialization}</p>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
            {doctor.experienceYears} yrs exp · <Stars rating={doctor.rating} />
          </p>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-xs text-slate-500">{doctor.qualifications}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-sm">
        <span>
          <span className="text-slate-500">Consultation </span>
          <span className="font-semibold text-ink-900">{money(doctor.consultationFee)}</span>
        </span>
        <span className="text-xs text-slate-500">
          {doctor.nextSlot ? (
            <>
              Next: <span className="font-semibold text-emerald-700">{relativeDay(doctor.nextSlot.date)} {fmtTime(doctor.nextSlot.time)}</span>
            </>
          ) : (
            <span className="text-rose-600">No slots in 14 days</span>
          )}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {canBook ? (
          <Link to={`/doctors/${doctor.id}/book`} className="btn-primary btn-sm">Book now</Link>
        ) : (
          <span />
        )}
        <Link to={`/doctors/${doctor.id}`} className="btn-secondary btn-sm">View profile</Link>
      </div>
    </div>
  );
}

export default function FindDoctors() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [showFilters, setShowFilters] = useState(false);
  const debouncedQ = useDebounce(q);

  const filters = {
    specialization: params.get('specialization') ?? '',
    sort: params.get('sort') ?? 'rating',
    availability: params.get('availability') ?? '',
    minRating: params.get('minRating') ?? '',
    minExperience: params.get('minExperience') ?? '',
    minFee: params.get('minFee') ?? '',
    maxFee: params.get('maxFee') ?? '',
    page: Number(params.get('page') ?? 1),
  };

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === null) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const query = Object.fromEntries(
    Object.entries({ ...filters, q: debouncedQ, limit: 10 }).filter(([, v]) => v !== '' && v !== null),
  );
  const { data, loading, error, reload } = useFetch('/doctors', query);
  const { data: specs } = useFetch('/doctors/specializations');

  const activeFilterCount = ['availability', 'minRating', 'minExperience', 'minFee', 'maxFee'].filter((k) => filters[k]).length;

  return (
    <>
      <PageHeader title="Find doctors" subtitle="Search by name, specialization or symptom — e.g. “fever”, “skin rash”, “knee pain”" />

      <div className="card mb-6 space-y-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchInput value={q} onChange={(v) => { setQ(v); setFilter('page', ''); }} placeholder="Search by name, specialization or symptom…" className="flex-1" />
          <select className="input sm:w-52" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)} aria-label="Sort doctors">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <button type="button" className="btn-secondary" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}>
            <SlidersHorizontal className="h-4 w-4" /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
          </button>
        </div>

        <FilterChips
          value={filters.specialization}
          onChange={(v) => setFilter('specialization', v)}
          options={[{ value: '', label: 'All' }, ...(specs ?? []).map((s) => ({ value: s.name, label: s.name }))]}
        />

        {showFilters && (
          <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <label className="text-sm">
              <span className="label">Availability</span>
              <select className="input" value={filters.availability} onChange={(e) => setFilter('availability', e.target.value)}>
                <option value="">Any day</option>
                <option value="today">Available today</option>
                <option value="tomorrow">Available tomorrow</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="label">Min rating</span>
              <select className="input" value={filters.minRating} onChange={(e) => setFilter('minRating', e.target.value)}>
                <option value="">Any</option>
                <option value="4">4.0+</option>
                <option value="4.5">4.5+</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="label">Min experience</span>
              <select className="input" value={filters.minExperience} onChange={(e) => setFilter('minExperience', e.target.value)}>
                <option value="">Any</option>
                <option value="5">5+ years</option>
                <option value="10">10+ years</option>
                <option value="15">15+ years</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="label">Min fee (₹)</span>
              <input type="number" min="0" className="input" value={filters.minFee} onChange={(e) => setFilter('minFee', e.target.value)} />
            </label>
            <label className="text-sm">
              <span className="label">Max fee (₹)</span>
              <input type="number" min="0" className="input" value={filters.maxFee} onChange={(e) => setFilter('maxFee', e.target.value)} />
            </label>
          </div>
        )}
      </div>

      <AsyncBlock
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        skeleton={<SkeletonCards />}
        isEmpty={(d) => d.items.length === 0}
        empty={
          <div className="card">
            <EmptyState icon={Stethoscope} title="No doctors found" message="Try a different name, specialization or symptom, or clear the filters." />
          </div>
        }
      >
        {(d) => (
          <div className={loading ? 'opacity-60 transition' : 'transition'}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {d.items.map((doc) => (
                <DoctorCard key={doc.id} doctor={doc} canBook={user.role === 'PATIENT'} />
              ))}
            </div>
            <div className="card mt-4">
              <Pagination pagination={d.pagination} onPage={(p) => setFilter('page', p)} />
            </div>
          </div>
        )}
      </AsyncBlock>
    </>
  );
}
