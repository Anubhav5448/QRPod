'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface AuditLog {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  restaurantId: string | null;
  ipAddress: string | null;
  createdAt: string;
  metadata: Record<string, any> | null;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We'll add this endpoint on the backend next — placeholder for now
    api
      .get('/superadmin/audit-logs')
      .then((res) => setLogs(res.data?.data?.items ?? []))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-6">
        <span className="block h-1 w-8 rounded-full bg-orange-500 mb-3" />
        <h1 className="text-2xl font-semibold text-neutral-900">
          Audit Logs
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          All SuperAdmin actions across the platform
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-neutral-500">Loading…</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-neutral-500">
              Audit log endpoint not yet implemented on backend.
            </p>
            <p className="text-xs text-neutral-400 mt-2">
              Add GET /superadmin/audit-logs next.
            </p>
          </div>
        ) : (
          <ul className="relative px-6 py-2">
            {/* Timeline line */}
            <span className="absolute bottom-6 left-[29px] top-6 w-px bg-neutral-200" />
            {logs.map((log) => (
              <li key={log.id} className="animate-fade-up relative flex gap-4 py-4">
                <span className="relative z-10 mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-white bg-orange-500 ring-1 ring-orange-200" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-xs font-medium text-neutral-800">
                      {log.action}
                    </span>
                    <span className="text-xs text-neutral-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500 mt-1.5">
                    {log.targetType}
                    {log.targetId && ` · ${log.targetId.slice(0, 8)}…`}
                    {log.ipAddress && ` · ${log.ipAddress}`}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}