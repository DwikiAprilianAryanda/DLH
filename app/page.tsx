'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { useReports } from '@/context/ReportContext';
import { useAuth } from '@/context/AuthContext';
import { haversineDistance } from '@/lib/geo';
import type { TpsItem } from '@/components/map/TpsMap';

const REPORTS_PER_PAGE = 4;

export default function Home() {
  const { user } = useAuth();
  const { reports } = useReports();

  const [tpsList, setTpsList] = useState<TpsItem[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle');
  const [reportPage, setReportPage] = useState(1);

  useEffect(() => {
    const fetchTps = async () => {
      try {
        const res = await fetch('/api/tps');
        const data = await res.json();
        if (Array.isArray(data)) {
          setTpsList(data);
        }
      } catch (error) {
        console.error('Gagal ambil data TPS:', error);
      }
    };
    fetchTps();
  }, []);

  const handleFindNearest = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }
    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
        setGpsStatus('granted');
      },
      () => setGpsStatus('denied')
    );
  };

  let nearestTpsList: (TpsItem & { distance: number })[] = [];
  if (userLocation && tpsList.length > 0) {
    const withDistance = tpsList.map((t) => ({
      ...t,
      distance: haversineDistance(userLocation[0], userLocation[1], t.latitude, t.longitude),
    }));
    withDistance.sort((a, b) => a.distance - b.distance);
    nearestTpsList = withDistance.slice(0, 5);
  }

  // Hanya tampilkan laporan yang sudah disetujui admin ke beranda publik
  const approvedReports = reports.filter(
    (r) => r.status !== 'Menunggu Persetujuan' && r.status !== 'Ditolak'
  );
  const activeReportsCount = approvedReports.filter(
    (r) => r.status === 'Belum Ditangani' || r.status === 'Proses'
  ).length;
  const cleanedCount = approvedReports.filter((r) => r.status === 'Ditangani').length;

  const totalPages = Math.max(1, Math.ceil(approvedReports.length / REPORTS_PER_PAGE));
  const safePage = Math.min(reportPage, totalPages);
  const paginatedReports = approvedReports.slice(
    (safePage - 1) * REPORTS_PER_PAGE,
    safePage * REPORTS_PER_PAGE
  );

  const getStatusClass = (status: string) => {
    if (status === 'Ditangani') return 'bg-primary-container text-on-primary-container';
    if (status === 'Proses') return 'bg-secondary-container text-on-secondary-container';
    if (status === 'Menunggu Persetujuan') return 'bg-tertiary-container text-on-tertiary-container';
    if (status === 'Ditolak') return 'bg-surface-container-high text-on-surface-variant';
    return 'bg-error-container text-on-error-container';
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-6xl mx-auto space-y-10 md:space-y-14">
        {/* Hero Section — Editorial Civic Hierarchy */}
        <section className="pt-2 md:pt-6 pb-8 border-b border-outline-variant">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-4">
              <p className="hero-enter text-[13px] font-medium text-on-surface-variant">
                {user
                  ? `Halo, ${user.full_name.split(' ')[0]} · Dinas Lingkungan Hidup Kota Samarinda`
                  : 'Dinas Lingkungan Hidup Kota Samarinda'}
              </p>
              <h1 className="hero-enter text-[30px] sm:text-[38px] lg:text-[44px] font-semibold text-on-surface leading-[1.12]">
                Pelaporan sampah dan pemetaan TPS Kota Samarinda.
              </h1>
              <p className="hero-enter-delay-1 text-[15px] sm:text-[16px] text-on-surface-variant leading-relaxed max-w-2xl">
                Laporkan tumpukan sampah liar langsung dengan lokasi presisi tanpa perlu akun, atau temukan titik TPS terdekat yang beroperasi di sekitar Anda.
              </p>
              <div className="hero-enter-delay-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href="/lapor"
                  className="btn-step h-11 px-5 rounded-lg bg-primary text-on-primary text-[14px] font-medium inline-flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[19px]">add_a_photo</span>
                  Laporkan Sampah
                </Link>
                <Link
                  href="/peta"
                  className="btn-step h-11 px-5 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[14px] font-medium inline-flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[19px]">map</span>
                  Lihat Peta TPS
                </Link>
              </div>
            </div>

            {/* Live Civic Metric Strip — 1px hairlines, tabular-nums, single-line labels */}
            <div className="lg:col-span-5 hero-enter-delay-2">
              <div className="grid grid-cols-3 border border-outline-variant rounded-xl bg-surface divide-x divide-outline-variant">
                <div className="p-3 sm:p-5 min-w-0">
                  <p className="text-[11px] sm:text-[13px] text-on-surface-variant font-medium whitespace-nowrap truncate">
                    Laporan aktif
                  </p>
                  <p className="num text-[22px] sm:text-[30px] font-semibold text-on-surface mt-1 leading-none">
                    {activeReportsCount}
                  </p>
                </div>
                <div className="p-3 sm:p-5 min-w-0">
                  <p className="text-[11px] sm:text-[13px] text-on-surface-variant font-medium whitespace-nowrap truncate">
                    Ditangani
                  </p>
                  <p className="num text-[22px] sm:text-[30px] font-semibold text-primary mt-1 leading-none">
                    {cleanedCount}
                  </p>
                </div>
                <div className="p-3 sm:p-5 min-w-0">
                  <p className="text-[11px] sm:text-[13px] text-on-surface-variant font-medium whitespace-nowrap truncate">
                    Titik TPS
                  </p>
                  <p className="num text-[22px] sm:text-[30px] font-semibold text-on-surface mt-1 leading-none">
                    {tpsList.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Workspace: Nearest TPS Finder + Paginated Recent Reports */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: TPS Terdekat */}
          <div className="lg:col-span-5 min-w-0 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[17px] sm:text-[20px] font-semibold text-on-surface whitespace-nowrap">TPS terdekat</h2>
              <Link href="/peta" className="text-[13px] sm:text-[14px] font-medium text-primary hover:underline whitespace-nowrap shrink-0">
                Buka peta
              </Link>
            </div>

            <div className="bg-surface border border-outline-variant rounded-xl p-5 space-y-4">
              {!userLocation ? (
                <div className="space-y-4">
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">
                    Aktifkan lokasi perangkat untuk menampilkan 5 titik Tempat Pembuangan Sampah terdekat beserta jaraknya dari posisi Anda.
                  </p>
                  {gpsStatus === 'denied' && (
                    <p className="text-[13px] text-error font-medium">
                      Akses lokasi ditolak. Izinkan akses GPS di browser lalu coba kembali.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleFindNearest}
                    disabled={gpsStatus === 'loading'}
                    className="btn-step w-full sm:w-auto h-11 px-4 rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container text-on-surface text-[14px] font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <span className={`material-symbols-outlined text-[18px] ${gpsStatus === 'loading' ? 'animate-spin' : ''}`}>
                      {gpsStatus === 'loading' ? 'progress_activity' : 'my_location'}
                    </span>
                    {gpsStatus === 'loading' ? 'Mencari lokasi...' : 'Cari TPS Terdekat'}
                  </button>
                </div>
              ) : nearestTpsList.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
                    <span className="text-[13px] font-medium text-on-surface-variant">
                      5 TPS terdekat dari lokasi Anda
                    </span>
                    <button
                      type="button"
                      onClick={handleFindNearest}
                      className="text-[13px] font-medium text-primary hover:underline"
                    >
                      Perbarui
                    </button>
                  </div>
                  <div className="divide-y divide-outline-variant">
                    {nearestTpsList.map((tps, idx) => (
                      <div
                        key={tps.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`num shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-[12px] font-semibold ${
                              idx === 0
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface-container-low text-on-surface-variant border border-outline-variant'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium text-on-surface truncate">{tps.nama}</p>
                            <p className="text-[13px] text-on-surface-variant truncate">{tps.kecamatan}</p>
                          </div>
                        </div>
                        <span className="num shrink-0 text-[13px] font-medium text-on-surface">
                          {tps.distance < 1
                            ? `${Math.round(tps.distance * 1000)} m`
                            : `${tps.distance.toFixed(1)} km`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[14px] text-on-surface-variant">
                  Belum ada data titik TPS di sekitar lokasi Anda.
                </p>
              )}
            </div>

            {/* Direct Info Box — Gotong Royong & Layanan */}
            <div className="border-t border-outline-variant pt-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[14px] font-medium text-on-surface">Butuh armada untuk kerja bakti?</p>
                <p className="text-[13px] text-on-surface-variant mt-0.5">
                  Ajukan permohonan dukungan gotong royong melalui formulir laporan.
                </p>
              </div>
              <Link
                href="/lapor"
                className="shrink-0 text-[14px] font-medium text-primary hover:underline whitespace-nowrap"
              >
                Ajukan &rarr;
              </Link>
            </div>
          </div>

          {/* Right Column: Recent Public Reports — Horizontal swipe on mobile, 2x2 Paginated Grid on Desktop */}
          <div className="lg:col-span-7 min-w-0 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5 min-w-0">
                <h2 className="text-[17px] sm:text-[20px] font-semibold text-on-surface truncate">Laporan warga</h2>
                {approvedReports.length > 0 && (
                  <span className="num text-[12px] sm:text-[13px] text-on-surface-variant shrink-0">
                    ({approvedReports.length})
                  </span>
                )}
              </div>
              <Link href="/riwayat" className="text-[13px] sm:text-[14px] font-medium text-primary hover:underline whitespace-nowrap shrink-0">
                Riwayat saya
              </Link>
            </div>

            {approvedReports.length === 0 ? (
              <div className="bg-surface border border-outline-variant rounded-xl p-10 text-center space-y-3">
                <p className="text-[15px] font-medium text-on-surface">Belum ada laporan terverifikasi</p>
                <p className="text-[14px] text-on-surface-variant">
                  Laporan sampah yang telah disetujui admin DLH akan tampil di sini.
                </p>
              </div>
            ) : (
              <>
                <div className="flex sm:grid sm:grid-cols-2 gap-3.5 sm:gap-4 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-hide">
                  {paginatedReports.map((report) => (
                    <Link
                      key={report.id}
                      href={`/laporan/${report.id}`}
                      className="card-interactive photo-zoom-wrap shrink-0 w-[82%] sm:w-auto snap-start group bg-surface border border-outline-variant rounded-xl overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[16/10] w-full bg-surface-container-low overflow-hidden">
                        <img
                          src={report.foto_url}
                          alt={report.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`px-2 py-0.5 rounded-md text-[12px] font-medium ${getStatusClass(report.status)}`}>
                              {report.status}
                            </span>
                            <span className="text-[12px] text-on-surface-variant truncate">
                              {report.kecamatan}
                            </span>
                          </div>
                          <h3 className="text-[15px] font-semibold text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
                            {report.title}
                          </h3>
                          <p className="text-[14px] text-on-surface-variant line-clamp-2 leading-relaxed">
                            {report.description}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Pagination Bar — Always single-line even on 320px Android */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
                    <p className="text-[12px] sm:text-[13px] text-on-surface-variant whitespace-nowrap">
                      <span className="hidden sm:inline">Halaman </span>
                      <span className="num font-semibold text-on-surface">{safePage}</span>
                      <span className="hidden sm:inline"> dari </span>
                      <span className="sm:hidden"> / </span>
                      <span className="num font-semibold text-on-surface">{totalPages}</span>
                    </p>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setReportPage((p) => Math.max(1, p - 1))}
                        disabled={safePage <= 1}
                        className="btn-step h-9 px-2.5 sm:px-3 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[12px] sm:text-[13px] font-medium inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-40 disabled:pointer-events-none"
                      >
                        <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                        Sebelumnya
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportPage((p) => Math.min(totalPages, p + 1))}
                        disabled={safePage >= totalPages}
                        className="btn-step h-9 px-2.5 sm:px-3 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[12px] sm:text-[13px] font-medium inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-40 disabled:pointer-events-none"
                      >
                        Berikutnya
                        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
