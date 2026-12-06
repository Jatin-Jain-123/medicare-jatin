import { ArrowRight, ChevronRight, HeartPulse, Pill, ShieldCheck, Stethoscope } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { errorMessage } from '../../api/client';
import { Field } from '../../components/ui/Layout';
import { useAuth } from '../../context/AuthContext';
import AuthShell from './AuthShell';

const ROLES = [
  { value: 'PATIENT', label: 'Patient', icon: HeartPulse, demo: ['priya@medicare.in', 'patient123'] },
  { value: 'DOCTOR', label: 'Doctor', icon: Stethoscope, demo: ['dr.rao@medicare.in', 'doctor123'] },
  { value: 'ADMIN', label: 'Admin', icon: ShieldCheck, demo: ['admin@medicare.in', 'admin123'] },
  { value: 'PHARMACIST', label: 'Pharmacist', icon: Pill, demo: ['pharma@medicare.in', 'pharma123'] },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '', role: 'PATIENT' } });
  const role = watch('role');

  const pickRole = (r) => {
    setValue('role', r.value);
    setServerError('');
  };

  const fillDemo = (r) => {
    setValue('role', r.value);
    setValue('email', r.demo[0], { shouldValidate: true });
    setValue('password', r.demo[1], { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.role === 'PATIENT' ? user.name.split(' ')[0] : user.name}!`);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setServerError(errorMessage(err));
    }
  };

  return (
    <AuthShell
      aside={
        <div className="space-y-3">
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => pickRole(r)}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                role === r.value ? 'bg-white text-brand-800 shadow' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <span className="flex items-center gap-3">
                <r.icon className="h-4 w-4" /> {r.label}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ))}
        </div>
      }
    >
      <h1 className="text-2xl font-bold text-ink-900">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Sign in to continue to MediCare</p>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Email address" error={errors.email}>
          <input
            type="email"
            autoComplete="email"
            className={`input ${errors.email ? 'input-error' : ''}`}
            placeholder="you@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
            })}
          />
        </Field>
        <Field label="Password" error={errors.password}>
          <input
            type="password"
            autoComplete="current-password"
            className={`input ${errors.password ? 'input-error' : ''}`}
            placeholder="••••••••"
            {...register('password', { required: 'Password is required' })}
          />
        </Field>
        <Field label="Role">
          <select className="input" {...register('role')}>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>

        {serverError && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">{serverError}</p>}

        <button type="submit" className="btn-primary w-full py-2.5" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'} <ArrowRight className="h-4 w-4" />
        </button>
        <div className="flex items-center justify-between text-sm">
          <button type="button" className="text-slate-500 hover:text-slate-700" onClick={() => toast('Password reset is simulated in this demo. Contact the admin.', { icon: 'ℹ️' })}>
            Forgot password?
          </button>
          <Link to="/register" className="font-semibold text-brand-700 hover:underline">
            Don’t have an account? Register
          </Link>
        </div>
      </form>

      <div className="mt-8 rounded-xl border border-brand-200 bg-brand-50 p-4 text-xs text-slate-600">
        <p className="mb-2 font-semibold text-brand-800">Demo accounts (click to fill)</p>
        <div className="grid grid-cols-2 gap-2">
          {ROLES.map((r) => (
            <button key={r.value} type="button" onClick={() => fillDemo(r)} className="rounded-lg bg-white px-2 py-1.5 text-left hover:ring-1 hover:ring-brand-500">
              <span className="font-semibold text-slate-700">{r.label}</span>
              <br />
              {r.demo[0]}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
