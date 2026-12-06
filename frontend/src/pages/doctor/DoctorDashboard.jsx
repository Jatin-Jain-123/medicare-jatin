import { CalendarClock, CircleCheck, ClipboardList, Clock, Users, UserX } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import { Avatar, StatusBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState, Skeleton } from '../../components/ui/Feedback';
import { PageHeader, StatCard } from '../../components/ui/Layout';
import { ConfirmDialog } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, fmtTime, localDateStr, relativeDay, titleCase } from '../../utils/format';

function QueueRow({ appt, onOutcome }) {
  const navigate = useNavigate();
  const p = appt.patient;
  const openRx = () => navigate(appt.prescriptionId ? `/prescriptions/${appt.prescriptionId}` : `/appointments/${appt.id}/prescription`);
  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" className="flex items-center gap-3 text-left" onClick={appt.status === 'COMPLETED' ? openRx : undefined}>
        <div className="w-16 shrink-0 text-center">
          <p className="text-sm font-bold text-ink-900">{fmtTime(appt.time)}</p>
        </div>
        <Avatar name={p.name} size="h-10 w-10 text-xs" />
        <div className="min-w-0">
          <p className="font-semibold text-ink-900">{p.name}</p>
          <p className="text-xs text-slate-500">
            {[p.age && `${p.age} yrs`, p.gender && titleCase(p.gender), p.bloodGroup].filter(Boolean).join(' · ')} · {appt.reason}
          </p>
          {p.allergies && <p className="text-xs font-semibold text-rose-600">Allergies: {p.allergies}</p>}
        </div>
      </button>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <StatusBadge status={appt.status} label={appt.status === 'CONFIRMED' ? 'Waiting' : undefined} />
        {appt.status === 'CONFIRMED' && (
          <>
            <button type="button" className="btn-primary btn-sm" onClick={() => onOutcome(appt, 'COMPLETED')}>
              <CircleCheck className="h-3.5 w-3.5" /> Complete
            </button>
            <button type="button" className="btn-secondary btn-sm" onClick={() => onOutcome(appt, 'NO_SHOW')}>
              <UserX className="h-3.5 w-3.5" /> No-show
            </button>
          </>
        )}
        {appt.status === 'COMPLETED' && (
          <button type="button" className={appt.prescriptionId ? 'btn-secondary btn-sm' : 'btn-primary btn-sm'} onClick={openRx}>
            <ClipboardList className="h-3.5 w-3.5" /> {appt.prescriptionId ? 'View Rx' : 'Write prescription'}
          </button>
        )}
      </div>
    </li>
  );
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch('/dashboard/doctor');
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  const confirmOutcome = async () => {
    setBusy(true);
    try {
      await api.patch(`/appointments/${pending.appt.id}/status`, { status: pending.status });
      const completed = pending.status === 'COMPLETED';
      toast.success(completed ? 'Visit completed — write the prescription now' : 'Marked as no-show');
      const apptId = pending.appt.id;
      setPending(null);
      if (completed) navigate(`/appointments/${apptId}/prescription`);
      else reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={`Welcome, ${user.name}`} subtitle={`Today’s patients · ${fmtDate(localDateStr())}`} actions={<Link to="/appointments" className="btn-secondary">All appointments</Link>} />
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
              <StatCard label="Today’s appointments" value={d.stats.todayTotal} hint={`${d.stats.todayPending} waiting`} icon={CalendarClock} />
              <StatCard label="Completed today" value={d.stats.todayCompleted} hint={`${d.stats.awaitingPrescription} awaiting prescription`} icon={CircleCheck} tone="emerald" />
              <StatCard label="My patients" value={d.stats.totalPatients} hint={`${d.stats.completedThisMonth} visits this month`} icon={Users} tone="sky" />
              <StatCard label="Prescriptions written" value={d.stats.prescriptionsWritten} hint={`${d.stats.upcomingWeek} bookings next 7 days`} icon={ClipboardList} tone="violet" />
            </div>

            <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
              <section className="card">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <h2 className="font-semibold text-ink-900">Today’s queue</h2>
                    <p className="text-xs text-slate-500">{d.queue.total} appointments · {d.queue.pending} pending · in slot order</p>
                  </div>
                </div>
                {d.queue.items.length === 0 ? (
                  <EmptyState icon={Clock} title="No appointments today" message="Enjoy the quiet — upcoming bookings are listed on the right." />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {d.queue.items.map((a) => (
                      <QueueRow key={a.id} appt={a} onOutcome={(appt, status) => setPending({ appt, status })} />
                    ))}
                  </ul>
                )}
              </section>

              <section className="card h-fit">
                <h2 className="border-b border-slate-100 px-5 py-4 font-semibold text-ink-900">Upcoming</h2>
                {d.upcoming.length === 0 ? (
                  <EmptyState title="Nothing scheduled" />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {d.upcoming.map((a) => (
                      <li key={a.id} className="flex items-center justify-between px-5 py-3 text-sm">
                        <div>
                          <p className="font-medium text-slate-800">{a.patient.name}</p>
                          <p className="text-xs text-slate-500">{a.reason}</p>
                        </div>
                        <p className="text-right text-xs font-semibold text-slate-600">
                          {relativeDay(a.date)}
                          <br />
                          {fmtTime(a.time)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        )}
      </AsyncBlock>

      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.status === 'COMPLETED' ? `Complete visit for ${pending?.appt.patient.name}?` : `Mark ${pending?.appt.patient.name} as no-show?`}
        message={pending?.status === 'COMPLETED' ? 'You will be taken to the prescription editor next.' : 'Use this when the patient did not turn up.'}
        confirmLabel={pending?.status === 'COMPLETED' ? 'Complete & write Rx' : 'Mark no-show'}
        busy={busy}
        onConfirm={confirmOutcome}
        onClose={() => setPending(null)}
      />
    </>
  );
}
