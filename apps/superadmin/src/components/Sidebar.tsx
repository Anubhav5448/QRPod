'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Store,
  ScrollText,
  Shield,
  LogOut,
  KeyRound,
} from 'lucide-react';
import { api } from '@/lib/api';

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/restaurants', label: 'Restaurants', icon: Store },
  { href: '/audit-logs', label: 'Audit Logs', icon: ScrollText },
  { href: '/account', label: 'Account', icon: KeyRound },
];

interface Props {
  className?: string;
  onNavigate?: () => void;
}

export function Sidebar({ className = '', onNavigate }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState('');

  useEffect(() => {
    api
      .get('/superadmin/auth/me')
      .then((res) => setEmail(res.data?.data?.user?.email ?? ''))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/superadmin/auth/logout');
    } catch {
      // ignore
    }
    router.replace('/login');
  };

  return (
    <aside
      className={`w-64 bg-neutral-950 text-neutral-400 flex-col ${className}`}
    >
      {/* Brand */}
      <div className="h-16 flex items-center gap-3 px-5 border-b border-white/5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-900/30">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">Platform Admin</div>
          <div className="text-[11px] text-neutral-500">SuperAdmin console</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-widest text-neutral-600">
          Menu
        </p>
        {nav.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || pathname.startsWith(href + '/');

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                active
                  ? 'bg-white/5 text-white'
                  : 'hover:bg-white/5 hover:text-white'
              }`}
            >
              {/* Active accent bar */}
              <span
                className={`absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-orange-500 transition-opacity ${
                  active ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                  active
                    ? 'bg-orange-500/15 text-orange-400'
                    : 'bg-white/5 text-neutral-500 group-hover:text-neutral-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Profile + sign out */}
      <div className="p-3 border-t border-white/5 shrink-0 space-y-1">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-semibold uppercase text-white">
            {email.charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-white">
              {email || 'Signed in'}
            </p>
            <p className="text-[11px] text-neutral-500">SuperAdmin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-red-500/10 hover:text-red-400"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
        <p className="px-3 pt-1 text-xs text-neutral-600">v0.1.0 — Dev</p>
      </div>
    </aside>
  );
}