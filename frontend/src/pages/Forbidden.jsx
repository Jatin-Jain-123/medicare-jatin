import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Forbidden() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="rounded-full bg-amber-50 p-4">
        <ShieldCheck className="h-8 w-8 text-amber-600" />
      </div>
      <h1 className="mt-4 text-xl font-bold text-ink-900">403 — Access denied</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">Your role does not have permission to view this page.</p>
      <Link to="/dashboard" className="btn-primary mt-6">
        Go to my dashboard
      </Link>
    </div>
  );
}
