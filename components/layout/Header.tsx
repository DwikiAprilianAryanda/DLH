'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useReports } from '@/context/ReportContext';
import ThemeToggle from '@/components/ThemeToggle';

const DESKTOP_NAV = [
  { href: '/', label: 'Beranda' },
  { href: '/peta', label: 'Peta TPS' },
  { href: '/lapor', label: 'Lapor Sampah' },
  { href: '/riwayat', label: 'Laporan Saya' },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const { notifications } = useReports();
  const hasUnread = notifications.some((n) => !n.dibaca);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleConfirmLogout = async () => {
    await logout();
    setShowLogoutConfirm(false);
    router.push('/');
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-surface border-b border-outline-variant pt-safe">
        <div className="h-14 md:h-16 px-3 sm:px-6 max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Mark */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg">
            <div className="w-8 h-8 shrink-0 rounded-lg bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[19px]">eco</span>
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-[16px] sm:text-[18px] tracking-tight text-on-surface leading-none block whitespace-nowrap">
                TROPIS
              </span>
              <span className="hidden sm:block text-[12px] text-on-surface-variant font-medium mt-0.5 truncate">
                Transformasi Rantai Persampahan
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — plain nouns with 2px active bar */}
          <nav className="hidden md:flex items-center gap-1 h-full" aria-label="Navigasi utama">
            {DESKTOP_NAV.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative h-full px-3.5 inline-flex items-center text-[14px] font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-on-surface font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-3.5 h-[2px] bg-primary" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle className="w-9 h-9 md:w-10 md:h-10" />

            <Link
              href="/notifikasi"
              className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low flex items-center justify-center transition-colors relative text-on-surface-variant hover:text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Notifikasi"
              title="Notifikasi"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              {hasUnread && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full" />
              )}
            </Link>

            {!loading && !user && (
              <Link
                href="/login"
                className="btn-step h-9 md:h-10 px-3 sm:px-4 rounded-lg bg-primary text-on-primary text-[13px] sm:text-[14px] font-medium whitespace-nowrap shrink-0 inline-flex items-center justify-center leading-none"
              >
                Login
              </Link>
            )}

            {!loading && user && (
              <>
                {user.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="btn-step h-9 md:h-10 px-3 rounded-lg bg-primary text-on-primary text-[13px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                    title="Buka Dashboard Admin DLH"
                  >
                    <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                    <span className="hidden sm:inline">Panel Admin</span>
                  </Link>
                )}

                {user.role === 'pengawas' && (
                  <Link
                    href="/pengawas"
                    className="btn-step h-9 md:h-10 px-3 rounded-lg bg-primary text-on-primary text-[13px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                    title="Buka Panel Pengawas"
                  >
                    <span className="material-symbols-outlined text-[18px]">fact_check</span>
                    <span className="hidden sm:inline">Panel Pengawas</span>
                  </Link>
                )}

                <Link
                  href="/profil"
                  className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container text-on-surface flex items-center justify-center transition-colors"
                  aria-label="Profil Saya"
                  title={user.full_name}
                >
                  <span className="material-symbols-outlined text-[20px]">person</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(true)}
                  className="w-9 h-9 md:w-10 md:h-10 shrink-0 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface-variant hover:text-error flex items-center justify-center transition-colors"
                  aria-label="Keluar"
                  title="Keluar"
                >
                  <span className="material-symbols-outlined text-[20px]">logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[500] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-surface rounded-2xl p-6 border border-outline-variant space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-[18px] font-semibold text-on-surface">Keluar dari akun TROPIS?</h3>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">
                Anda tetap bisa mengirim laporan sebagai warga tanpa login, tetapi perlu masuk kembali untuk melihat riwayat akun.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="btn-step flex-1 h-11 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface font-medium text-[14px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="btn-step flex-1 h-11 rounded-lg bg-error text-on-error font-medium text-[14px]"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
