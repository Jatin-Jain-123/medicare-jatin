import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { api, errorMessage, fieldErrors } from '../../api/client';
import { Avatar, StatusBadge } from '../../components/ui/Badges';
import { AsyncBlock, EmptyState } from '../../components/ui/Feedback';
import { Field, FilterChips, PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate, titleCase } from '../../utils/format';
import { RULES } from '../../utils/rules';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const nullIfBlank = (v) => (v === '' ? null : v);

function PatientForm({ patient, onClose, onSaved }) {
  const isEdit = Boolean(patient);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: patient?.name ?? '',
      email: patient?.email ?? '',
      phone: patient?.phone ?? '',
      password: '',
      age: patient?.age ?? '',
      gender: patient?.gender ?? '',
      bloodGroup: patient?.bloodGroup ?? '',
      allergies: patient?.allergies ?? '',
      address: patient?.address ?? '',
      emergencyContact: patient?.emergencyContact ?? '',
    },
  });

  const onSubmit = async (v) => {
    const body = {
      name: v.name,
      email: v.email,
      phone: v.phone,
      age: v.age === '' ? null : Number(v.age),
      gender: nullIfBlank(v.gender),
      bloodGroup: nullIfBlank(v.bloodGroup),
      allergies: v.allergies,
      address: v.address,
      emergencyContact: nullIfBlank(v.emergencyContact),
      ...(!isEdit && { password: v.password }),
    };
    try {
      if (isEdit) await api.put(`/admin/patients/${patient.id}`, body);
      else await api.post('/admin/patients', body);
      toast.success(isEdit ? 'Patient updated' : 'Patient registered');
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
      size="max-w-2xl"
      title={isEdit ? `Edit ${patient.name}` : 'Register patient'}
      footer={
        <>
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="patient-form" className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</button>
        </>
      }
    >
      <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Full name" error={errors.name}><input className="input" {...register('name', RULES.name)} /></Field>
        <Field label="Email" error={errors.email}><input type="email" className="input" {...register('email', RULES.email)} /></Field>
        <Field label="Phone" error={errors.phone}><input className="input" maxLength={10} {...register('phone', RULES.phone)} /></Field>
        {!isEdit && <Field label="Initial password" error={errors.password}><input type="password" className="input" {...register('password', RULES.password)} /></Field>}
        <Field label="Age" error={errors.age}><input type="number" className="input" {...register('age', { min: { value: 0, message: 'Invalid' }, max: { value: 130, message: 'Invalid' } })} /></Field>
        <Field label="Gender">
          <select className="input" {...register('gender')}><option value="">—</option><option value="FEMALE">Female</option><option value="MALE">Male</option><option value="OTHER">Other</option></select>
        </Field>
        <Field label="Blood group">
          <select className="input" {...register('bloodGroup')}><option value="">—</option>{BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}</select>
        </Field>
        <Field label="Emergency contact" error={errors.emergencyContact}><input className="input" maxLength={10} {...register('emergencyContact', RULES.optionalPhone)} /></Field>
        <Field label="Allergies" className="sm:col-span-2"><input className="input" {...register('allergies')} /></Field>
        <Field label="Address" className="sm:col-span-2"><textarea rows={2} className="input" {...register('address')} /></Field>
      </form>
    </Modal>
  );
}

export default function ManagePatients() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [busy, setBusy] = useState(false);
  const debouncedQ = useDebounce(q);
  const { data, loading, error, reload } = useFetch('/admin/patients', { page, ...(status && { status }), ...(debouncedQ && { q: debouncedQ }) });

  const toggleActive = async () => {
    setBusy(true);
    try {
      await api.patch(`/admin/users/${toggling.userId}/status`, { isActive: !toggling.isActive });
      toast.success(toggling.isActive ? `${toggling.name} deactivated` : `${toggling.name} activated`);
      setToggling(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Patients"
        subtitle="Register, edit and activate/deactivate patient accounts"
        actions={<button type="button" className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Register patient</button>}
      />
      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
          <FilterChips options={[{ value: '', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Deactivated' }]} value={status} onChange={(v) => { setStatus(v); setPage(1); }} />
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Name, email or phone…" className="md:w-72" />
        </div>
        <AsyncBlock loading={loading} error={error} data={data} onRetry={reload} isEmpty={(d) => d.items.length === 0} empty={<EmptyState title="No patients found" />}>
          {(d) => (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Patient</th><th>Phone</th><th>Age / Sex</th><th>Blood</th><th>Visits</th><th>Orders</th><th>Registered</th><th>Status</th><th /></tr></thead>
                  <tbody className={loading ? 'opacity-60' : ''}>
                    {d.items.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <Avatar name={p.name} size="h-9 w-9 text-xs" />
                            <div><p className="font-semibold whitespace-nowrap text-slate-800">{p.name}</p><p className="text-xs text-slate-500">{p.email}</p></div>
                          </div>
                        </td>
                        <td>{p.phone}</td>
                        <td className="whitespace-nowrap">{p.age ?? '—'} / {p.gender ? titleCase(p.gender) : '—'}</td>
                        <td>{p.bloodGroup ?? '—'}</td>
                        <td>{p.appointmentCount}</td>
                        <td>{p.orderCount}</td>
                        <td className="whitespace-nowrap">{fmtDate(p.createdAt, { weekday: undefined })}</td>
                        <td>
                          <button type="button" onClick={() => setToggling(p)} title="Toggle account status">
                            <StatusBadge status={p.isActive ? 'ACTIVE' : 'CANCELLED'} label={p.isActive ? 'Active' : 'Deactivated'} />
                          </button>
                        </td>
                        <td className="text-right">
                          <button type="button" className="btn-ghost btn-sm" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></button>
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
      {editing && <PatientForm patient={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      <ConfirmDialog
        open={Boolean(toggling)}
        title={toggling?.isActive ? `Deactivate ${toggling?.name}?` : `Activate ${toggling?.name}?`}
        message={toggling?.isActive ? 'The patient will be logged out and cannot sign in. Appointments, prescriptions and orders are kept for history (soft deactivation, never deleted).' : 'The patient will be able to sign in again.'}
        confirmLabel={toggling?.isActive ? 'Deactivate' : 'Activate'}
        danger={toggling?.isActive}
        busy={busy}
        onConfirm={toggleActive}
        onClose={() => setToggling(null)}
      />
    </>
  );
}
