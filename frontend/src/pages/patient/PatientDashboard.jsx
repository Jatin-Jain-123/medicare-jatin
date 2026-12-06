import { Bell, CalendarDays, ClipboardList, Download, FlaskConical, IndianRupee, Pill, Plus, Stethoscope } from 'lucide-react';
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
import { fmtShortDate, fmtTime, money, relativeDay } from '../../utils/format';

function Notifications({ items }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" className="btn-secondary relative" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Bell className="h-4 w-4" /> {items.length} notification{items.length === 1 ? '' : 's'}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
          {items.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">You’re all caught up.</p>
          ) : (
            items.map((n, i) => (
              <Link key={i} to={n.link} className="block rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                {n.message}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const QUICK_ACTIONS = [
  { to: '/doctors', label: 'Book Appointment', icon: Plus },
  { to: '/pharmacy', label: 'Order Medicine', icon: Pill },
  { to: '/lab-tests?book=1', label: 'Book Lab Test', icon: FlaskConical },
  { to: '/lab-tests?status=REPORT_READY', label: 'Download Report', icon: Download },
];

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch('/dashboard/patient');
  const [cancelling, setCancelling] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const cancelNext = async () => {
    setCancelling(true);
    try {
      await api.patch(`/appointments/${data.nextAppointment.id}/cancel`);
      toast.success('Appointment cancelled');
      setConfirmOpen(false);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <PageHeader
        title={`Namaste, ${user.name.split(' ')[0]}`}
        subtitle="Here’s your health summary for today"
        actions={data && <Notifications items={data.notifications} />}
      />
      <AsyncBlock
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        skeleton={
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        }
      >
        {(d) => (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Upcoming" value={d.stats.upcomingAppointments} hint="appointments" icon={CalendarDays} />
              <StatCard label="Prescriptions" value={d.stats.activePrescriptions} hint="active (last 30 days)" icon={ClipboardList} tone="sky" />
              <StatCard label="Lab reports" value={d.stats.labReportsReady} hint="ready to download" icon={FlaskConical} tone="violet" />
              <StatCard label="Medicines" value={money(d.stats.medicineSpendThisMonth)} hint="spent this month" icon={IndianRupee} tone="amber" />
            </div>

            <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
              <section className="card p-5">
                <h2 className="mb-4 font-semibold text-ink-900">Next appointment</h2>
                {d.nextAppointment ? (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar name={d.nextAppointment.doctor.name} size="h-12 w-12" />
                      <div>
                        <p className="font-semibold text-ink-900">{d.nextAppointment.doctor.name}</p>
                        <p className="text-sm text-slate-500">
                          {d.nextAppointment.doctor.specialization} · {fmtTime(d.nextAppointment.time)}, {relativeDay(d.nextAppointment.date)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">#{d.nextAppointment.id} · {d.nextAppointment.reason}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link to="/appointments" className="btn-primary btn-sm">View details</Link>
                      <Link to={`/appointments/${d.nextAppointment.id}/reschedule`} className="btn-secondary btn-sm">Reschedule</Link>
                      <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => setConfirmOpen(true)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <EmptyState
                    icon={Stethoscope}
                    title="No upcoming appointments"
                    message="Find a doctor and book a slot in a few clicks."
                    action={<Link to="/doctors" className="btn-primary btn-sm">Find a doctor</Link>}
                  />
                )}
              </section>

              <section className="rounded-2xl bg-brand-700 p-5 text-white shadow-sm">
                <h2 className="mb-4 font-semibold">Quick actions</h2>
                <div className="grid grid-cols-2 gap-3">
                  {QUICK_ACTIONS.map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-semibold text-brand-800 hover:bg-brand-50 sm:text-sm">
                      <Icon className="h-4 w-4 shrink-0" /> {label}
                    </Link>
                  ))}
                </div>
              </section>
            </div>

            <section className="card">
              <div className="flex items-center justify-between px-5 pt-5">
                <h2 className="font-semibold text-ink-900">Recent visits &amp; prescriptions</h2>
                <Link to="/appointments" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
              </div>
              {d.recentVisits.length === 0 ? (
                <EmptyState title="No visits yet" message="Your completed and past appointments will appear here." />
              ) : (
                <div className="table-wrap mt-2">
                  <table className="table">
                    <thead>
                      <tr><th>Date</th><th>Doctor</th><th>Reason</th><th>Status</th><th /></tr>
                    </thead>
                    <tbody>
                      {d.recentVisits.map((a) => (
                        <tr
                          key={a.id}
                          className="cursor-pointer hover:bg-slate-50"
                          onClick={() => navigate(a.prescriptionId ? `/prescriptions/${a.prescriptionId}` : '/appointments?scope=past')}
                        >
                          <td className="whitespace-nowrap">{fmtShortDate(a.date)}</td>
                          <td className="whitespace-nowrap font-medium">{a.doctor.name}</td>
                          <td className="max-w-xs truncate text-slate-500">{a.reason}</td>
                          <td><StatusBadge status={a.status} /></td>
                          <td className="text-right text-xs font-semibold text-brand-700">{a.prescriptionId ? 'View Rx →' : ''}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </AsyncBlock>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel appointment?"
        message="The slot will be released for other patients. This cannot be undone."
        confirmLabel="Cancel appointment"
        danger
        busy={cancelling}
        onConfirm={cancelNext}
        onClose={() => setConfirmOpen(false)}
      />
    </>
  );
}
