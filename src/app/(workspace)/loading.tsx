export default function WorkspaceLoading() {
  return (
    <div className="space-y-6">
      <div className="surface-card animate-pulse rounded-[2rem] p-6 sm:p-8">
        <div className="h-5 w-32 rounded-full bg-slate-200" />
        <div className="mt-4 h-10 w-3/4 rounded-2xl bg-slate-200" />
        <div className="mt-4 h-4 w-full rounded-full bg-slate-100" />
        <div className="mt-2 h-4 w-2/3 rounded-full bg-slate-100" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="surface-card animate-pulse rounded-3xl p-5">
            <div className="h-4 w-28 rounded-full bg-slate-200" />
            <div className="mt-4 h-8 w-20 rounded-2xl bg-slate-200" />
            <div className="mt-4 h-3 w-full rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
