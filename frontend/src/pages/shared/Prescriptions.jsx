import { ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AsyncBlock, EmptyState } from '../../components/ui/Feedback';
import { PageHeader, Pagination, SearchInput } from '../../components/ui/Layout';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { useFetch } from '../../hooks/useFetch';
import { fmtDate } from '../../utils/format';

export default function Prescriptions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const debouncedQ = useDebounce(q);
  const { data, loading, error, reload } = useFetch('/prescriptions', { page, ...(debouncedQ && { q: debouncedQ }) });

  const subtitle = {
    PATIENT: 'Your digital prescriptions — view, print or order medicines',
    DOCTOR: 'Prescriptions you have written',
    PHARMACIST: 'All prescriptions (read-only) for dispensing',
    ADMIN: 'All prescriptions across the hospital',
  }[user.role];

  return (
    <>
      <PageHeader title="Prescriptions" subtitle={subtitle} />
      <div className="card">
        <div className="border-b border-slate-100 p-4">
          <SearchInput
            value={q}
            onChange={(v) => {
              setQ(v);
              setPage(1);
            }}
            placeholder="Search by patient, doctor, diagnosis or medicine…"
            className="max-w-md"
          />
        </div>
        <AsyncBlock
          loading={loading}
          error={error}
          data={data}
          onRetry={reload}
          isEmpty={(d) => d.items.length === 0}
          empty={<EmptyState icon={ClipboardList} title="No prescriptions found" message={user.role === 'PATIENT' ? 'Prescriptions appear here after a completed visit.' : undefined} />}
        >
          {(d) => (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Rx #</th>
                      <th>Date</th>
                      {user.role !== 'PATIENT' && <th>Patient</th>}
                      {user.role !== 'DOCTOR' && <th>Doctor</th>}
                      <th>Diagnosis</th>
                      <th>Medicines</th>
                    </tr>
                  </thead>
                  <tbody className={loading ? 'opacity-60' : ''}>
                    {d.items.map((rx) => (
                      <tr key={rx.id} className="cursor-pointer hover:bg-slate-50" onClick={() => navigate(`/prescriptions/${rx.id}`)}>
                        <td className="font-semibold text-brand-700">RX-{String(rx.id).padStart(4, '0')}</td>
                        <td className="whitespace-nowrap">{fmtDate(rx.visit?.date ?? rx.createdAt)}</td>
                        {user.role !== 'PATIENT' && <td className="whitespace-nowrap">{rx.patient.name}</td>}
                        {user.role !== 'DOCTOR' && <td className="whitespace-nowrap">{rx.doctor.name}</td>}
                        <td className="max-w-xs truncate">{rx.diagnosis || '—'}</td>
                        <td className="max-w-sm truncate text-slate-500">{rx.items.map((i) => i.medicine.name).join(', ')}</td>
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
    </>
  );
}
