export type Status = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

// Shared status styling. `bar` is the accent colour used on cards/tabs/rows.
export const statusMeta: Record<
  Status,
  { label: string; bar: string; dot: string; pill: string }
> = {
  PENDING: {
    label: 'Pending',
    bar: 'bg-amber-500',
    dot: 'bg-amber-500',
    pill: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  },
  ACTIVE: {
    label: 'Active',
    bar: 'bg-emerald-500',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  SUSPENDED: {
    label: 'Suspended',
    bar: 'bg-red-500',
    dot: 'bg-red-500',
    pill: 'bg-red-50 text-red-700 ring-red-600/20',
  },
  DEACTIVATED: {
    label: 'Deactivated',
    bar: 'bg-neutral-400',
    dot: 'bg-neutral-400',
    pill: 'bg-neutral-100 text-neutral-600 ring-neutral-500/20',
  },
};

export function StatusBadge({ status }: { status: Status }) {
  const m = statusMeta[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${m.pill}`}
    >
      <span className="relative flex h-2 w-2">
        {status === 'ACTIVE' && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${m.dot}`}
          />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${m.dot}`} />
      </span>
      {m.label}
    </span>
  );
}