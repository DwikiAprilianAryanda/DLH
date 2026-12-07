'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BottomNav() {
  const pathname = usePathname();

  // Hanya untuk portal warga di mobile; admin & pengawas punya navigasi sendiri
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/pengawas')) {
    return null;
  }

  const navItems = [
    { href: '/', label: 'Beranda', icon: 'home' },
    { href: '/riwayat', label: 'Laporan', icon: 'assignment' },
    { href: '/lapor', label: 'Lapor', icon: 'add_circle' },
    { href: '/peta', label: 'Peta TPS', icon: 'map' },
    { href: '/profil', label: 'Profil', icon: 'person' },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-surface border-t border-outline-variant pb-safe"
      aria-label="Navigasi seluler"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname === item.href || pathname?.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors ${
                isActive
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface font-medium'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 inset-x-3 h-[2px] bg-primary" />
              )}
              <span
                className="material-symbols-outlined text-[21px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {item.icon}
              </span>
              <span className="text-[10.5px] sm:text-[12px] leading-none whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
