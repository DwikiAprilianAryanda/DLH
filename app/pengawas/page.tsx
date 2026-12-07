'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import type { TpsItem } from '@/components/map/TpsMap';
import { awalHariWita, formatWaktuWita } from '@/lib/waktu';

interface RiwayatItem {
  id: string;
  tps_nama: string;
  catatan: string | null;
  laporan_id: string | null;
  created_at: string;
}

export default function PengawasDashboardPage() {
  const { user } = useAuth();
  const kecamatan = user?.kecamatan ?? null;

  const [tpsList, setTpsList] = useState<TpsItem[]>([]);
  const [kebersihan, setKebersihan] = useState<Record<string, string>>({});
  const [riwayat, setRiwayat] = useState<RiwayatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const [rTps, rBersih, rRiwayat] = await Promise.all([
          fetch('/api/tps'),
          fetch('/api/tps/kebersihan'),
          fetch('/api/pengawas/laporan-tps'),
        ]);
        const [dTps, dBersih, dRiwayat] = await Promise.all([
          rTps.json(),
          rBersih.json(),
          rRiwayat.json(),
        ]);
        if (batal) return;

        if (Array.isArray(dTps)) setTpsList(dTps);
        if (Array.isArray(dBersih)) {
          const peta: Record<string, string> = {};
          for (const r of dBersih as { tps_id: string; waktu: string }[]) peta[r.tps_id] = r.waktu;
          setKebersihan(peta);
        }
        if (Array.isArray(dRiwayat)) setRiwayat(dRiwayat);
        setError('');
      } catch (e) {
        console.error('Gagal memuat dashboard pengawas:', e);
        if (!batal) setError('Data gagal dimuat. Periksa koneksi lalu muat ulang halaman.');
      } finally {
        if (!batal) setLoading(false);
      }
    })();
    return () => {
      batal = true;
    };
  }, []);

  const awalHari = useMemo(() => awalHariWita(), []);
  const bersihHariIni = (id: string) => {
    const w = kebersihan[id];
    return !!w && new Date(w) >= awalHari;
  };

  const tpsWilayah = useMemo(
    () => (kecamatan ? tpsList.filter((t) => t.kecamatan === kecamatan) : []),
    [tpsList, kecamatan]
  );
  const jumlahBersih = tpsWilayah.filter((t) => bersihHariIni(t.id)).length;
  const belumHariIni = tpsWilayah
    .filter((t) => !bersihHariIni(t.id))
    .sort((a, b) => a.nama.localeCompare(b.nama));

  if (!kecamatan) {
    return (
      <div className="bg-error-container text-on-error-container rounded-xl p-5 text-[14px] font-medium">
        Akun ini belum memiliki kecamatan tugas. Hubungi admin DLH untuk mengaturnya.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-outline-variant">
        <div>
          <h1 className="text-[24px] font-semibold text-on-surface leading-tight">
            Halo, {user?.full_name}
          </h1>
          <p className="text-[14px] text-on-surface-variant mt-1">
            Pemantauan kebersihan TPS wilayah Kecamatan {kecamatan} hari ini.
          </p>
        </div>
        <Link
          href="/pengawas/lapor"
          className="btn-step h-11 px-4 rounded-lg bg-primary text-on-primary font-medium text-[14px] inline-flex items-center justify-center gap-2 self-start sm:self-auto shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
          Lapor Pembersihan TPS
        </Link>
      </div>

      {error && (
        <div className="bg-error-container text-on-error-container rounded-xl p-4 text-[14px] font-medium">
          {error}
        </div>
      )}

      {/* Unified 3-Column Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-surface border border-outline-variant rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-outline-variant">
        <div className="p-5">
          <p className="text-[13px] font-medium text-on-surface-variant">Total TPS di wilayah Anda</p>
          <p className="num text-[30px] font-semibold text-on-surface mt-1.5 leading-none">
            {loading ? '–' : tpsWilayah.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-[13px] font-medium text-on-surface-variant">Sudah bersih hari ini</p>
          <p className="num text-[30px] font-semibold text-primary mt-1.5 leading-none">
            {loading ? '–' : jumlahBersih}
          </p>
        </div>
        <div className="p-5">
          <p className="text-[13px] font-medium text-on-surface-variant">Belum dilaporkan hari ini</p>
          <p className="num text-[30px] font-semibold text-tertiary mt-1.5 leading-none">
            {loading ? '–' : belumHariIni.length}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* TPS Belum Dilaporkan Hari Ini */}
        <section className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-on-surface">TPS belum dilaporkan hari ini</h2>
              <p className="text-[13px] text-on-surface-variant">Daftar patroli harian Kecamatan {kecamatan}.</p>
            </div>
            <span className="num px-2.5 py-0.5 rounded-md bg-tertiary-container text-on-tertiary-container text-[12px] font-medium shrink-0">
              {belumHariIni.length} TPS
            </span>
          </div>

          {loading ? (
            <div className="p-6 text-[14px] text-on-surface-variant">Memuat data TPS...</div>
          ) : belumHariIni.length === 0 ? (
            <div className="p-6 text-center text-[14px] font-medium text-primary">
              Seluruh TPS di wilayah Anda sudah dilaporkan bersih hari ini.
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant max-h-[30rem] overflow-y-auto">
              {belumHariIni.map((t) => (
                <li
                  key={t.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-container-low transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-on-surface truncate">{t.nama}</p>
                    <p className="text-[13px] text-on-surface-variant mt-0.5">
                      {kebersihan[t.id]
                        ? `Terakhir dibersihkan ${formatWaktuWita(kebersihan[t.id])}`
                        : 'Belum pernah dilaporkan bersih'}
                    </p>
                  </div>
                  <Link
                    href={`/pengawas/lapor?tps=${encodeURIComponent(t.id)}`}
                    className="btn-step shrink-0 h-9 px-3.5 rounded-lg bg-primary text-on-primary text-[13px] font-medium inline-flex items-center"
                  >
                    Lapor Bersih
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Riwayat Laporan Pengawas */}
        <section className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-on-surface">Riwayat laporan saya</h2>
            <Link href="/pengawas/lapor" className="text-[13px] font-medium text-primary hover:underline">
              + Buat baru
            </Link>
          </div>
          {loading ? (
            <div className="p-6 text-[14px] text-on-surface-variant">Memuat riwayat...</div>
          ) : riwayat.length === 0 ? (
            <div className="p-6 text-center text-[14px] text-on-surface-variant">
              Belum ada riwayat laporan pembersihan TPS dari akun ini.
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant max-h-[30rem] overflow-y-auto">
              {riwayat.map((r) => (
                <li key={r.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[14px] font-medium text-on-surface break-words">{r.tps_nama}</p>
                    <span className="num text-[12px] text-on-surface-variant shrink-0">
                      {formatWaktuWita(r.created_at)}
                    </span>
                  </div>
                  {r.catatan && (
                    <p className="text-[13px] text-on-surface-variant leading-relaxed">
                      {r.catatan}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
