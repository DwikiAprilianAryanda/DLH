'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useReports } from '@/context/ReportContext';

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AdminSidebar({ isOpen = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { reports } = useReports();

  const pendingReportsCount = reports.filter((r) => r.status === 'Menunggu Persetujuan').length;

  const navItems = [
    { href: '/admin', label: 'Ringkasan', icon: 'dashboard' },
    { href: '/admin/laporan', label: 'Laporan Pengaduan', icon: 'assignment', badge: pendingReportsCount },
    { href: '/admin/tps', label: 'Data TPS', icon: 'location_on' },
    { href: '/admin/pembersihan-tps', label: 'Laporan Pengawas', icon: 'fact_check' },
    { href: '/admin/armada', label: 'Armada Sampah', icon: 'local_shipping' },
  ];

  const handleLogout = async () => {
    await logout();
    window.location.href = '/admin/login';
  };

  const getInitials = (name?: string) => {
    if (!name) return 'AD';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const sidebarContent = (
    <>
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-outline-variant">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[19px]">eco</span>
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-[16px] text-on-surface tracking-tight leading-none block">
              TROPIS Admin
            </span>
            <span className="text-[12px] text-on-surface-variant block mt-0.5 truncate">
              DLH Kota Samarinda
            </span>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="md:hidden w-9 h-9 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low flex items-center justify-center text-on-surface-variant"
            aria-label="Tutup menu"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Menu admin">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => onClose?.()}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-[14px] font-medium transition-colors ${
                isActive
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {item.icon}
              </span>
              <span className="flex-1 truncate">{item.label}</span>
              {Boolean(item.badge && item.badge > 0) && (
                <span className="num px-2 py-0.5 rounded-md text-[12px] font-semibold bg-error text-on-error">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="pt-3 mt-3 border-t border-outline-variant">
          <Link
            href="/"
            onClick={() => onClose?.()}
            className="flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-[14px] font-medium text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">public</span>
            <span className="flex-1">Portal Warga</span>
            <span className="material-symbols-outlined text-[16px] opacity-60">arrow_outward</span>
          </Link>
        </div>
      </nav>

      {/* Admin Officer Profile Card */}
      <div className="p-4 border-t border-outline-variant bg-surface">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-surface-container text-on-surface border border-outline-variant flex items-center justify-center font-semibold text-[13px] shrink-0">
            {getInitials(user?.full_name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-on-surface truncate">
              {user?.full_name || 'Admin DLH'}
            </p>
            <p className="text-[12px] text-on-surface-variant truncate">
              {user?.email || 'admin@dlh.samarindakota.go.id'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-9 h-9 rounded-lg border border-outline-variant text-on-surface-variant hover:text-error hover:bg-surface-container-low flex items-center justify-center transition-colors shrink-0"
            aria-label="Keluar"
            title="Keluar"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex sticky top-0 h-screen w-[256px] shrink-0 bg-surface-container-low z-40 flex-col border-r border-outline-variant">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onClose}
          />
          <aside className="fixed top-0 bottom-0 left-0 w-[272px] max-w-[85vw] bg-surface-container-low z-50 flex flex-col border-r border-outline-variant">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
