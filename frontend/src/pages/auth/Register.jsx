import { CalendarCheck, ClipboardList, Pill } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { errorMessage, fieldErrors } from '../../api/client';
import { Field } from '../../components/ui/Layout';
import { useAuth } from '../../context/AuthContext';
import { RULES } from '../../utils/rules';
import AuthShell from './AuthShell';

export default function Register() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: '', email: '', phone: '', password: '', confirm: '', age: '', gender: '' } });

  const onSubmit = async ({ confirm: _confirm, age, gender, ...values }) => {
    setServerError('');
    try {
      await signUp({ ...values, ...(age && { age: Number(age) }), ...(gender && { gender }) });
      toast.success('Account created — welcome to MediCare!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const fields = fieldErrors(err);
      Object.entries(fields).forEach(([name, message]) => setError(name, { message }));
      if (err.response?.status === 409) setError('email', { message: errorMessage(err) });
      else if (!Object.keys(fields).length) setServerError(errorMessage(err));
    }
  };

  return (
    <AuthShell
      aside={
        <ul className="space-y-4 text-sm text-brand-50">
          <li className="flex gap-3"><CalendarCheck className="h-5 w-5 shrink-0" /> Book doctors with live slot availability</li>
          <li className="flex gap-3"><ClipboardList className="h-5 w-5 shrink-0" /> Digital prescriptions you can download anytime</li>
          <li className="flex gap-3"><Pill className="h-5 w-5 shrink-0" /> Order medicines straight from your prescription</li>
          <li className="pt-4 text-xs text-brand-100">
            Self-registration creates a <strong>patient</strong> account. Doctor, pharmacist and admin accounts are created by the hospital admin.
          </li>
        </ul>
      }
    >
      <h1 className="text-2xl font-bold text-ink-900">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500">Register as a patient</p>

      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Full name" error={errors.name} className="sm:col-span-2">
          <input className={`input ${errors.name ? 'input-error' : ''}`} autoComplete="name" {...register('name', RULES.name)} />
        </Field>
        <Field label="Email" error={errors.email}>
          <input type="email" autoComplete="email" className={`input ${errors.email ? 'input-error' : ''}`} {...register('email', RULES.email)} />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <input inputMode="numeric" maxLength={10} autoComplete="tel" className={`input ${errors.phone ? 'input-error' : ''}`} {...register('phone', RULES.phone)} />
        </Field>
        <Field label="Age (optional)" error={errors.age}>
          <input type="number" className="input" {...register('age', { min: { value: 0, message: 'Invalid age' }, max: { value: 130, message: 'Invalid age' } })} />
        </Field>
        <Field label="Gender (optional)">
          <select className="input" {...register('gender')}>
            <option value="">Prefer not to say</option>
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
            <option value="OTHER">Other</option>
          </select>
        </Field>
        <Field label="Password" error={errors.password}>
          <input type="password" autoComplete="new-password" className={`input ${errors.password ? 'input-error' : ''}`} {...register('password', RULES.password)} />
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          <input
            type="password"
            autoComplete="new-password"
            className={`input ${errors.confirm ? 'input-error' : ''}`}
            {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })}
          />
        </Field>

        {serverError && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:col-span-2">{serverError}</p>}

        <button type="submit" className="btn-primary py-2.5 sm:col-span-2" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="text-center text-sm text-slate-500 sm:col-span-2">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
