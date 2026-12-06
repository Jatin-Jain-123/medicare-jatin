export default function AuthShell({ aside, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-[2fr_3fr]">
        <div className="bg-brand-700 p-8 text-white md:p-10">
          <div className="flex items-center gap-2 text-2xl font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-2xl leading-none">+</span>
            MediCare
          </div>
          <h2 className="mt-6 text-3xl leading-tight font-bold">
            Your health,
            <br />
            organised.
          </h2>
          <p className="mt-2 text-sm text-brand-100">Appointments, prescriptions &amp; medicines in one place.</p>
          <div className="mt-8">{aside}</div>
        </div>
        <div className="p-8 md:p-12">{children}</div>
      </div>
    </div>
  );
}
