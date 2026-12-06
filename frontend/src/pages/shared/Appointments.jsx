import { CalendarDays, CircleCheck, ClipboardList, Star, UserX } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import { Avatar, StarInput, StatusBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState } from '../../components/ui/Feedback';
import { FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, fmtTime, localDateStr } from '../../utils/format';

const SCOPES = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'all', label: 'All' },
];

function ReviewModal({ appointment, onClose, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await api.post('/reviews', { appointmentId: appointment.id, rating, comment });
      toast.success('Thanks for your feedback!');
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
      title={`Rate your visit with ${appointment.doctor.name}`}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn-primary" onClick={submit} disabled={busy}>{busy ? 'Saving…' : 'Submit review'}</button>
        </>
      }
    >
      <StarInput value={rating} onChange={setRating} />
      <textarea className="input mt-4" rows={3} maxLength={500} placeholder="Share your experience (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
    </Modal>
  );
}

function Actions({ appt, role, onAction, onReview }) {
  const today = localDateStr();
  const canClose = appt.status === 'CONFIRMED' && appt.date <= today;
  const canChange = appt.status === 'CONFIRMED' && appt.date >= today;
  return (
    <div className="flex flex-wrap gap-2">
      {(role === 'DOCTOR' || role === 'ADMIN') && canClose && (
        <>
          <button type="button" className="btn-primary btn-sm" onClick={() => onAction(appt, 'COMPLETED')}>
            <CircleCheck className="h-3.5 w-3.5" /> Complete
          </button>
          <button type="button" className="btn-secondary btn-sm" onClick={() => onAction(appt, 'NO_SHOW')}>
            <UserX className="h-3.5 w-3.5" /> No-show
          </button>
        </>
      )}
      {(role === 'PATIENT' || role === 'ADMIN') && canChange && (
        <>
          <Link to={`/appointments/${appt.id}/reschedule`} className="btn-secondary btn-sm">Reschedule</Link>
          <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => onAction(appt, 'CANCEL')}>Cancel</button>
        </>
      )}
      {appt.status === 'COMPLETED' && role === 'DOCTOR' && !appt.prescriptionId && (
        <Link to={`/appointments/${appt.id}/prescription`} className="btn-primary btn-sm">
          <ClipboardList className="h-3.5 w-3.5" /> Write Rx
        </Link>
      )}
      {appt.prescriptionId && (
        <Link to={`/prescriptions/${appt.prescriptionId}`} className="btn-secondary btn-sm">
          <ClipboardList className="h-3.5 w-3.5" /> View Rx
        </Link>
      )}
      {role === 'PATIENT' && appt.status === 'COMPLETED' && !appt.review && (
        <button type="button" className="btn-ghost btn-sm text-amber-600" onClick={() => onReview(appt)}>
          <Star className="h-3.5 w-3.5" /> Rate
        </button>
      )}
    </div>
  );
}

export default function Appointments() {
  const { user } = useAuth();
  const role = user.role;
  const [params, setParams] = useSearchParams();
  const scope = params.get('scope') ?? (role === 'PATIENT' ? 'upcoming' : 'all');
  const status = params.get('status') ?? '';
  const date = params.get('date') ?? '';
  const page = Number(params.get('page') ?? 1);
  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q);
  const [pending, setPending] = useState(null); // { appt, action }
  const [busy, setBusy] = useState(false);
  const [reviewing, setReviewing] = useState(null);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  const { data, loading, error, reload } = useFetch('/appointments', {
    scope,
    page,
    ...(status && { status }),
    ...(date && { date }),
    ...(debouncedQ && { q: debouncedQ }),
  });

  const runAction = async () => {
    const { appt, action } = pending;
    setBusy(true);
    try {
      if (action === 'CANCEL') await api.patch(`/appointments/${appt.id}/cancel`);
      else await api.patch(`/appointments/${appt.id}/status`, { status: action });
      toast.success(action === 'CANCEL' ? 'Appointment cancelled' : action === 'COMPLETED' ? 'Visit marked complete' : 'Marked as no-show');
      setPending(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmCopy = {
    CANCEL: ['Cancel appointment?', 'The slot will be released for other patients.', 'Cancel appointment'],
    COMPLETED: ['Mark visit as complete?', 'You can write the prescription right after.', 'Mark complete'],
    NO_SHOW: ['Mark as no-show?', 'The patient did not turn up for this appointment.', 'Mark no-show'],
  }[pending?.action] ?? [];

  return (
    <>
      <PageHeader
        title={role === 'PATIENT' ? 'My appointments' : role === 'DOCTOR' ? 'My appointments' : 'All appointments'}
        subtitle={role === 'ADMIN' ? 'Search, reschedule or cancel any appointment' : undefined}
        actions={role === 'PATIENT' && <Link to="/doctors" className="btn-primary">Book appointment</Link>}
      />

      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <FilterChips options={SCOPES} value={scope} onChange={(v) => set('scope', v)} />
          <div className="flex flex-col gap-2 sm:flex-row">
            <SearchInput value={q} onChange={setQ} placeholder={role === 'PATIENT' ? 'Search doctor or reason…' : 'Search patient, doctor or reason…'} className="sm:w-64" />
            <select className="input sm:w-40" value={status} onChange={(e) => set('status', e.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="NO_SHOW">No-show</option>
            </select>
            {role !== 'PATIENT' && <input type="date" className="input sm:w-44" value={date} onChange={(e) => set('date', e.target.value)} aria-label="Filter by date" />}
          </div>
        </div>

        <AsyncBlock
          loading={loading}
          error={error}
          data={data}
          onRetry={reload}
          isEmpty={(d) => d.items.length === 0}
          empty={
            <EmptyState
              icon={CalendarDays}
              title="No appointments found"
              message={scope === 'upcoming' ? 'You have no upcoming appointments.' : 'Try changing the filters.'}
              action={role === 'PATIENT' && <Link to="/doctors" className="btn-primary btn-sm">Find a doctor</Link>}
            />
          }
        >
          {(d) => (
            <>
              <ul className={`divide-y divide-slate-100 ${loading ? 'opacity-60' : ''}`}>
                {d.items.map((a) => {
                  const person = role === 'PATIENT' ? a.doctor : a.patient;
                  return (
                    <li key={a.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-start gap-3">
                        <Avatar name={person.name} size="h-10 w-10 text-xs" />
                        <div className="min-w-0">
                          <p className="font-semibold text-ink-900">
                            {person.name}
                            {role === 'ADMIN' && <span className="font-normal text-slate-500"> with {a.doctor.name}</span>}
                          </p>
                          <p className="text-sm text-slate-500">
                            {fmtDate(a.date)} · {fmtTime(a.time)}
                            {role !== 'DOCTOR' && <> · {a.doctor.specialization}</>}
                          </p>
                          <p className="truncate text-xs text-slate-400">#{a.id} · {a.reason}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 md:justify-end">
                        <StatusBadge status={a.status} />
                        <Actions appt={a} role={role} onAction={(appt, action) => setPending({ appt, action })} onReview={setReviewing} />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Pagination pagination={d.pagination} onPage={(p) => set('page', p)} />
            </>
          )}
        </AsyncBlock>
      </div>

      <ConfirmDialog
        open={Boolean(pending)}
        title={confirmCopy[0]}
        message={confirmCopy[1]}
        confirmLabel={confirmCopy[2]}
        danger={pending?.action === 'CANCEL'}
        busy={busy}
        onConfirm={runAction}
        onClose={() => setPending(null)}
      />
      {reviewing && (
        <ReviewModal
          appointment={reviewing}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null);
            reload();
          }}
        />
      )}
    </>
  );
}
