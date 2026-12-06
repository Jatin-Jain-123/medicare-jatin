import { ArrowLeft, CalendarCheck, CircleCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import BookingCalendar from '../../components/BookingCalendar';
import { Avatar, Stars } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { addDaysStr, fmtDate, fmtTime, localDateStr, money } from '../../utils/format';

const monthOf = (dateStr) => dateStr.slice(0, 7);

function Steps({ current }) {
  const steps = ['Doctor', 'Date & slot', 'Confirm'];
  return (
    <ol className="mb-6 flex items-center gap-2 text-xs font-semibold">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={`flex h-6 w-6 items-center justify-center rounded-full ${i <= current ? 'bg-brand-700 text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</span>
          <span className={i <= current ? 'text-ink-900' : 'text-slate-400'}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-slate-300" />}
        </li>
      ))}
    </ol>
  );
}

function SlotGrid({ slotsState, selected, onSelect }) {
  const { data, loading, error, reload } = slotsState;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading && !data) {
    return (
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    );
  }
  if (!data) return null;
  if (!data.isWorkingDay) return <EmptyState title="Doctor is off on this day" message="Please pick another date." />;
  if (!data.slots.some((s) => s.status === 'available')) return <EmptyState title="No free slots" message="All slots are booked or have passed. Pick another date." />;
  return (
    <div className={`grid grid-cols-2 gap-2 sm:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
      {data.slots.map((s) => {
        const isSel = s.time === selected;
        const disabled = s.status !== 'available';
        return (
          <button
            key={s.time}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(s.time)}
            className={`rounded-xl border px-2 py-2.5 text-sm font-semibold transition ${
              isSel
                ? 'border-brand-700 bg-brand-700 text-white'
                : disabled
                  ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                  : 'border-brand-600 text-brand-700 hover:bg-brand-50'
            }`}
          >
            {fmtTime(s.time)}
            {s.status === 'booked' && <span className="block text-[10px] font-medium">Booked</span>}
            {s.status === 'past' && <span className="block text-[10px] font-medium">Passed</span>}
          </button>
        );
      })}
    </div>
  );
}

/**
 * mode="book": /doctors/:id/book — patient books a new appointment.
 * mode="reschedule": /appointments/:id/reschedule — patient/admin moves an existing one.
 */
export default function BookAppointment({ mode }) {
  const params = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isReschedule = mode === 'reschedule';

  const apptState = useFetch(isReschedule ? `/appointments/${params.id}` : null);
  const doctorId = isReschedule ? apptState.data?.doctor.id : params.id;
  const doctorState = useFetch(doctorId ? `/doctors/${doctorId}` : null);
  const excludeAppointmentId = isReschedule ? params.id : undefined;

  const today = localDateStr();
  const [month, setMonth] = useState(monthOf(today));
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const availability = useFetch(doctorId ? `/doctors/${doctorId}/availability` : null, { month, excludeAppointmentId });
  const slotsState = useFetch(doctorId && date ? `/doctors/${doctorId}/slots` : null, { date, excludeAppointmentId });

  // Preselect the first available day of the month shown.
  const firstAvailable = useMemo(() => availability.data?.days.find((d) => d.status === 'available')?.date, [availability.data]);
  useEffect(() => {
    if (!date && firstAvailable) setDate(firstAvailable);
  }, [firstAvailable, date]);

  const doctor = doctorState.data;
  const pickDate = (d) => {
    setDate(d);
    setTime(null);
  };

  const submit = async () => {
    if (!isReschedule && reason.trim().length < 3) {
      setReasonError('Please describe your reason or symptoms (min 3 characters)');
      return;
    }
    setSubmitting(true);
    try {
      const res = isReschedule
        ? await api.patch(`/appointments/${params.id}/reschedule`, { date, time })
        : await api.post('/appointments', { doctorId: Number(doctorId), date, time, reason: reason.trim() });
      setConfirmed(res.data);
      toast.success(isReschedule ? 'Appointment rescheduled' : 'Appointment booked!');
    } catch (err) {
      toast.error(errorMessage(err));
      if (err.response?.status === 409) {
        // Someone else took the slot — refresh the live board.
        setTime(null);
        slotsState.reload();
        availability.reload();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <CircleCheck className="mx-auto h-14 w-14 text-emerald-500" />
        <h1 className="mt-4 text-2xl font-bold text-ink-900">{isReschedule ? 'Appointment rescheduled' : 'Appointment confirmed'}</h1>
        <p className="mt-1 text-sm text-slate-500">Appointment ID <span className="font-semibold text-slate-700">#{confirmed.id}</span></p>
        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left text-sm">
          <p><span className="text-slate-500">Doctor:</span> <span className="font-semibold">{confirmed.doctor.name}</span> ({confirmed.doctor.specialization})</p>
          <p className="mt-1"><span className="text-slate-500">When:</span> <span className="font-semibold">{fmtDate(confirmed.date)}, {fmtTime(confirmed.time)}</span></p>
          <p className="mt-1"><span className="text-slate-500">Patient:</span> {confirmed.patient.name}</p>
          <p className="mt-1"><span className="text-slate-500">Fee (pay at clinic):</span> {money(confirmed.doctor.consultationFee)}</p>
        </div>
        <p className="mt-3 text-xs text-slate-400">A confirmation &amp; reminder would be sent by SMS/email (simulated).</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/appointments" className="btn-primary">My appointments</Link>
          <Link to="/dashboard" className="btn-secondary">Dashboard</Link>
        </div>
      </div>
    );
  }

  const loadError = apptState.error || doctorState.error;
  return (
    <>
      <button type="button" onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      {loadError ? (
        <div className="card"><ErrorState message={loadError} /></div>
      ) : (
        <AsyncBlock loading={doctorState.loading || apptState.loading} data={doctor} error={null}>
          {(d) => (
            <>
              <div className="mb-4 flex flex-col gap-1">
                <h1 className="text-2xl font-bold text-ink-900">
                  {isReschedule ? 'Reschedule appointment' : 'Book appointment'} — {d.name}
                </h1>
                <p className="text-sm text-slate-500">Available slots are fetched live from the server; booked slots are disabled.</p>
              </div>
              <Steps current={time ? 2 : 1} />

              {isReschedule && apptState.data && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  Currently booked for <strong>{fmtDate(apptState.data.date)} at {fmtTime(apptState.data.time)}</strong>
                  {user.role === 'ADMIN' && <> · Patient: <strong>{apptState.data.patient.name}</strong></>}
                </div>
              )}

              <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                <section className="card p-5">
                  <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                    <Avatar name={d.name} />
                    <div>
                      <p className="font-semibold text-ink-900">{d.name}</p>
                      <p className="text-xs text-slate-500">{d.specialization} · <Stars rating={d.rating} /> · {money(d.consultationFee)}</p>
                      <p className="text-xs text-slate-400">{d.timingsLabel}</p>
                    </div>
                  </div>
                  <BookingCalendar
                    month={month}
                    onMonthChange={setMonth}
                    days={availability.data?.days}
                    loading={availability.loading}
                    selected={date}
                    onSelect={pickDate}
                    minMonth={monthOf(today)}
                    maxMonth={monthOf(addDaysStr(today, 60))}
                  />
                </section>

                <section className="card flex flex-col p-5">
                  <h2 className="mb-3 font-semibold text-ink-900">{date ? `Available slots — ${fmtDate(date)}` : 'Pick a date'}</h2>
                  {date ? <SlotGrid slotsState={slotsState} selected={time} onSelect={setTime} /> : <EmptyState icon={CalendarCheck} title="Select a date on the calendar" />}

                  {!isReschedule && (
                    <div className="mt-5">
                      <label className="label" htmlFor="reason">Reason for visit</label>
                      <textarea
                        id="reason"
                        rows={3}
                        className={`input ${reasonError ? 'input-error' : ''}`}
                        placeholder="e.g. Chest pain since 2 days…"
                        value={reason}
                        maxLength={500}
                        onChange={(e) => {
                          setReason(e.target.value);
                          setReasonError('');
                        }}
                      />
                      {reasonError && <p className="field-error">{reasonError}</p>}
                    </div>
                  )}
                </section>
              </div>

              <div className="sticky bottom-4 mt-6 flex flex-col gap-3 rounded-2xl bg-ink-900 p-4 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm">
                  <p className="font-semibold">
                    Summary: {d.name} · {date ? fmtDate(date, { year: undefined }) : '—'}, {time ? fmtTime(time) : 'no slot selected'} · {money(d.consultationFee)}
                  </p>
                  <p className="text-xs text-slate-400">The server re-checks the slot on confirm — double-booking is impossible.</p>
                </div>
                <button type="button" className="btn bg-brand-500 px-6 text-white hover:bg-brand-600" disabled={!date || !time || submitting} onClick={submit}>
                  {submitting ? 'Confirming…' : isReschedule ? 'Confirm reschedule →' : 'Confirm booking →'}
                </button>
              </div>
            </>
          )}
        </AsyncBlock>
      )}
    </>
  );
}
