'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { awalHariWita, formatWaktuWita } from '@/lib/waktu';

export interface TpsItem {
  id: string;
  nama: string;
  kecamatan: string;
  latitude: number;
  longitude: number;
  bangunan: string | null;
  mobilitas: string | null;
  jumlah_bak: number | null;
  jenis: string | null;
  jam_buka: string | null;
  jam_tutup: string | null;
}

const tpsIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center cursor-pointer drop-shadow-md hover:scale-110 transition-transform">
      <div class="w-7 h-7 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center border-2 border-white shadow-md z-10">
        <span class="material-symbols-outlined text-[16px]">delete</span>
      </div>
      <div class="absolute w-2.5 h-2.5 bg-tertiary-container rotate-45 -bottom-1 z-0 shadow-sm border border-white"></div>
    </div>
  `,
  className: 'custom-leaflet-marker',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

// TPS yang sudah dilaporkan pengawas dibersihkan hari ini (WITA): hijau + tanda centang.
const cleanedIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center cursor-pointer drop-shadow-md hover:scale-110 transition-transform">
      <div class="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center border-2 border-white shadow-md z-10">
        <span class="material-symbols-outlined text-[16px]">check_circle</span>
      </div>
      <div class="absolute w-2.5 h-2.5 bg-emerald-600 rotate-45 -bottom-1 z-0 shadow-sm border border-white"></div>
    </div>
  `,
  className: 'custom-leaflet-marker',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

const nearestIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center cursor-pointer drop-shadow-lg">
      <div class="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center border-2 border-white shadow-lg z-10">
        <span class="material-symbols-outlined text-[20px]">delete</span>
      </div>
      <div class="absolute w-3 h-3 bg-primary rotate-45 -bottom-1 z-0 shadow-sm border border-white"></div>
    </div>
  `,
  className: 'custom-leaflet-marker',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

// Untuk 4 TPS terdekat lainnya (peringkat 2-5), beda dari TPS terdekat #1
// dan dari TPS biasa, supaya kelihatan sebagai "kandidat terdekat" di peta.
const nearbyIcon = L.divIcon({
  html: `
    <div class="relative flex items-center justify-center cursor-pointer drop-shadow-md hover:scale-110 transition-transform">
      <div class="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center border-2 border-white shadow-md z-10">
        <span class="material-symbols-outlined text-[17px]">delete</span>
      </div>
      <div class="absolute w-2.5 h-2.5 bg-secondary rotate-45 -bottom-1 z-0 shadow-sm border border-white"></div>
    </div>
  `,
  className: 'custom-leaflet-marker',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const userIcon = L.divIcon({
  html: `<div class="w-5 h-5 rounded-full bg-error border-[3px] border-white shadow-lg"></div>`,
  className: 'custom-leaflet-marker',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const DEFAULT_CENTER: [number, number] = [-0.5021, 117.1536];

function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  const lat = center[0];
  const lng = center[1];
  useEffect(() => {
    const cur = map.getCenter();
    if (Math.abs(cur.lat - lat) > 0.0005 || Math.abs(cur.lng - lng) > 0.0005) {
      map.flyTo([lat, lng], 15, { duration: 1.0 });
    }
  }, [lat, lng, map]);
  return null;
}

interface TpsMapProps {
  tpsList: TpsItem[];
  userLocation?: [number, number] | null;
  /** @deprecated pakai nearestTpsIds (array terurut, item pertama = paling dekat) */
  nearestTpsId?: string | null;
  /** Daftar id TPS terdekat terurut dari yang paling dekat. Item [0] = TPS terdekat #1, [1..4] = 4 TPS terdekat lainnya. */
  nearestTpsIds?: string[];
  center?: [number, number];
  /** tps_id -> waktu (ISO) terakhir dilaporkan pengawas sudah dibersihkan. Dari GET /api/tps/kebersihan. */
  kebersihan?: Record<string, string>;
}

export default function TpsMap({
  tpsList,
  userLocation,
  nearestTpsId,
  nearestTpsIds,
  center = DEFAULT_CENTER,
  kebersihan,
}: TpsMapProps) {
  const nearIds = nearestTpsIds ?? (nearestTpsId ? [nearestTpsId] : []);
  const mapCenter = userLocation || center;
  const awalHari = awalHariWita();

  const validTpsList = (tpsList || []).filter(
    (t) =>
      typeof t?.latitude === 'number' &&
      typeof t?.longitude === 'number' &&
      !isNaN(t.latitude) &&
      !isNaN(t.longitude) &&
      t.latitude >= -90 &&
      t.latitude <= 90 &&
      t.longitude >= -180 &&
      t.longitude <= 180
  );

  return (
    <div className="relative w-full h-full min-h-[400px]">
      <MapContainer
        center={mapCenter}
        zoom={13}
        scrollWheelZoom={true}
        fadeAnimation={false}
        className="w-full h-full rounded-xl overflow-hidden"
      >
        <MapRecenter center={mapCenter} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userLocation && (
          <Marker position={userLocation} icon={userIcon}>
            <Popup>Lokasi Anda</Popup>
          </Marker>
        )}

        {validTpsList.map((tps) => {
          const rank = nearIds.indexOf(tps.id);
          const waktuBersih = kebersihan?.[tps.id];
          const bersihHariIni = !!waktuBersih && new Date(waktuBersih) >= awalHari;
          const icon =
            rank === 0
              ? nearestIcon
              : rank > 0
              ? nearbyIcon
              : bersihHariIni
              ? cleanedIcon
              : tpsIcon;
          return (
          <Marker
            key={tps.id}
            position={[tps.latitude, tps.longitude]}
            icon={icon}
          >
            <Popup>
              <div className="p-1 min-w-[180px] font-sans">
                <h4 className="font-semibold text-sm text-on-surface mb-1">{tps.nama}</h4>
                <p className="text-xs text-on-surface-variant mb-1">{tps.kecamatan}</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {tps.bangunan && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-medium">
                      {tps.bangunan}
                    </span>
                  )}
                  {tps.mobilitas && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-medium">
                      {tps.mobilitas}
                    </span>
                  )}
                </div>
                {(tps.jam_buka || tps.jam_tutup) && (
                  <p className="text-[11px] text-on-surface-variant mt-1.5">
                    Jam Operasional: {tps.jam_buka || '-'} - {tps.jam_tutup || '-'}
                  </p>
                )}
                {kebersihan && (
                  waktuBersih ? (
                    <p
                      className={`text-[11px] font-semibold mt-1.5 ${
                        bersihHariIni ? 'text-emerald-700' : 'text-on-surface-variant'
                      }`}
                    >
                      {bersihHariIni ? 'Sudah dibersihkan' : 'Terakhir dibersihkan'}
                      <br />
                      {formatWaktuWita(waktuBersih)}
                    </p>
                  ) : (
                    <p className="text-[11px] text-on-surface-variant mt-1.5">
                      Belum ada laporan pembersihan
                    </p>
                  )
                )}
              </div>
            </Popup>
          </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}