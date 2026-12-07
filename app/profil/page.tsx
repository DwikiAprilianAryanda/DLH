'use client';

import Link from 'next/link';
import Header from '@/components/layout/Header';
import { useAuth } from '@/context/AuthContext';
import { useReports } from '@/context/ReportContext';

export default function ProfilPage() {
  const { user, loading: authLoading } = useAuth();
  const { reports } = useReports();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Header />
        <main id="main-content" className="pt-24 px-4 sm:px-6 max-w-3xl mx-auto">
          <p className="text-[14px] text-on-surface-variant text-center py-12">Memuat profil...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Header />
        <main id="main-content" className="pt-24 px-4 sm:px-6 max-w-md mx-auto">
          <div className="bg-surface border border-outline-variant rounded-xl p-6 sm:p-8 space-y-4">
            <h1 className="text-[22px] font-semibold text-on-surface">Masuk ke akun Anda</h1>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Login untuk mengelola profil, melihat riwayat laporan pribadi, dan mengakses panel peran Anda.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <Link
                href="/login"
                className="btn-step h-11 px-5 rounded-lg bg-primary text-on-primary text-[14px] font-medium inline-flex items-center justify-center"
              >
                Login
              </Link>
              <Link
                href="/daftar"
                className="btn-step h-11 px-5 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[14px] font-medium inline-flex items-center justify-center"
              >
                Daftar Akun
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const myReports = reports.filter((r) => r.user_id === user.id);
  const totalLaporan = myReports.length;
  const selesaiCount = myReports.filter((r) => r.status === 'Ditangani').length;
  const aktifCount = myReports.filter(
    (r) => r.status === 'Belum Ditangani' || r.status === 'Proses'
  ).length;

  const initials = user.full_name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-3xl mx-auto space-y-6">
        {/* Profile Header */}
        <div className="bg-surface border border-outline-variant rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center font-semibold text-[20px] shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="text-[20px] font-semibold text-on-surface truncate">{user.full_name}</h1>
              <p className="text-[14px] text-on-surface-variant truncate">{user.email}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {user.role === 'pengawas' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container text-[12px] font-medium">
                    Pengawas{user.kecamatan ? ` · Kecamatan ${user.kecamatan}` : ''}
                  </span>
                ) : user.role === 'admin' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container text-[12px] font-medium">
                    Admin DLH Kota Samarinda
                  </span>
                ) : (
                  user.kecamatan && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface-variant text-[12px] font-medium">
                      Kecamatan {user.kecamatan}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          <Link
            href="/profil/edit"
            className="btn-step h-10 px-4 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[14px] font-medium inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Edit Profil
          </Link>
        </div>

        {/* Stat Strip — 1px vertical hairlines */}
        <div className="grid grid-cols-3 bg-surface border border-outline-variant rounded-xl divide-x divide-outline-variant">
          <div className="p-3 sm:p-5 min-w-0">
            <p className="text-[11px] sm:text-[13px] text-on-surface-variant font-medium whitespace-nowrap truncate">
              Total laporan
            </p>
            <p className="num text-[22px] sm:text-[28px] font-semibold text-on-surface mt-1 leading-none">
              {totalLaporan}
            </p>
          </div>
          <div className="p-3 sm:p-5 min-w-0">
            <p className="text-[11px] sm:text-[13px] text-on-surface-variant font-medium whitespace-nowrap truncate">
              Ditangani
            </p>
            <p className="num text-[22px] sm:text-[28px] font-semibold text-primary mt-1 leading-none">
              {selesaiCount}
            </p>
          </div>
          <div className="p-3 sm:p-5 min-w-0">
            <p className="text-[11px] sm:text-[13px] text-on-surface-variant font-medium whitespace-nowrap truncate">
              Sedang aktif
            </p>
            <p className="num text-[22px] sm:text-[28px] font-semibold text-tertiary mt-1 leading-none">
              {aktifCount}
            </p>
          </div>
        </div>

        {/* Menu List — Hairline Rows */}
        <div className="bg-surface border border-outline-variant rounded-xl divide-y divide-outline-variant overflow-hidden">
          <Link
            href="/riwayat"
            className="flex items-center justify-between px-5 py-4 hover:bg-surface-container-low transition-colors text-[14px] font-medium text-on-surface"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">assignment</span>
              Riwayat Laporan Saya
            </div>
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">chevron_right</span>
          </Link>

          <Link
            href="/peta"
            className="flex items-center justify-between px-5 py-4 hover:bg-surface-container-low transition-colors text-[14px] font-medium text-on-surface"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px]">map</span>
              Peta TPS Samarinda
            </div>
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">chevron_right</span>
          </Link>

          {user.role === 'pengawas' && (
            <Link
              href="/pengawas"
              className="flex items-center justify-between px-5 py-4 bg-primary-container/40 hover:bg-primary-container/70 transition-colors text-[14px] font-semibold text-on-primary-container"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">fact_check</span>
                Buka Panel Pengawas
              </div>
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </Link>
          )}

          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="flex items-center justify-between px-5 py-4 bg-primary-container/40 hover:bg-primary-container/70 transition-colors text-[14px] font-semibold text-on-primary-container"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                Buka Dashboard Admin DLH
              </div>
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </Link>
          )}

          <a
            href="https://dlh.samarindakota.go.id"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-5 py-4 hover:bg-surface-container-low transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="material-symbols-outlined text-on-surface-variant text-[20px] shrink-0">public</span>
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-on-surface">Website Resmi DLH Kota Samarinda</p>
                <p className="text-[13px] text-on-surface-variant truncate">
                  Portal informasi publik, regulasi, dan layanan lingkungan hidup
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0">open_in_new</span>
          </a>
        </div>
      </main>
    </div>
  );
}
