'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from '@/components/ThemeToggle';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (loading) return;
    if (isLoginPage) return;
    if (!user || user.role !== 'admin') {
      router.replace('/admin/login');
    }
  }, [loading, user, isLoginPage, router]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <span className="material-symbols-outlined text-primary text-3xl animate-spin">
          progress_activity
        </span>
      </div>
    );
  }

  const getPageTitle = () => {
    if (pathname === '/admin') return 'Ringkasan Operasional DLH Samarinda';
    if (pathname === '/admin/laporan') return 'Laporan Pengaduan & Disposisi';
    if (pathname === '/admin/tps') return 'Data & Lokasi TPS';
    if (pathname === '/admin/pembersihan-tps') return 'Laporan Pembersihan TPS';
    if (pathname === '/admin/armada') return 'Armada Sampah DLH';
    return 'Panel Admin DLH Samarinda';
  };

  const todayLabel = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-surface border-b border-outline-variant px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden w-10 h-10 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low flex items-center justify-center text-on-surface shrink-0"
              aria-label="Buka menu navigasi"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            <h1 className="font-semibold text-[15px] sm:text-[16px] text-on-surface truncate">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-[13px] text-on-surface-variant font-medium">
              {todayLabel}
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main id="main-content" className="p-4 sm:p-6 lg:p-8 flex-1 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
