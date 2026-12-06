import { DAY_NAMES } from '../utils/format';

/** Controlled editor for a doctor's weekly timings JSON. */
export default function TimingsEditor({ value, onChange }) {
  const t = value;
  const set = (patch) => onChange({ ...t, ...patch });
  const toggleDay = (d) => set({ workingDays: t.workingDays.includes(d) ? t.workingDays.filter((x) => x !== d) : [...t.workingDays, d].sort() });

  return (
    <div className="space-y-3">
      <div>
        <p className="label">Working days</p>
        <div className="flex flex-wrap gap-2">
          {DAY_NAMES.map((name, d) => (
            <button
              key={name}
              type="button"
              onClick={() => toggleDay(d)}
              className={`chip ${t.workingDays.includes(d) ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-500'}`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <label className="text-sm"><span className="label">Start</span><input type="time" className="input" value={t.start} onChange={(e) => set({ start: e.target.value })} /></label>
        <label className="text-sm"><span className="label">End</span><input type="time" className="input" value={t.end} onChange={(e) => set({ end: e.target.value })} /></label>
        <label className="text-sm">
          <span className="label">Slot (min)</span>
          <select className="input" value={t.slotMinutes} onChange={(e) => set({ slotMinutes: Number(e.target.value) })}>
            {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label className="text-sm"><span className="label">Break from</span><input type="time" className="input" value={t.breakStart ?? ''} onChange={(e) => set({ breakStart: e.target.value || undefined })} /></label>
        <label className="text-sm"><span className="label">Break to</span><input type="time" className="input" value={t.breakEnd ?? ''} onChange={(e) => set({ breakEnd: e.target.value || undefined })} /></label>
      </div>
    </div>
  );
}

export const DEFAULT_TIMINGS = { workingDays: [1, 2, 3, 4, 5, 6], start: '10:00', end: '17:00', slotMinutes: 30, breakStart: '13:00', breakEnd: '14:00' };
