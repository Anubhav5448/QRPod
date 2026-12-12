'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, ArrowRight, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { StatusBadge, statusMeta } from '@/components/StatusBadge';

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  currency: string;
  memberCount: number;
  createdAt: string;
}

const filters = [
  { label: 'All', value: '', dot: 'bg-neutral-900' },
  { label: 'Pending', value: 'PENDING', dot: 'bg-amber-500' },
  { label: 'Active', value: 'ACTIVE', dot: 'bg-emerald-500' },
  { label: 'Suspended', value: 'SUSPENDED', dot: 'bg-red-500' },
  { label: 'Deactivated', value: 'DEACTIVATED', dot: 'bg-neutral-400' },
];

export default function RestaurantsListPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = filter ? `?status=${filter}` : '';
    api
      .get(`/superadmin/restaurants${params}`)
      .then((res) => setRestaurants(res.data?.data?.items ?? []))
      .catch(() => setRestaurants([]))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="p-8 max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
        <div>
          {/* <span className="block h-1 w-8 rounded-full bg-orange-500 mb-3" /> */}
          <h1 className="text-2xl font-semibold text-neutral-900">
            Restaurants
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage all restaurants on the platform
          </p>
        </div>
        <Link
          href="/restaurants/new"
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-medium shadow-sm shadow-orange-600/20 hover:bg-orange-700 transition"
        >
          <Plus className="w-4 h-4" />
          New Restaurant
        </Link>
      </div>

      {/* Filter tabs — each tab carries its status accent colour */}
      <div className="flex gap-1 mb-6 overflow-x-auto border-b border-neutral-200">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`relative flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition ${
              filter === f.value
                ? 'text-neutral-900'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${f.dot}`} />
            {f.label}
            {filter === f.value && (
              <span
                className={`absolute inset-x-0 -bottom-px h-0.5 ${f.dot}`}
              />
            )}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
          Loading…
        </div>
      ) : restaurants.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center">
          <p className="text-sm text-neutral-500">
            No restaurants {filter && `with status "${filter}"`} yet.
          </p>
          {!filter && (
            <Link
              href="/restaurants/new"
              className="inline-block mt-4 text-sm text-neutral-900 underline"
            >
              Create your first restaurant
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {restaurants.map((r, i) => (
            <li
              key={r.id}
              className="animate-fade-up"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <button
                type="button"
                onClick={() => (window.location.href = `/restaurants/${r.id}`)}
                className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-neutral-200 bg-white py-4 pl-6 pr-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md"
              >
                {/* Status accent */}
                <span
                  className={`absolute inset-y-0 left-0 w-1.5 ${statusMeta[r.status].bar}`}
                />
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-base font-semibold text-neutral-700">
                  {r.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-neutral-900">
                    {r.name}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-neutral-500">
                    {r.slug}
                  </div>
                </div>
                <div className="hidden items-center gap-5 text-sm text-neutral-500 md:flex">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-neutral-400" />
                    {r.memberCount}
                  </span>
                  <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <StatusBadge status={r.status} />
                <ArrowRight className="h-4 w-4 text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-neutral-600" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}