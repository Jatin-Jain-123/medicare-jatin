import { ArrowLeft, BadgeCheck, CalendarClock, Clock, GraduationCap, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Avatar, Stars } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState } from '../../components/ui/Feedback';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, fmtTime, money, relativeDay } from '../../utils/format';

export default function DoctorProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(`/doctors/${id}`);

  return (
    <>
      <Link to="/doctors" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Back to doctors
      </Link>
      <AsyncBlock loading={loading} error={error} data={data} onRetry={reload}>
        {(d) => (
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6">
              <section className="card p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <Avatar name={d.name} size="h-20 w-20 text-2xl" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-bold text-ink-900">{d.name}</h1>
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                        <BadgeCheck className="h-3.5 w-3.5" /> Verified
                      </span>
                      {!d.isAvailable && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">Unlisted</span>}
                    </div>
                    <p className="font-medium text-brand-700">{d.specialization}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                      <span>{d.experienceYears} years experience</span>
                      <Stars rating={d.rating} count={d.reviewCount} />
                      <span>{d.patientsServed} visits completed</span>
                    </p>
                  </div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="flex gap-3 rounded-xl bg-slate-50 p-4">
                    <GraduationCap className="h-5 w-5 shrink-0 text-brand-700" />
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Qualifications</p>
                      <p className="text-sm text-slate-700">{d.qualifications}</p>
                    </div>
                  </div>
                  <div className="flex gap-3 rounded-xl bg-slate-50 p-4">
                    <Clock className="h-5 w-5 shrink-0 text-brand-700" />
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase">Timings</p>
                      <p className="text-sm text-slate-700">{d.timingsLabel}</p>
                    </div>
                  </div>
                </div>
                {d.bio && (
                  <div className="mt-6">
                    <h2 className="mb-1 font-semibold text-ink-900">About</h2>
                    <p className="text-sm leading-relaxed text-slate-600">{d.bio}</p>
                  </div>
                )}
              </section>

              <section className="card p-6">
                <h2 className="mb-4 flex items-center gap-2 font-semibold text-ink-900">
                  <Star className="h-4 w-4 text-amber-500" /> Patient reviews
                </h2>
                {d.reviews.length === 0 ? (
                  <EmptyState title="No reviews yet" message="Reviews appear after patients complete a visit." />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {d.reviews.map((r) => (
                      <li key={r.id} className="py-3">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-slate-700">{r.patientName}</p>
                          <span className="text-xs text-slate-400">{fmtDate(r.createdAt)}</span>
                        </div>
                        <div className="my-1 flex">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star key={n} className={`h-3.5 w-3.5 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                          ))}
                        </div>
                        {r.comment && <p className="text-sm text-slate-600">{r.comment}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <aside className="card h-fit p-6 lg:sticky lg:top-20">
              <p className="text-sm text-slate-500">Consultation fee</p>
              <p className="text-3xl font-bold text-ink-900">{money(d.consultationFee)}</p>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                <CalendarClock className="h-4 w-4" />
                {d.nextSlot ? `Next slot: ${relativeDay(d.nextSlot.date)}, ${fmtTime(d.nextSlot.time)}` : 'No free slots in the next 14 days'}
              </div>
              {user.role === 'PATIENT' && (
                <Link to={`/doctors/${d.id}/book`} className="btn-primary mt-4 w-full py-2.5">
                  Book appointment
                </Link>
              )}
            </aside>
          </div>
        )}
      </AsyncBlock>
    </>
  );
}
