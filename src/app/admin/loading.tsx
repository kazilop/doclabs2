export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="surface-card animate-pulse rounded-[2rem] p-6">
        <div className="h-5 w-32 rounded-full bg-slate-200" />
        <div className="mt-4 h-9 w-1/2 rounded-2xl bg-slate-200" />
        <div className="mt-4 h-4 w-2/3 rounded-full bg-slate-100" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="surface-card animate-pulse rounded-3xl p-5">
            <div className="h-4 w-24 rounded-full bg-slate-200" />
            <div className="mt-4 h-8 w-16 rounded-2xl bg-slate-200" />
            <div className="mt-3 h-3 w-full rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
