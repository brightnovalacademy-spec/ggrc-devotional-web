export default function DevotionalLoading() {
  return (
    <div className="mx-auto max-w-reading animate-pulse space-y-6">
      <div className="h-6 w-40 rounded-full bg-[var(--border-subtle)]" />
      <div className="h-10 w-3/4 rounded-xl bg-[var(--border-subtle)]" />
      <div className="h-32 rounded-2xl bg-[var(--bg-surface)]" />
      <div className="space-y-3">
        <div className="h-4 w-full rounded bg-[var(--border-subtle)]" />
        <div className="h-4 w-11/12 rounded bg-[var(--border-subtle)]" />
        <div className="h-4 w-5/6 rounded bg-[var(--border-subtle)]" />
      </div>
    </div>
  );
}
