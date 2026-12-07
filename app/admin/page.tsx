'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { KECAMATAN_SAMARINDA } from '@/lib/mock-data';
import { useReports } from '@/context/ReportContext';
import RekapTabs from '@/components/admin/RekapTabs';
import { computeCriticalTps } from '@/components/admin/CriticalTpsList';
import type { SurveiItem } from '@/components/admin/SurveyRecapChart';
import type { TpsItem } from '@/components/map/TpsMap';

const EcoMap = dynamic(() => import('@/components/map/EcoMap'), { ssr: false });

export default function AdminDashboardPage() {
  const { reports, armada } = useReports();
  const [selectedKecamatan, setSelectedKecamatan] = useState('Semua Kecamatan');
  const [surveiList, setSurveiList] = useState<SurveiItem[]>([]);
  const [tpsList, setTpsList] = useState<TpsItem[]>([]);

  useEffect(() => {
    const fetchSurvei = async () => {
      try {
        const res = await fetch('/api/admin/survei');
        if (res.ok) {
          setSurveiList(await res.json());
        }
      } catch (error) {
        console.error('Gagal ambil data survei:', error);
      }
    };

    const fetchTps = async () => {
      try {
        const res = await fetch('/api/tps');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setTpsList(data);
        }
      } catch (error) {
        console.error('Gagal ambil data TPS:', error);
      }
    };

    fetchSurvei();
    fetchTps();
  }, []);

  const filteredReports = reports.filter((r) => {
    if (selectedKecamatan !== 'Semua Kecamatan' && r.kecamatan !== selectedKecamatan) {
      return false;
    }
    return true;
  });

  // Kalkulasi Area Kritis bulan berjalan (reset otomatis setiap awal bulan)
  const criticalTpsList = useMemo(
    () => computeCriticalTps(reports, tpsList, selectedKecamatan),
    [reports, tpsList, selectedKecamatan]
  );
  const topCritical = criticalTpsList[0];

  const pendingApprovalCount = reports.filter((r) => r.status === 'Menunggu Persetujuan').length;
  const completedCount = reports.filter((r) => r.status === 'Ditangani').length;
  const completionRate = reports.length > 0 ? Math.round((completedCount / reports.length) * 100) : 0;
  const activeArmadaCount = armada.filter((a) => a.status === 'Bertugas').length;

  return (
    <div className="space-y-6">
      {/* Page Filter Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold text-on-surface leading-tight">
            Pantauan Operasional
          </h2>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Data laporan masyarakat, status armada, dan titik area kritis Kota Samarinda.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label htmlFor="admin-kec-filter" className="text-[13px] font-medium text-on-surface-variant whitespace-nowrap">
            Wilayah:
          </label>
          <select
            id="admin-kec-filter"
            value={selectedKecamatan}
            onChange={(e) => setSelectedKecamatan(e.target.value)}
            className="h-10 px-3 bg-surface border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="Semua Kecamatan">Semua Kecamatan</option>
            {KECAMATAN_SAMARINDA.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Unified 4-Column Operational Metric Strip (100% real data, tabular-nums, hairline dividers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-surface border border-outline-variant rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-outline-variant">
        {/* Total Laporan */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <p className="text-[13px] font-medium text-on-surface-variant">Total laporan masuk</p>
          <div>
            <p className="num text-[32px] font-semibold text-on-surface leading-none">
              {reports.length}
            </p>
            <p className="num text-[13px] text-on-surface-variant mt-2">
              {completionRate}% selesai ditangani ({completedCount})
            </p>
          </div>
        </div>

        {/* Menunggu Persetujuan (ACC) */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-on-surface-variant">Menunggu persetujuan</p>
            <Link href="/admin/laporan" className="text-[13px] font-medium text-primary hover:underline">
              Tinjau &rarr;
            </Link>
          </div>
          <div>
            <p
              className={`num text-[32px] font-semibold leading-none ${
                pendingApprovalCount > 0 ? 'text-tertiary' : 'text-on-surface'
              }`}
            >
              {pendingApprovalCount}
            </p>
            <p className="text-[13px] text-on-surface-variant mt-2">
              {pendingApprovalCount > 0 ? 'Perlu verifikasi admin' : 'Semua laporan telah ditinjau'}
            </p>
          </div>
        </div>

        {/* Area Kritis Bulan Ini */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <p className="text-[13px] font-medium text-on-surface-variant">Area kritis bulan ini</p>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="num text-[32px] font-semibold text-error leading-none">
                {topCritical ? topCritical.reportCount : 0}
              </span>
              <span className="text-[13px] text-on-surface-variant">laporan</span>
            </div>
            <p
              className="text-[13px] font-medium text-on-surface truncate mt-2"
              title={topCritical?.tps.nama}
            >
              {topCritical ? topCritical.tps.nama : 'Semua area terkendali'}
            </p>
          </div>
        </div>

        {/* Armada Bertugas */}
        <div className="p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-on-surface-variant">Armada bertugas</p>
            <Link href="/admin/armada" className="text-[13px] font-medium text-primary hover:underline">
              Kelola &rarr;
            </Link>
          </div>
          <div>
            <p className="num text-[32px] font-semibold text-primary leading-none">
              {activeArmadaCount}
              <span className="text-[18px] text-on-surface-variant font-normal">/{armada.length}</span>
            </p>
            <p className="num text-[13px] text-on-surface-variant mt-2">
              {armada.filter((a) => a.status === 'Tersedia').length} unit tersedia di pool
            </p>
          </div>
        </div>
      </div>

      {/* Portal Resmi Cartrack Fleet Management — Clean Horizontal Strip */}
      <div className="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-lg border border-outline-variant bg-surface-container-low text-on-surface flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]">satellite_alt</span>
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-on-surface">
              Portal Resmi Cartrack Fleet Management
            </h3>
            <p className="text-[14px] text-on-surface-variant mt-0.5">
              Pantau pelacakan GPS live, telematika BBM, dan riwayat rute armada DLH Samarinda di portal resmi Cartrack.
            </p>
          </div>
        </div>
        <a
          href="https://fleetweb-id.cartrack.com/login"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-step shrink-0 h-10 px-4 rounded-lg bg-primary text-on-primary font-medium text-[14px] inline-flex items-center gap-2 whitespace-nowrap"
        >
          <span>Buka Portal Cartrack</span>
          <span className="material-symbols-outlined text-[17px]">open_in_new</span>
        </a>
      </div>

      {/* Rekapitulasi: Area Kritis, Laporan Bulanan, Survey Kepuasan */}
      <RekapTabs
        reports={reports}
        surveiList={surveiList}
        tpsList={tpsList}
        armadaList={armada}
        selectedKecamatan={selectedKecamatan}
      />

      {/* Peta Sebaran Laporan Sampah */}
      <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-on-surface">
              Peta Sebaran Laporan Sampah
            </h3>
            <p className="text-[13px] text-on-surface-variant">
              Titik pengaduan aktif dan progres penanganan di wilayah Samarinda.
            </p>
          </div>
          <span className="num text-[13px] font-medium text-on-surface-variant">
            {filteredReports.filter((r) => r.status !== 'Ditolak').length} titik terpantau
          </span>
        </div>
        <div className="h-[540px] relative">
          <EcoMap reports={filteredReports} />
        </div>
      </div>
    </div>
  );
}
