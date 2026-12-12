'use client';

import { Menu } from 'lucide-react';

interface Props {
  onMenuClick?: () => void;
}

// Mobile-only bar: profile and sign out now live in the Sidebar.
export function TopBar({ onMenuClick }: Props) {
  return (
    <header className="lg:hidden h-16 bg-white/80 backdrop-blur border-b border-neutral-200 flex items-center px-4 gap-3 shrink-0">
      <button
        onClick={onMenuClick}
        className="p-2 -ml-2 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 transition"
        aria-label="Open navigation menu"
      >
        <Menu className="w-5 h-5" />
      </button>
      <span className="text-sm font-semibold text-neutral-900">
        Platform Admin
      </span>
    </header>
  );
}