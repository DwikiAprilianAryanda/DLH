'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from '@/components/ThemeToggle';

const MENU = [
  { href: '/pengawas', label: 'Ringkasan TPS', icon: 'dashboard' },
  { href: '/pengawas/lapor', label: 'Lapor Pembersihan', icon: 'photo_camera' },
];

export default function PengawasLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== 'pengawas') {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user || user.role !== 'pengawas') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <span className="material-symbols-outlined text-primary text-3xl animate-spin">
          progress_activity
        </span>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 inset-x-0 z-40 bg-surface border-b border-outline-variant">
        <div className="max-w-5xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">fact_check</span>
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-on-surface leading-tight truncate">
                Panel Pengawas
              </p>
              <p className="text-[12px] text-on-surface-variant leading-tight truncate">
                {user.kecamatan ? `Kecamatan ${user.kecamatan}` : 'Kecamatan belum diatur'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle className="w-9 h-9" />
            <Link
              href="/"
              className="btn-step h-9 px-3 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[13px] font-medium inline-flex items-center gap-1.5"
              title="Buka Portal Warga"
            >
              <span className="material-symbols-outlined text-[17px]">public</span>
              <span className="hidden sm:inline">Portal Warga</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-9 h-9 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface-variant hover:text-error flex items-center justify-center transition-colors"
              aria-label="Keluar"
              title="Keluar"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
        </div>

        <nav className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center gap-2 border-t border-outline-variant/60 overflow-x-auto scrollbar-hide" aria-label="Menu pengawas">
          {MENU.map((m) => {
            const aktif = m.href === '/pengawas' ? pathname === '/pengawas' : pathname.startsWith(m.href);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={aktif ? 'page' : undefined}
                className={`relative flex items-center gap-1.5 sm:gap-2 px-3 py-3 text-[13px] sm:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  aktif
                    ? 'text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{m.icon}</span>
                {m.label}
                {aktif && <span className="absolute bottom-0 inset-x-0 h-[2px] bg-primary" />}
              </Link>
            );
          })}
        </nav>
      </header>

      <main id="main-content" className="pt-32 pb-12 px-4 sm:px-6 max-w-5xl mx-auto">
        {children}
      </main>
    </div>
  );
}
