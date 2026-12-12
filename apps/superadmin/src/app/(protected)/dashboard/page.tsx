'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  AlertTriangle,
  CheckCircle2,
  PauseCircle,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { statusMeta } from '@/components/StatusBadge';

interface RestaurantSummary {
  id: string;
  name: string;
  slug: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  currency: string;
  memberCount: number;
  createdAt: string;
}

export default function DashboardPage() {
  const [restaurants, setRestaurants] = useState<RestaurantSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/superadmin/restaurants?limit=5')
      .then((res) => {
        setRestaurants(res.data?.data?.items ?? []);
      })
      .catch(() => {
        setRestaurants([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    total: restaurants.length,
    active: restaurants.filter((r) => r.status === 'ACTIVE').length,
    pending: restaurants.filter((r) => r.status === 'PENDING').length,
    suspended: restaurants.filter((r) => r.status === 'SUSPENDED').length,
  };

  const cards = [
    {
      label: 'Total Restaurants',
      value: loading ? '—' : counts.total,
      icon: Building2,
      bar: 'bg-neutral-400',
      bubble: 'bg-neutral-100 text-neutral-600',
    },
    {
      label: 'Active',
      value: loading ? '—' : counts.active,
      icon: CheckCircle2,
      bar: 'bg-emerald-500',
      bubble: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Pending Approval',
      value: loading ? '—' : counts.pending,
      icon: AlertTriangle,
      bar: 'bg-amber-500',
      bubble: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Suspended',
      value: loading ? '—' : counts.suspended,
      icon: PauseCircle,
      bar: 'bg-red-500',
      bubble: 'bg-red-50 text-red-600',
    },
  ];

  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-8">
        {/* <span className="block h-1 w-8 rounded-full bg-orange-500 mb-3" /> */}
        <h1 className="text-2xl font-semibold text-neutral-900">Overview</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Platform-wide metrics and recent activity
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div
            key={c.label}
            className="animate-fade-up relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <span className={`absolute inset-x-0 top-0 h-1 ${c.bar}`} />
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm text-neutral-500">{c.label}</div>
                <div className="mt-2 text-3xl font-semibold text-neutral-900">
                  {c.value}
                </div>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.bubble}`}
              >
                <c.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent restaurants */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <h2 className="font-medium text-neutral-900">
            Recent Restaurants
          </h2>
          <Link
            href="/restaurants"
            className="text-sm text-neutral-600 hover:text-neutral-900 flex items-center gap-1"
          >
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-neutral-500">Loading…</div>
        ) : restaurants.length === 0 ? (
          <div className="p-6 text-sm text-neutral-500">
            No restaurants yet.{' '}
            <Link
              href="/restaurants/new"
              className="text-neutral-900 underline"
            >
              Create one
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {restaurants.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/restaurants/${r.id}`}
                  className="group relative flex items-center gap-4 py-4 pl-8 pr-6 hover:bg-neutral-50 transition"
                >
                  {/* Status accent */}
                  <span
                    className={`absolute inset-y-3 left-4 w-1 rounded-full ${statusMeta[r.status].bar}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-neutral-900 truncate">
                      {r.name}
                    </div>
                    <div className="text-xs text-neutral-500 mt-0.5">
                      {r.slug} · {r.memberCount} member
                      {r.memberCount !== 1 ? 's' : ''}
                    </div>
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-neutral-500">
                    {statusMeta[r.status].label}
                  </span>
                  <ArrowRight className="w-4 h-4 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-neutral-600" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}