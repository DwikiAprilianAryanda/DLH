'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/layout/Header';
import { haversineDistance } from '@/lib/geo';
import type { TpsItem } from '@/components/map/TpsMap';

const TpsMap = dynamic(() => import('@/components/map/TpsMap'), { ssr: false });

export default function PetaTpsPage() {
  const [tpsList, setTpsList] = useState<TpsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'granted' | 'denied'>('idle');
  const [selectedKecamatan, setSelectedKecamatan] = useState('Semua');
  const [kebersihan, setKebersihan] = useState<Record<string, string>>({});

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
      } finally {
        setLoading(false);
      }
    };
    const fetchKebersihan = async () => {
      try {
        const res = await fetch('/api/tps/kebersihan');
        const data = await res.json();
        if (Array.isArray(data)) {
          const peta: Record<string, string> = {};
          for (const r of data as { tps_id: string; waktu: string }[]) peta[r.tps_id] = r.waktu;
          setKebersihan(peta);
        }
      } catch (error) {
        console.error('Gagal ambil status kebersihan TPS:', error);
      }
    };
    fetchTps();
    fetchKebersihan();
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

  const kecamatanList = [
    'Semua',
    ...Array.from(new Set(tpsList.map((t) => t.kecamatan))).sort(),
  ];

  const filteredTps =
    selectedKecamatan === 'Semua' ? tpsList : tpsList.filter((t) => t.kecamatan === selectedKecamatan);

  let nearestTpsList: (TpsItem & { distance: number })[] = [];
  if (userLocation) {
    const withDistance = tpsList.map((t) => ({
      ...t,
      distance: haversineDistance(userLocation[0], userLocation[1], t.latitude, t.longitude),
    }));
    withDistance.sort((a, b) => a.distance - b.distance);
    nearestTpsList = withDistance.slice(0, 5);
  }
  const nearestTpsIds = nearestTpsList.map((t) => t.id);

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-12">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-outline-variant">
          <div>
            <h1 className="text-[26px] sm:text-[32px] font-semibold text-on-surface leading-tight">
              Peta TPS Samarinda
            </h1>
            <p className="text-[14px] sm:text-[15px] text-on-surface-variant mt-1">
              Sebaran titik Tempat Pembuangan Sampah dan status pembersihan harian DLH.
            </p>
          </div>
          <p className="text-[14px] text-on-surface-variant font-medium">
            <span className="num font-semibold text-on-surface">{filteredTps.length}</span> titik TPS{' '}
            {selectedKecamatan !== 'Semua' ? `di ${selectedKecamatan}` : 'se-Kota Samarinda'}
          </p>
        </div>

        {/* Filter Kecamatan */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {kecamatanList.map((k) => (
            <button
              type="button"
              key={k}
              onClick={() => setSelectedKecamatan(k)}
              className={`shrink-0 h-9 px-3 sm:px-3.5 rounded-lg text-[12px] sm:text-[13px] font-medium whitespace-nowrap transition-colors border ${
                selectedKecamatan === k
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        {/* Workspace Grid: Controls + Interactive Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Map Frame */}
          <div className="lg:col-span-8 space-y-3 order-1 lg:order-2">
            {loading ? (
              <div className="h-[440px] lg:h-[600px] rounded-2xl bg-surface-container-low border border-outline-variant flex items-center justify-center">
                <p className="text-[14px] text-on-surface-variant">Memuat peta TPS...</p>
              </div>
            ) : (
              <div className="h-[440px] lg:h-[600px] rounded-2xl overflow-hidden border border-outline-variant">
                <TpsMap
                  tpsList={filteredTps}
                  userLocation={userLocation}
                  nearestTpsIds={nearestTpsIds}
                  kebersihan={kebersihan}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-on-surface-variant">
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                Sudah dibersihkan hari ini
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container border border-tertiary inline-block" />
                TPS operasional
              </span>
              {nearestTpsIds.length > 0 && (
                <>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                    TPS terdekat #1
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-secondary inline-block" />
                    4 TPS terdekat lainnya
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Nearest TPS Sidebar */}
          <div className="lg:col-span-4 order-2 lg:order-1">
            <div className="bg-surface border border-outline-variant rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold text-on-surface">Cari TPS terdekat</h2>
                {userLocation && (
                  <button
                    type="button"
                    onClick={handleFindNearest}
                    className="text-[13px] font-medium text-primary hover:underline"
                  >
                    Perbarui
                  </button>
                )}
              </div>

              {!userLocation ? (
                <div className="space-y-4">
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">
                    Aktifkan lokasi GPS untuk menghitung jarak 5 titik TPS terdekat dari posisi Anda sekarang.
                  </p>
                  {gpsStatus === 'denied' && (
                    <p className="text-[13px] text-error font-medium">
                      Akses lokasi tidak tersedia. Pastikan izin lokasi browser aktif.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleFindNearest}
                    disabled={gpsStatus === 'loading'}
                    className="btn-step w-full h-11 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <span className={`material-symbols-outlined text-[18px] ${gpsStatus === 'loading' ? 'animate-spin' : ''}`}>
                      {gpsStatus === 'loading' ? 'progress_activity' : 'my_location'}
                    </span>
                    {gpsStatus === 'loading' ? 'Mencari lokasi...' : 'Aktifkan GPS'}
                  </button>
                </div>
              ) : nearestTpsList.length > 0 ? (
                <div className="divide-y divide-outline-variant">
                  {nearestTpsList.map((tps, idx) => (
                    <div
                      key={tps.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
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
              ) : (
                <p className="text-[14px] text-on-surface-variant">
                  Belum ada data titik TPS di sekitar lokasi Anda.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
