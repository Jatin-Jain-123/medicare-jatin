import { ArrowLeft, FlaskConical, Save, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage } from '../../api/client';
import MedicinePicker from '../../components/MedicinePicker';
import { StatusBadge, StockBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState, ErrorState } from '../../components/ui/Feedback';
import { PageHeader } from '../../components/ui/Layout';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, fmtTime, money, titleCase } from '../../utils/format';

const FREQUENCIES = ['Once daily', 'Twice daily', 'Thrice daily', 'Once at night', 'Every 6 hours', 'As needed (SOS)'];

/** Rough quantity suggestion: doses/day × days. */
function suggestQuantity(frequency, duration) {
  const perDay = { 'Once daily': 1, 'Twice daily': 2, 'Thrice daily': 3, 'Once at night': 1, 'Every 6 hours': 4 }[frequency];
  const days = Number.parseInt(duration, 10);
  return perDay && days ? perDay * days : null;
}

export default function WritePrescription() {
  const { id } = useParams();
  const navigate = useNavigate();
  const appt = useFetch(`/appointments/${id}`);
  const rxId = appt.data?.prescriptionId;
  const existing = useFetch(rxId ? `/prescriptions/${rxId}` : null);
  const labTests = useFetch('/lab-tests');
  const [saving, setSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({ defaultValues: { diagnosis: '', notes: '', items: [], labTestIds: [] } });
  const { fields, append, remove } = useFieldArray({ control, name: 'items', rules: { minLength: { value: 1, message: 'Add at least one medicine' } } });

  // Edit mode: load the saved prescription into the form.
  useEffect(() => {
    const rx = existing.data;
    if (!rx) return;
    reset({
      diagnosis: rx.diagnosis ?? '',
      notes: rx.notes ?? '',
      items: rx.items.map((i) => ({ medicine: i.medicine, dose: i.dose, frequency: i.frequency, duration: i.duration, quantity: i.quantity })),
      labTestIds: [],
    });
  }, [existing.data, reset]);

  const orderedTestNames = new Set((existing.data?.labTests ?? []).map((t) => t.name));

  const addMedicine = (medicine) => append({ medicine, dose: '1 tab', frequency: 'Twice daily', duration: '5 days', quantity: 10 });

  const autoQuantity = (index) => {
    const { frequency, duration } = getValues(`items.${index}`);
    const q = suggestQuantity(frequency, duration);
    if (q) setValue(`items.${index}.quantity`, q);
  };

  const onSubmit = async (values) => {
    if (values.items.length === 0) {
      toast.error('Add at least one medicine');
      return;
    }
    setSaving(true);
    const body = {
      diagnosis: values.diagnosis,
      notes: values.notes,
      items: values.items.map((i) => ({
        medicineId: i.medicine.id,
        dose: i.dose,
        frequency: i.frequency,
        duration: i.duration,
        quantity: Number(i.quantity),
      })),
      // A single registered checkbox yields a boolean in react-hook-form; normalise to an id array.
      labTestIds: (Array.isArray(values.labTestIds) ? values.labTestIds : []).map(Number),
    };
    try {
      const res = rxId ? await api.put(`/prescriptions/${rxId}`, body) : await api.post('/prescriptions', { ...body, appointmentId: Number(id) });
      toast.success(rxId ? 'Prescription updated' : 'Prescription saved');
      navigate(`/prescriptions/${res.data.id}`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const markComplete = async () => {
    try {
      await api.patch(`/appointments/${id}/status`, { status: 'COMPLETED' });
      toast.success('Visit marked complete');
      appt.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="h-4 w-4" /> Back to queue
      </Link>
      <AsyncBlock loading={appt.loading || existing.loading} error={appt.error || existing.error} data={appt.data && (!rxId || existing.data) ? appt.data : null} onRetry={appt.reload}>
        {(a) => (
          <>
            <PageHeader title={rxId ? 'Edit prescription' : 'Write prescription'} subtitle={`Visit #${a.id} · ${fmtDate(a.date)}, ${fmtTime(a.time)}`} />

            <div className="card mb-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <div><p className="text-xs text-slate-500 uppercase">Patient</p><p className="font-semibold text-ink-900">{a.patient.name}</p></div>
              <div><p className="text-xs text-slate-500 uppercase">Age / Sex / Blood</p><p className="font-medium">{a.patient.age ?? '—'} / {a.patient.gender ? titleCase(a.patient.gender) : '—'} / {a.patient.bloodGroup ?? '—'}</p></div>
              <div><p className="text-xs text-slate-500 uppercase">Reason</p><p className="font-medium">{a.reason}</p></div>
              <div>
                <p className="text-xs text-slate-500 uppercase">Allergies</p>
                <p className={`font-semibold ${a.patient.allergies ? 'text-rose-600' : 'text-slate-500'}`}>{a.patient.allergies || 'None recorded'}</p>
              </div>
            </div>

            {a.status !== 'COMPLETED' ? (
              <div className="card">
                <ErrorState message={`This appointment is ${a.status.toLowerCase()}. A prescription can only be written for a completed visit.`} />
                {a.status === 'CONFIRMED' && (
                  <div className="-mt-6 pb-8 text-center">
                    <button type="button" className="btn-primary" onClick={markComplete}>Mark visit complete</button>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 xl:grid-cols-[2fr_1fr]">
                <section className="card p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold text-ink-900">Rx — Medicines</h2>
                    <StatusBadge status="COMPLETED" label="Visit completed" />
                  </div>
                  <MedicinePicker onPick={addMedicine} excludeIds={fields.map((f) => f.medicine.id)} />

                  {fields.length === 0 ? (
                    <EmptyState title="No medicines added" message="Search the medicine master above to add the first medicine." />
                  ) : (
                    <div className="mt-4 space-y-3">
                      {fields.map((f, index) => (
                        <div key={f.id} className="rounded-xl border border-slate-200 p-3">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <p className="font-semibold text-slate-800">
                              {f.medicine.name} <span className="text-xs font-normal text-slate-500">{money(f.medicine.price)}</span>
                            </p>
                            <div className="flex items-center gap-2">
                              <StockBadge medicine={f.medicine} />
                              <button type="button" className="btn-ghost btn-sm text-rose-600" onClick={() => remove(index)} aria-label={`Remove ${f.medicine.name}`}>
                                <Trash className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                            <input className={`input ${errors.items?.[index]?.dose ? 'input-error' : ''}`} placeholder="Dose (1 tab)" {...register(`items.${index}.dose`, { required: true })} />
                            <select className="input" {...register(`items.${index}.frequency`, { required: true, onChange: () => autoQuantity(index) })}>
                              {[...new Set([...FREQUENCIES, f.frequency])].map((fr) => <option key={fr} value={fr}>{fr}</option>)}
                            </select>
                            <input className={`input ${errors.items?.[index]?.duration ? 'input-error' : ''}`} placeholder="Duration (5 days)" {...register(`items.${index}.duration`, { required: true, onChange: () => autoQuantity(index) })} />
                            <input type="number" min="1" className={`input ${errors.items?.[index]?.quantity ? 'input-error' : ''}`} placeholder="Qty" {...register(`items.${index}.quantity`, { required: true, min: 1 })} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 grid gap-4">
                    <div>
                      <label className="label" htmlFor="diagnosis">Diagnosis</label>
                      <input id="diagnosis" className="input" placeholder="e.g. Viral fever" maxLength={200} {...register('diagnosis')} />
                    </div>
                    <div>
                      <label className="label" htmlFor="notes">Advice</label>
                      <textarea id="notes" rows={3} className="input" placeholder="e.g. Drink warm water. Review after 3 days if fever persists." maxLength={2000} {...register('notes')} />
                    </div>
                  </div>
                </section>

                <aside className="space-y-6">
                  <section className="card p-5">
                    <h2 className="mb-1 flex items-center gap-2 font-semibold text-ink-900"><FlaskConical className="h-4 w-4 text-brand-700" /> Order lab tests</h2>
                    <p className="mb-3 text-xs text-slate-500">Selected tests are booked for the patient automatically.</p>
                    {labTests.data?.map((t) => (
                      <label key={t.id} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
                        <span className="flex items-center gap-2">
                          {orderedTestNames.has(t.name) ? (
                            <input type="checkbox" checked disabled className="accent-brand-700" />
                          ) : (
                            <input type="checkbox" value={t.id} className="accent-brand-700" {...register('labTestIds')} />
                          )}
                          {t.name}
                        </span>
                        <span className="text-xs text-slate-500">{orderedTestNames.has(t.name) ? 'Ordered' : money(t.price)}</span>
                      </label>
                    ))}
                  </section>
                  <button type="submit" className="btn-primary w-full py-3" disabled={saving}>
                    <Save className="h-4 w-4" /> {saving ? 'Saving…' : rxId ? 'Update prescription' : 'Save prescription'}
                  </button>
                </aside>
              </form>
            )}
          </>
        )}
      </AsyncBlock>
    </>
  );
}
