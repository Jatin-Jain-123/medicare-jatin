import { Eye, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { api, errorMessage, fieldErrors } from '../../api/client';
import TimingsEditor, { DEFAULT_TIMINGS } from '../../components/TimingsEditor';
import { Avatar, Stars, StatusBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState } from '../../components/ui/Feedback';
import { Field, FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import { RULES } from '../../utils/rules';

function DoctorForm({ doctor, onClose, onSaved }) {
  const isEdit = Boolean(doctor);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: doctor
      ? { ...doctor, bio: doctor.bio ?? '' }
      : { name: '', email: '', phone: '', password: '', specialization: '', qualifications: '', experienceYears: '', consultationFee: '', bio: '', timings: DEFAULT_TIMINGS },
  });

  const onSubmit = async (v) => {
    const body = {
      name: v.name,
      email: v.email,
      phone: v.phone,
      specialization: v.specialization,
      qualifications: v.qualifications,
      experienceYears: Number(v.experienceYears),
      consultationFee: Number(v.consultationFee),
      bio: v.bio,
      timings: v.timings,
      ...(!isEdit && { password: v.password }),
    };
    try {
      if (isEdit) await api.put(`/admin/doctors/${doctor.id}`, body);
      else await api.post('/admin/doctors', body);
      toast.success(isEdit ? 'Doctor updated' : 'Doctor account created');
      onSaved();
    } catch (err) {
      Object.entries(fieldErrors(err)).forEach(([k, message]) => setError(k, { message }));
      if (err.response?.status === 409) setError('email', { message: errorMessage(err) });
      toast.error(errorMessage(err));
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="max-w-3xl"
      title={isEdit ? `Edit ${doctor.name}` : 'Add doctor'}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="doctor-form" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</button>
        </>
      }
    >
      <form id="doctor-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Full name" error={errors.name}><input className="input" placeholder="Dr. …" {...register('name', RULES.name)} /></Field>
        <Field label="Email (login)" error={errors.email}><input type="email" className="input" {...register('email', RULES.email)} /></Field>
        <Field label="Phone" error={errors.phone}><input className="input" maxLength={10} {...register('phone', RULES.phone)} /></Field>
        {!isEdit && <Field label="Initial password" error={errors.password} hint="Share securely; the doctor can change it from Profile"><input type="password" className="input" {...register('password', RULES.password)} /></Field>}
        <Field label="Specialization" error={errors.specialization}><input className="input" placeholder="e.g. Cardiologist" {...register('specialization', { required: 'Required' })} /></Field>
        <Field label="Qualifications" error={errors.qualifications}><input className="input" placeholder="e.g. MBBS, MD" {...register('qualifications', { required: 'Required' })} /></Field>
        <Field label="Experience (years)" error={errors.experienceYears}><input type="number" className="input" {...register('experienceYears', RULES.nonNegative('Experience'))} /></Field>
        <Field label="Consultation fee (₹)" error={errors.consultationFee}><input type="number" className="input" {...register('consultationFee', RULES.nonNegative('Fee'))} /></Field>
        <Field label="Bio" className="sm:col-span-2"><textarea rows={2} className="input" {...register('bio')} /></Field>
        <div className="sm:col-span-2">
          <p className="mb-2 text-sm font-semibold text-ink-900">Timings</p>
          <Controller control={control} name="timings" render={({ field }) => <TimingsEditor value={field.value} onChange={field.onChange} />} />
        </div>
      </form>
    </Modal>
  );
}

