import { KeyRound, Save } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { api, errorMessage, fieldErrors } from '../../api/client';
import TimingsEditor from '../../components/TimingsEditor';
import { Avatar } from '../../components/ui/Badges';
import { Field, PageHeader } from '../../components/ui/Layout';
import { ROLE_LABEL } from '../../components/layout/nav';
import { useAuth } from '../../context/AuthContext';
import { fmtDate } from '../../utils/format';
import { RULES } from '../../utils/rules';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const blankToNull = (v) => (v === '' || v === undefined ? null : v);

function ProfileForm() {
  const { user, setUser } = useAuth();
  const p = user.patient;
  const d = user.doctor;
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm({
    defaultValues: {
      name: user.name,
      phone: user.phone ?? '',
      patient: p && {
        age: p.age ?? '',
        gender: p.gender ?? '',
        bloodGroup: p.bloodGroup ?? '',
        address: p.address ?? '',
        allergies: p.allergies ?? '',
        emergencyContact: p.emergencyContact ?? '',
      },
      doctor: d && {
        specialization: d.specialization,
        qualifications: d.qualifications,
        experienceYears: d.experienceYears,
        consultationFee: d.consultationFee,
        bio: d.bio ?? '',
        timings: d.timings,
      },
    },
  });

  const onSubmit = async (v) => {
    const body = { name: v.name, phone: v.phone };
    if (p) {
      body.patient = {
        age: v.patient.age === '' ? null : Number(v.patient.age),
        gender: blankToNull(v.patient.gender),
        bloodGroup: blankToNull(v.patient.bloodGroup),
        address: v.patient.address,
        allergies: v.patient.allergies,
        emergencyContact: blankToNull(v.patient.emergencyContact),
      };
    }
    if (d) body.doctor = { ...v.doctor, experienceYears: Number(v.doctor.experienceYears), consultationFee: Number(v.doctor.consultationFee) };
    try {
      const res = await api.put('/auth/me', body);
      setUser(res.data);
      reset(v);
      toast.success('Profile saved');
    } catch (err) {
      Object.entries(fieldErrors(err)).forEach(([k, message]) => setError(k, { message }));
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6 p-6" noValidate>
      <div>
        <h2 className="mb-4 font-semibold text-ink-900">Account</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" error={errors.name}>
            <input className={`input ${errors.name ? 'input-error' : ''}`} {...register('name', RULES.name)} />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <input className={`input ${errors.phone ? 'input-error' : ''}`} maxLength={10} {...register('phone', RULES.phone)} />
          </Field>
          <Field label="Email" hint="Email cannot be changed — contact admin">
            <input className="input" value={user.email} disabled />
          </Field>
        </div>
      </div>

      {p && (
        <div>
          <h2 className="mb-4 font-semibold text-ink-900">Health information</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Age" error={errors.patient?.age}>
              <input type="number" className="input" {...register('patient.age', { min: { value: 0, message: 'Invalid age' }, max: { value: 130, message: 'Invalid age' } })} />
            </Field>
            <Field label="Gender">
              <select className="input" {...register('patient.gender')}>
                <option value="">—</option>
                <option value="FEMALE">Female</option>
                <option value="MALE">Male</option>
                <option value="OTHER">Other</option>
              </select>
            </Field>
            <Field label="Blood group">
              <select className="input" {...register('patient.bloodGroup')}>
                <option value="">—</option>
                {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="Allergies" className="sm:col-span-2">
              <input className="input" placeholder="e.g. Penicillin" {...register('patient.allergies')} />
            </Field>
            <Field label="Emergency contact" error={errors.patient?.emergencyContact}>
              <input className="input" maxLength={10} {...register('patient.emergencyContact', RULES.optionalPhone)} />
            </Field>
            <Field label="Address" className="sm:col-span-3">
              <textarea rows={2} className="input" {...register('patient.address')} />
            </Field>
          </div>
        </div>
      )}

      {d && (
        <div>
          <h2 className="mb-4 font-semibold text-ink-900">Practice details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Specialization" error={errors.doctor?.specialization}>
              <input className="input" {...register('doctor.specialization', { required: 'Required' })} />
            </Field>
            <Field label="Qualifications" error={errors.doctor?.qualifications}>
              <input className="input" {...register('doctor.qualifications', { required: 'Required' })} />
            </Field>
            <Field label="Experience (years)" error={errors.doctor?.experienceYears}>
              <input type="number" className="input" {...register('doctor.experienceYears', RULES.nonNegative('Experience'))} />
            </Field>
            <Field label="Consultation fee (₹)" error={errors.doctor?.consultationFee}>
              <input type="number" className="input" {...register('doctor.consultationFee', RULES.nonNegative('Fee'))} />
            </Field>
            <Field label="Bio" className="sm:col-span-2">
              <textarea rows={3} className="input" {...register('doctor.bio')} />
            </Field>
          </div>
          <div className="mt-4">
            <h3 className="mb-2 text-sm font-semibold text-ink-900">Consultation timings</h3>
            <Controller control={control} name="doctor.timings" render={({ field }) => <TimingsEditor value={field.value} onChange={field.onChange} />} />
            <p className="mt-2 text-xs text-slate-500">Changing timings affects future slot availability; existing bookings are kept.</p>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={isSubmitting || !isDirty}>
          <Save className="h-4 w-4" /> {isSubmitting ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}

function ChangePassword() {
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { currentPassword: '', newPassword: '', confirm: '' } });

  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword });
      toast.success('Password changed');
      reset();
      setDone(true);
    } catch (err) {
      const msg = errorMessage(err);
      if (/current/i.test(msg)) setError('currentPassword', { message: msg });
      else toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6" noValidate>
      <h2 className="flex items-center gap-2 font-semibold text-ink-900"><KeyRound className="h-4 w-4" /> Change password</h2>
      <Field label="Current password" error={errors.currentPassword}>
        <input type="password" autoComplete="current-password" className="input" {...register('currentPassword', { required: 'Required' })} />
      </Field>
      <Field label="New password" error={errors.newPassword}>
        <input type="password" autoComplete="new-password" className="input" {...register('newPassword', RULES.password)} />
      </Field>
      <Field label="Confirm new password" error={errors.confirm}>
        <input type="password" autoComplete="new-password" className="input" {...register('confirm', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })} />
      </Field>
      {done && <p className="text-xs text-emerald-700">Your password was updated.</p>}
      <button type="submit" className="btn-secondary w-full" disabled={isSubmitting}>{isSubmitting ? 'Updating…' : 'Update password'}</button>
    </form>
  );
}

export default function Profile() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Profile & settings" />
      <div className="mb-6 flex items-center gap-4">
        <Avatar name={user.name} size="h-16 w-16 text-xl" />
        <div>
          <p className="text-lg font-semibold text-ink-900">{user.name}</p>
          <p className="text-sm text-slate-500">{ROLE_LABEL[user.role]} · {user.email} · member since {fmtDate(user.createdAt, { weekday: undefined })}</p>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <ProfileForm />
        <div><ChangePassword /></div>
      </div>
    </>
  );
}
