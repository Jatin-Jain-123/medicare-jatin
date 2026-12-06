import { Clock, Download, FlaskConical } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { api, downloadFile, errorMessage } from '../../api/client';
import { StatusBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState, SkeletonCards } from '../../components/ui/Feedback';
import { FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { addDaysStr, fmtDate, localDateStr, money } from '../../utils/format';

const FLOW = ['BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY'];
const FLOW_LABEL = { BOOKED: 'Booked', SAMPLE_COLLECTED: 'Sample collected', REPORT_READY: 'Report ready' };

function StatusTracker({ status }) {
  const idx = FLOW.indexOf(status);
  return (
    <ol className="flex items-center gap-1 text-[11px] font-semibold">
      {FLOW.map((s, i) => (
        <li key={s} className="flex items-center gap-1">
          <span className={`h-2.5 w-2.5 rounded-full ${i <= idx ? 'bg-brand-600' : 'bg-slate-200'}`} />
          <span className={i <= idx ? 'text-brand-800' : 'text-slate-400'}>{FLOW_LABEL[s]}</span>
          {i < FLOW.length - 1 && <span className={`mx-1 h-px w-4 ${i < idx ? 'bg-brand-600' : 'bg-slate-200'}`} />}
        </li>
      ))}
    </ol>
  );
}

function BookModal({ test, onClose, onBooked }) {
  const [date, setDate] = useState(addDaysStr(localDateStr(), 1));
  const [busy, setBusy] = useState(false);
  const book = async () => {
    setBusy(true);
    try {
      await api.post('/lab-bookings', { labTestId: test.id, bookingDate: date });
      toast.success(`${test.name} booked for ${fmtDate(date)}`);
      onBooked();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Book ${test.name}`}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn-primary" onClick={book} disabled={busy || !date}>{busy ? 'Booking…' : `Confirm · ${money(test.price)}`}</button>
        </>
      }
    >
      <p className="text-sm text-slate-600">{test.description}</p>
      <p className="mt-2 text-xs text-slate-500">Report in ~{test.turnaroundHours} hours after sample collection.</p>
      <label className="label mt-4" htmlFor="lab-date">Sample collection date</label>
      <input id="lab-date" type="date" className="input" min={localDateStr()} max={addDaysStr(localDateStr(), 30)} value={date} onChange={(e) => setDate(e.target.value)} />
    </Modal>
  );
}

function AdvanceModal({ booking, onClose, onDone }) {
  const next = FLOW[FLOW.indexOf(booking.status) + 1];
  const [summary, setSummary] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await api.patch(`/lab-bookings/${booking.id}/status`, { status: next, ...(next === 'REPORT_READY' && { resultSummary: summary }) });
      toast.success(`${booking.test.name} → ${FLOW_LABEL[next]}`);
      onDone();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`${booking.test.name} — ${booking.patient.name}`}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving…' : `Mark ${FLOW_LABEL[next].toLowerCase()}`}</button>
        </>
      }
    >
      <StatusTracker status={booking.status} />
      {next === 'REPORT_READY' && (
        <>
          <label className="label mt-4" htmlFor="summary">Result summary (shown on the report)</label>
          <textarea id="summary" rows={3} className="input" placeholder="e.g. All parameters within normal range." value={summary} onChange={(e) => setSummary(e.target.value)} />
          <p className="mt-1 text-xs text-slate-500">A PDF report is generated for the patient automatically (simulated values).</p>
        </>
      )}
    </Modal>
  );
}

function Catalog({ onBook }) {
  const { data, loading, error, reload } = useFetch('/lab-tests');
  return (
    <AsyncBlock loading={loading} error={error} data={data} onRetry={reload} skeleton={<SkeletonCards count={3} />} isEmpty={(d) => d.length === 0}>
      {(tests) => (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tests.map((t) => (
            <div key={t.id} className="card flex flex-col p-4">
              <p className="font-semibold text-ink-900">{t.name}</p>
              <p className="mt-1 flex-1 text-xs text-slate-500">{t.description}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="font-bold text-ink-900">{money(t.price)}</span>
                <span className="flex items-center gap-1 text-xs text-slate-500"><Clock className="h-3.5 w-3.5" /> {t.turnaroundHours}h</span>
              </div>
              <button type="button" className="btn-primary btn-sm mt-3" onClick={() => onBook(t)}>Book test</button>
            </div>
          ))}
        </div>
      )}
    </AsyncBlock>
  );
}

export default function LabTests() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '';
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [booking, setBooking] = useState(params.get('book') === '1' ? 'pick' : null);
  const [advancing, setAdvancing] = useState(null);
  const debouncedQ = useDebounce(q);
  const bookings = useFetch('/lab-bookings', { page, ...(status && { status }), ...(debouncedQ && { q: debouncedQ }) });

  const download = async (b) => {
    try {
      await downloadFile(`/lab-bookings/${b.id}/report`, `lab-report-${b.id}.pdf`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const title = { PATIENT: 'Lab tests', DOCTOR: 'Lab orders', ADMIN: 'Lab desk' }[user.role];
  const subtitle = {
    PATIENT: 'Book a test, track its status and download your report',
    DOCTOR: 'Tests you ordered from prescriptions',
    ADMIN: 'Advance bookings: Booked → Sample collected → Report ready',
  }[user.role];

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />

      {user.role === 'PATIENT' && (
        <section className="mb-8">
          <h2 className="mb-3 font-semibold text-ink-900">Available tests</h2>
          <Catalog onBook={setBooking} />
        </section>
      )}

      <section className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
          <h2 className="font-semibold text-ink-900">{user.role === 'PATIENT' ? 'My bookings' : 'Bookings'}</h2>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <FilterChips
              value={status}
              onChange={(v) => { setParams(v ? { status: v } : {}); setPage(1); }}
              options={[{ value: '', label: 'All' }, ...FLOW.map((s) => ({ value: s, label: FLOW_LABEL[s] }))]}
            />
            {user.role !== 'PATIENT' && <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Test or patient…" className="md:w-56" />}
          </div>
        </div>
        <AsyncBlock
          loading={bookings.loading}
          error={bookings.error}
          data={bookings.data}
          onRetry={bookings.reload}
          isEmpty={(d) => d.items.length === 0}
          empty={<EmptyState icon={FlaskConical} title="No lab bookings" message={user.role === 'PATIENT' ? 'Book a test from the list above.' : undefined} />}
        >
          {(d) => (
            <>
              <ul className="divide-y divide-slate-100">
                {d.items.map((b) => (
                  <li key={b.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink-900">
                        {b.test.name}
                        {user.role !== 'PATIENT' && <span className="font-normal text-slate-500"> · {b.patient.name}</span>}
                      </p>
                      <p className="text-xs text-slate-500">
                        LAB-{String(b.id).padStart(5, '0')} · {fmtDate(b.bookingDate)} · {b.orderedBy ? `Ordered by ${b.orderedBy.name}` : 'Self-booked'} · {money(b.test.price)}
                      </p>
                      <div className="mt-2"><StatusTracker status={b.status} /></div>
                      {b.resultSummary && <p className="mt-1 text-xs text-slate-600">Summary: {b.resultSummary}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={b.status} />
                      {b.status === 'REPORT_READY' && (
                        <button type="button" className="btn-primary btn-sm" onClick={() => download(b)}>
                          <Download className="h-3.5 w-3.5" /> Report PDF
                        </button>
                      )}
                      {user.role === 'ADMIN' && b.status !== 'REPORT_READY' && (
                        <button type="button" className="btn-secondary btn-sm" onClick={() => setAdvancing(b)}>
                          {b.status === 'BOOKED' ? 'Collect sample' : 'Upload result'}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination pagination={d.pagination} onPage={setPage} />
            </>
          )}
        </AsyncBlock>
      </section>

      {booking && booking !== 'pick' && (
        <BookModal test={booking} onClose={() => setBooking(null)} onBooked={() => { setBooking(null); bookings.reload(); }} />
      )}
      {booking === 'pick' && (
        <Modal open onClose={() => setBooking(null)} title="Pick a test to book">
          <Catalog onBook={setBooking} />
        </Modal>
      )}
      {advancing && <AdvanceModal booking={advancing} onClose={() => setAdvancing(null)} onDone={() => { setAdvancing(null); bookings.reload(); }} />}
    </>
  );
}