export default function ManageDoctors() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null); // doctor | 'new'
  const [toggle, setToggle] = useState(null); // { doctor, kind: 'listing'|'account' }
  const [busy, setBusy] = useState(false);
  const debouncedQ = useDebounce(q);
  const { data, loading, error, reload } = useFetch('/admin/doctors', { page, ...(status && { status }), ...(debouncedQ && { q: debouncedQ }) });

  const applyToggle = async () => {
    const { doctor, kind } = toggle;
    setBusy(true);
    try {
      if (kind === 'listing') {
        const res = await api.patch(`/admin/doctors/${doctor.id}/listing`, { isAvailable: !doctor.isAvailable });
        toast.success(
          res.data.isAvailable ? `${doctor.name} is now listed` : `${doctor.name} hidden from search${res.data.pendingAppointments ? ` · ${res.data.pendingAppointments} confirmed appointment(s) kept` : ''}`,
        );
      } else {
        await api.patch(`/admin/users/${doctor.userId}/status`, { isActive: !doctor.isActive });
        toast.success(doctor.isActive ? 'Account deactivated' : 'Account activated');
      }
      setToggle(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleCopy = toggle && (toggle.kind === 'listing'
    ? toggle.doctor.isAvailable
      ? ['Hide doctor from search?', 'Patients will no longer find or book this doctor. Existing confirmed appointments are kept and can still be cancelled or rescheduled.', 'Hide doctor']
      : ['List doctor again?', 'The doctor will appear in search and accept bookings.', 'List doctor']
    : toggle.doctor.isActive
      ? ['Deactivate login?', 'The doctor will be signed out and cannot log in. They also disappear from search. History is preserved.', 'Deactivate']
      : ['Reactivate login?', 'The doctor can log in again.', 'Activate']);

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Create doctor accounts, edit profiles and control visibility"
        actions={<button type="button" className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add doctor</button>}
      />
      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
          <FilterChips options={[{ value: '', label: 'All' }, { value: 'listed', label: 'Listed' }, { value: 'hidden', label: 'Hidden / inactive' }]} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Name, email or specialization…" className="md:w-72" />
        </div>
        <AsyncBlock loading={loading} error={error} data={data} onRetry={reload} isEmpty={(d) => d.items.length === 0} empty={<EmptyState title="No doctors found" />}>
          {(d) => (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Doctor</th><th>Specialization</th><th>Fee</th><th>Rating</th><th>Visits</th><th>Search listing</th><th>Account</th><th /></tr></thead>
                  <tbody className={loading ? 'opacity-60' : ''}>
                    {d.items.map((doc) => (
                      <tr key={doc.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <Avatar name={doc.name} size="h-9 w-9 text-xs" />
                            <div><p className="font-semibold whitespace-nowrap text-slate-800">{doc.name}</p><p className="text-xs text-slate-500">{doc.email}</p></div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">{doc.specialization}<span className="block text-xs text-slate-500">{doc.experienceYears} yrs</span></td>
                        <td>{money(doc.consultationFee)}</td>
                        <td><Stars rating={doc.rating} /></td>
                        <td>{doc.appointmentCount}</td>
                        <td>
                          <button type="button" onClick={() => setToggle({ doctor: doc, kind: 'listing' })} title="Toggle search listing">
                            <StatusBadge status={doc.isAvailable ? 'ACTIVE' : 'INACTIVE'} label={doc.isAvailable ? 'Listed' : 'Hidden'} />
                          </button>
                        </td>
                        <td>
                          <button type="button" onClick={() => setToggle({ doctor: doc, kind: 'account' })} title="Toggle account">
                            <StatusBadge status={doc.isActive ? 'ACTIVE' : 'CANCELLED'} label={doc.isActive ? 'Active' : 'Deactivated'} />
                          </button>
                        </td>
                        <td className="text-right whitespace-nowrap">
                          <Link to={`/doctors/${doc.id}`} className="btn-ghost btn-sm" aria-label="View profile"><Eye className="h-4 w-4" /></Link>
                          <button type="button" className="btn-ghost btn-sm" onClick={() => setEditing(doc)} aria-label={`Edit ${doc.name}`}><Pencil className="h-4 w-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination pagination={d.pagination} onPage={setPage} />
            </>
          )}
        </AsyncBlock>
      </div>
      {editing && <DoctorForm doctor={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      <ConfirmDialog
        open={Boolean(toggle)}
        title={toggleCopy?.[0]}
        message={toggleCopy?.[1]}
        confirmLabel={toggleCopy?.[2]}
        danger={toggle && (toggle.kind === 'listing' ? toggle.doctor.isAvailable : toggle.doctor.isActive)}
        busy={busy}
        onConfirm={applyToggle}
        onClose={() => setToggle(null)}
      />
    </>
  );
}
