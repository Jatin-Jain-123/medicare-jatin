import { ArrowLeft, Pencil, Printer, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { StatusBadge, StockBadge } from '../../components/ui/Badges';
import { AsyncBlock } from '../../components/ui/Feedback';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, fmtDateTime, fmtTime, money, titleCase } from '../../utils/format';

export default function PrescriptionView() {
  const { id } = useParams();
  const { user } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(`/prescriptions/${id}`);

  /** Adds every orderable medicine of this Rx to the cart (quantity capped by live stock). */
  const orderMedicines = (rx) => {
    const orderable = rx.items.filter((i) => i.medicine.isOrderable);
    const skipped = rx.items.filter((i) => !i.medicine.isOrderable);
    if (!orderable.length) {
      toast.error('None of these medicines are currently available');
      return;
    }
    orderable.forEach((i) => cart.add(i.medicine, i.quantity));
    cart.setPrescriptionId(rx.id);
    if (skipped.length) toast(`Skipped (unavailable): ${skipped.map((i) => i.medicine.name).join(', ')}`, { icon: '⚠️' });
    toast.success(`${orderable.length} medicine(s) added to cart`);
    navigate('/pharmacy?cart=1');
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        {data && (
          <div className="flex flex-wrap gap-2">
            {(user.role === 'DOCTOR' || user.role === 'ADMIN') && (
              <Link to={`/appointments/${data.appointmentId}/prescription`} className="btn-secondary">
                <Pencil className="h-4 w-4" /> Edit
              </Link>
            )}
            {user.role === 'PATIENT' && (
              <button type="button" className="btn-secondary" onClick={() => orderMedicines(data)}>
                <ShoppingCart className="h-4 w-4" /> Order medicines
              </button>
            )}
            <button type="button" className="btn-primary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Download / Print PDF
            </button>
          </div>
        )}
      </div>

      <AsyncBlock loading={loading} error={error} data={data} onRetry={reload}>
        {(rx) => (
          <article className="card mx-auto max-w-4xl p-6 sm:p-10 print:border-0 print:shadow-none">
            <header className="flex flex-col justify-between gap-4 border-b-2 border-brand-700 pb-5 sm:flex-row">
              <div>
                <p className="text-xl font-bold text-brand-700">+ MediCare Hospital</p>
                <p className="mt-2 text-lg font-semibold text-ink-900">{rx.doctor.name}</p>
                <p className="text-sm text-slate-600">{rx.doctor.qualifications}</p>
                <p className="text-sm text-slate-600">{rx.doctor.specialization}</p>
              </div>
              <div className="text-sm sm:text-right">
                <p className="font-semibold text-ink-900">RX-{String(rx.id).padStart(4, '0')}</p>
                <p className="text-slate-600">Visit: {fmtDate(rx.visit.date)}, {fmtTime(rx.visit.time)}</p>
                <p className="text-slate-500">Issued: {fmtDateTime(rx.createdAt)}</p>
              </div>
            </header>

            <section className="grid gap-3 border-b border-slate-200 py-4 text-sm sm:grid-cols-4">
              <p><span className="text-slate-500">Patient:</span> <span className="font-semibold">{rx.patient.name}</span></p>
              <p><span className="text-slate-500">Age/Sex:</span> {rx.patient.age ?? '—'} / {rx.patient.gender ? titleCase(rx.patient.gender) : '—'}</p>
              <p><span className="text-slate-500">Blood group:</span> {rx.patient.bloodGroup ?? '—'}</p>
              <p><span className="text-slate-500">Allergies:</span> <span className={rx.patient.allergies ? 'font-semibold text-rose-600' : ''}>{rx.patient.allergies || 'None'}</span></p>
              <p className="sm:col-span-4"><span className="text-slate-500">Complaint:</span> {rx.visit.reason}</p>
              {rx.diagnosis && <p className="sm:col-span-4"><span className="text-slate-500">Diagnosis:</span> <span className="font-semibold">{rx.diagnosis}</span></p>}
            </section>

            <section className="py-5">
              <p className="mb-3 font-serif text-3xl font-bold text-brand-700 italic">℞</p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Medicine</th><th>Dose</th><th>Frequency</th><th>Duration</th><th>Qty</th><th className="print:hidden">Availability</th></tr>
                  </thead>
                  <tbody>
                    {rx.items.map((i) => (
                      <tr key={i.id}>
                        <td className="font-semibold">{i.medicine.name}<span className="block text-xs font-normal text-slate-500">{i.medicine.category}</span></td>
                        <td>{i.dose}</td>
                        <td>{i.frequency}</td>
                        <td>{i.duration}</td>
                        <td>{i.quantity}</td>
                        <td className="print:hidden"><StockBadge medicine={i.medicine} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {rx.notes && (
              <section className="rounded-xl bg-slate-50 p-4 text-sm print:bg-white print:p-0">
                <p className="font-semibold text-ink-900">Advice</p>
                <p className="mt-1 text-slate-700">{rx.notes}</p>
              </section>
            )}

            {rx.labTests.length > 0 && (
              <section className="mt-4 text-sm">
                <p className="font-semibold text-ink-900">Investigations advised</p>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {rx.labTests.map((t) => (
                    <li key={t.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1">
                      {t.name} <span className="print:hidden"><StatusBadge status={t.status} /></span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {rx.orders.length > 0 && (
              <section className="mt-4 text-sm print:hidden">
                <p className="font-semibold text-ink-900">Pharmacy orders from this prescription</p>
                <ul className="mt-1 space-y-1">
                  {rx.orders.map((o) => (
                    <li key={o.id} className="flex items-center gap-2">
                      Order #{o.id} · {money(o.totalAmount)} · <StatusBadge status={o.status} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <footer className="mt-10 flex items-end justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
              <p>Digitally generated by MediCare. Valid without signature for demo purposes.</p>
              <p className="text-right">
                <span className="block font-serif text-base text-ink-900 italic">{rx.doctor.name}</span>
                Doctor signature &amp; digital seal
              </p>
            </footer>
          </article>
        )}
      </AsyncBlock>
    </>
  );
}
