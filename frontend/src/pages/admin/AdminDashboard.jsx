import { CalendarDays, Download, IndianRupee, RefreshCw, Stethoscope, Users } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { downloadFile } from '../../api/client';
import { StatusBadge, StockBadge } from '../../components/ui/Badges';
import { AsyncBlock, Skeleton } from '../../components/ui/Feedback';
import { PageHeader, StatCard } from '../../components/ui/Layout';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, fmtShortDate, fmtTime, money, moneyCompact } from '../../utils/format';

// Validated categorical palette (dataviz reference, light mode) — fixed order, never cycled.
const SERIES = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4'];
const OTHER = '#9ca3af';
const BRAND = '#0f766e';
const AXIS = { fontSize: 12, fill: '#64748b' };

/** Donut shows the top 5 departments; the rest fold into "Other" (no generated 6th hue). */
function foldDepartments(rows) {
  const top = rows.slice(0, 5).map((r, i) => ({ ...r, color: SERIES[i] }));
  const rest = rows.slice(5).reduce((s, r) => s + r.value, 0);
  return rest ? [...top, { name: 'Other', value: rest, color: OTHER }] : top;
}

function ChartTooltip({ active, payload, label, formatter = (v) => v }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-1 font-semibold text-slate-700">{label}</p>}
      {payload.map((p) => (
        <p key={p.dataKey ?? p.name} className="flex items-center gap-2 text-slate-600">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.color ?? p.payload?.color }} />
          {p.name}: <span className="font-semibold text-slate-800">{formatter(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

function ExportMenu() {
  const [open, setOpen] = useState(false);
  const exportCsv = async (type) => {
    setOpen(false);
    try {
      await downloadFile(`/admin/export?type=${type}`, `medicare-${type}.csv`);
      toast.success(`${type} exported`);
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <div className="relative">
      <button type="button" className="btn-primary" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Download className="h-4 w-4" /> Export report
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {['appointments', 'patients', 'doctors', 'orders'].map((t) => (
            <button key={t} type="button" className="block w-full rounded-lg px-3 py-2 text-left text-sm capitalize hover:bg-slate-50" onClick={() => exportCsv(t)}>
              {t} (CSV)
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const { data, loading, error, reload } = useFetch('/dashboard/admin');

  return (
    <>
      <PageHeader
        title="Admin overview"
        subtitle="Hospital performance at a glance — live from the database"
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={reload} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <ExportMenu />
          </>
        }
      />
      <AsyncBlock
        loading={loading}
        error={error}
        data={data}
        onRetry={reload}
        skeleton={
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
            <Skeleton className="h-80 rounded-2xl" />
          </div>
        }
      >
        {(d) => {
          const departments = foldDepartments(d.charts.patientsByDepartment);
          const deptTotal = departments.reduce((s, r) => s + r.value, 0);
          return (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total patients" value={d.stats.totalPatients} hint={`+${d.stats.newPatientsThisWeek} this week`} icon={Users} />
                <StatCard label="Doctors" value={d.stats.doctors} hint={`${d.stats.departments} departments`} icon={Stethoscope} tone="sky" />
                <StatCard label="Today’s appointments" value={d.stats.todayAppointments} hint={`${d.stats.todayPending} pending · ${d.stats.totalAppointments} all-time`} icon={CalendarDays} tone="violet" />
                <StatCard
                  label="Revenue"
                  value={moneyCompact(d.stats.revenue)}
                  hint={`${moneyCompact(d.stats.revenueThisMonth)} this month`}
                  icon={IndianRupee}
                  tone="amber"
                />
              </div>

              <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
                <section className="card p-5">
                  <h2 className="font-semibold text-ink-900">Appointments — last 7 days</h2>
                  <p className="mb-4 text-xs text-slate-500">Booked appointments per day (excluding cancellations)</p>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={d.charts.appointmentsLast7Days} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                        <CartesianGrid vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="day" tick={AXIS} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ChartTooltip />} labelFormatter={(l) => l} />
                        <Bar dataKey="total" name="Appointments" fill={BRAND} radius={[4, 4, 0, 0]} maxBarSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                <section className="card p-5">
                  <h2 className="font-semibold text-ink-900">Patients by department</h2>
                  <p className="mb-2 text-xs text-slate-500">Unique patients per specialization</p>
                  <div className="flex flex-col items-center gap-6 sm:flex-row">
                    <div className="relative h-44 w-44 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={departments} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={2} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
                            {departments.map((r) => <Cell key={r.name} fill={r.color} />)}
                          </Pie>
                          <Tooltip content={<ChartTooltip formatter={(v) => `${v} patients`} />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-ink-900">{deptTotal}</span>
                        <span className="text-xs text-slate-500">patients</span>
                      </div>
                    </div>
                    <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
                      {departments.map((r) => (
                        <li key={r.name} className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2 text-slate-700">
                            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: r.color }} /> <span className="truncate">{r.name}</span>
                          </span>
                          <span className="shrink-0 text-slate-500">
                            {r.value} · {deptTotal ? Math.round((r.value / deptTotal) * 100) : 0}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              </div>

              <section className="card p-5">
                <h2 className="font-semibold text-ink-900">Revenue — last 7 days</h2>
                <p className="mb-4 text-xs text-slate-500">Completed consultation fees + pharmacy orders (excluding cancelled)</p>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={d.charts.revenueLast7Days} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="day" tick={AXIS} axisLine={false} tickLine={false} />
                      <YAxis tick={AXIS} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v >= 1000 ? `${v / 1000}k` : v}`} />
                      <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ChartTooltip formatter={money} />} />
                      <Legend iconType="square" wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="consultations" name="Consultations" stackId="rev" fill={SERIES[0]} stroke="#fff" strokeWidth={1} maxBarSize={40} />
                      <Bar dataKey="pharmacy" name="Pharmacy" stackId="rev" fill={SERIES[1]} stroke="#fff" strokeWidth={1} radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  All-time: consultations {money(d.stats.consultationRevenue)} · pharmacy {money(d.stats.pharmacyRevenue)}
                </p>
              </section>

              <div className="grid gap-6 xl:grid-cols-3">
                <section className="card xl:col-span-2">
                  <div className="flex items-center justify-between px-5 pt-5">
                    <h2 className="font-semibold text-ink-900">Latest appointments</h2>
                    <Link to="/appointments" className="text-sm font-semibold text-brand-700 hover:underline">View all →</Link>
                  </div>
                  <div className="table-wrap mt-2">
                    <table className="table">
                      <thead><tr><th>Patient</th><th>Doctor</th><th>When</th><th>Status</th></tr></thead>
                      <tbody>
                        {d.latestAppointments.map((a) => (
                          <tr key={a.id}>
                            <td className="font-medium whitespace-nowrap">{a.patient.name}</td>
                            <td className="whitespace-nowrap text-slate-600">{a.doctor.name}</td>
                            <td className="whitespace-nowrap text-slate-600">{fmtShortDate(a.date)}, {fmtTime(a.time)}</td>
                            <td><StatusBadge status={a.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <div className="space-y-6">
                  <section className="card p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="font-semibold text-ink-900">Low-stock medicines</h2>
                      <Link to="/medicines?stock=low" className="text-xs font-semibold text-brand-700 hover:underline">Manage</Link>
                    </div>
                    {d.lowStock.length === 0 ? (
                      <p className="text-sm text-slate-500">All medicines are well stocked.</p>
                    ) : (
                      <ul className="space-y-2">
                        {d.lowStock.map((m) => (
                          <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
                            <span className="truncate text-slate-700">{m.name}</span>
                            <StockBadge medicine={m} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                  <section className="card p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="font-semibold text-ink-900">Recent registrations</h2>
                      <Link to="/admin/patients" className="text-xs font-semibold text-brand-700 hover:underline">All patients</Link>
                    </div>
                    <ul className="space-y-2">
                      {d.recentRegistrations.map((p) => (
                        <li key={p.id} className="flex items-center justify-between text-sm">
                          <span className="text-slate-700">{p.name}</span>
                          <span className="text-xs text-slate-500">{fmtDate(p.createdAt, { weekday: undefined, year: undefined })}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            </div>
          );
        }}
      </AsyncBlock>
    </>
  );
}
