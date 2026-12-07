'use client';

import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Header from '@/components/layout/Header';
import { useReports } from '@/context/ReportContext';

const EcoMap = dynamic(() => import('@/components/map/EcoMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-56 bg-surface-container-low rounded-xl flex items-center justify-center text-[14px] text-on-surface-variant">
      Memuat peta...
    </div>
  ),
});

export default function DetailLaporanPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { getReportById, loading } = useReports();

  const report = getReportById(params.id);

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Header />
        <main id="main-content" className="pt-24 px-4 sm:px-6 max-w-5xl mx-auto">
          <p className="text-[14px] text-on-surface-variant text-center py-12">Memuat detail laporan...</p>
        </main>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Header />
        <main id="main-content" className="pt-24 px-4 sm:px-6 max-w-md mx-auto">
          <div className="bg-surface border border-outline-variant rounded-xl p-6 text-center space-y-4">
            <h1 className="text-[18px] font-semibold text-on-surface">Laporan tidak ditemukan</h1>
            <p className="text-[14px] text-on-surface-variant">
              Laporan yang Anda cari mungkin sudah dihapus atau ID tidak valid.
            </p>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="btn-step h-10 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-medium"
            >
              Kembali ke Beranda
            </button>
          </div>
        </main>
      </div>
    );
  }

  const formattedDate = new Date(report.created_at).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const isAwaitingApproval = report.status === 'Menunggu Persetujuan';
  const isRejected = report.status === 'Ditolak';

  const steps = [
    { label: 'Laporan diterima', status: 'done', date: formattedDate },
    {
      label: 'Proses penanganan',
      status: report.status === 'Proses' || report.status === 'Ditangani' ? 'done' : 'pending',
      date: report.status !== 'Belum Ditangani' ? 'Status diperbarui DLH' : 'Menunggu giliran armada',
    },
    {
      label: 'Selesai ditangani',
      status: report.status === 'Ditangani' ? 'done' : 'pending',
      date: report.status === 'Ditangani' ? 'Selesai dilaksanakan di lapangan' : 'Belum selesai',
    },
  ];

  const statusBadgeClass =
    report.status === 'Ditangani'
      ? 'bg-primary-container text-on-primary-container'
      : report.status === 'Proses'
      ? 'bg-secondary-container text-on-secondary-container'
      : report.status === 'Menunggu Persetujuan'
      ? 'bg-tertiary-container text-on-tertiary-container'
      : report.status === 'Ditolak'
      ? 'bg-surface-container-high text-on-surface-variant'
      : 'bg-error-container text-on-error-container';

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-outline-variant">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-10 h-10 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low flex items-center justify-center text-on-surface transition-colors shrink-0"
            aria-label="Kembali"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-[20px] sm:text-[24px] font-semibold text-on-surface truncate">
              {report.jenis_laporan === 'Gotong Royong' ? 'Detail Permohonan Gotong Royong' : 'Detail Laporan'}
            </h1>
            <p className="num text-[13px] text-on-surface-variant">ID #{report.id}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Photo & Information */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
              <div className="aspect-[16/10] w-full bg-surface-container-low">
                <img
                  src={report.foto_url}
                  alt={report.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-md text-[12px] sm:text-[13px] font-medium whitespace-nowrap ${statusBadgeClass}`}>
                      {report.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-[12px] sm:text-[13px] font-medium whitespace-nowrap bg-surface-container-low border border-outline-variant text-on-surface-variant">
                      Urgensi: {report.urgensi}
                    </span>
                  </div>
                  <span className="num text-[12px] sm:text-[13px] text-on-surface-variant whitespace-nowrap">{formattedDate}</span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-[20px] font-semibold text-on-surface leading-snug">
                    {report.title}
                  </h2>
                  <p className="text-[15px] text-on-surface-variant leading-relaxed">
                    {report.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
                  <div>
                    <p className="text-[12px] text-on-surface-variant font-medium">Lokasi wilayah</p>
                    <p className="font-medium text-on-surface mt-0.5">
                      {report.kecamatan}, {report.kelurahan}
                    </p>
                  </div>
                  {report.jenis_laporan === 'Gotong Royong' && (
                    <>
                      <div>
                        <p className="text-[12px] text-on-surface-variant font-medium">Tanggal rencana</p>
                        <p className="num font-medium text-on-surface mt-0.5">
                          {report.tanggal_rencana
                            ? new Date(report.tanggal_rencana).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] text-on-surface-variant font-medium">Estimasi peserta</p>
                        <p className="num font-medium text-on-surface mt-0.5">
                          {report.jumlah_peserta || '-'} orang
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Foto Bukti Penyelesaian Lapangan (Ditampilkan kepada Pelapor) */}
            {report.status === 'Ditangani' && report.foto_bukti_petugas && (
              <div className="bg-surface border border-primary/40 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-semibold text-on-surface">
                    Bukti penanganan selesai DLH
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container text-[12px] font-medium">
                    Tuntas ditangani
                  </span>
                </div>

                <div className="aspect-[16/10] w-full bg-surface-container-low">
                  <img
                    src={report.foto_bukti_petugas}
                    alt="Foto dokumentasi penyelesaian lapangan DLH"
                    className="w-full h-full object-cover"
                  />
                </div>

                {report.catatan_petugas && (
                  <div className="p-5 border-t border-outline-variant">
                    <p className="text-[13px] font-medium text-on-surface-variant">Catatan petugas DLH</p>
                    <p className="text-[14px] text-on-surface leading-relaxed mt-1">
                      {report.catatan_petugas}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Progress & Coordinates */}
          <div className="lg:col-span-5 space-y-6">
            {isAwaitingApproval || isRejected ? (
              <div className="bg-surface border border-outline-variant rounded-xl p-5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isRejected ? 'text-on-surface-variant' : 'text-tertiary'
                    }`}
                  >
                    {isRejected ? 'cancel' : 'hourglass_top'}
                  </span>
                  <h3 className="text-[15px] font-semibold text-on-surface">
                    {isRejected
                      ? report.jenis_laporan === 'Gotong Royong'
                        ? 'Permohonan ditolak'
                        : 'Laporan ditolak'
                      : report.jenis_laporan === 'Gotong Royong'
                      ? 'Menunggu persetujuan DLH'
                      : 'Menunggu verifikasi admin DLH'}
                  </h3>
                </div>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  {isRejected
                    ? report.jenis_laporan === 'Gotong Royong'
                      ? 'Permohonan gotong royong ini belum dapat disetujui oleh petugas DLH.'
                      : 'Laporan pengaduan ini belum dapat disetujui oleh admin DLH.'
                    : report.jenis_laporan === 'Gotong Royong'
                    ? 'Petugas DLH sedang meninjau permohonan gotong royong ini sebelum dijadwalkan.'
                    : 'Laporan Anda sedang diverifikasi admin DLH sebelum diterbitkan dan ditindaklanjuti armada.'}
                </p>
                {report.catatan_petugas && (
                  <div className="pt-3 mt-2 border-t border-outline-variant">
                    <p className="text-[13px] font-medium text-on-surface-variant">Catatan</p>
                    <p className="text-[14px] text-on-surface mt-0.5">{report.catatan_petugas}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-surface border border-outline-variant rounded-xl p-5 space-y-4">
                <h3 className="text-[15px] font-semibold text-on-surface">Progres penanganan DLH</h3>
                <div className="space-y-4 relative pl-5 border-l border-outline-variant ml-2">
                  {steps.map((step, idx) => (
                    <div key={idx} className="relative pl-3">
                      <span
                        className={`absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full ${
                          step.status === 'done'
                            ? 'bg-primary'
                            : 'bg-surface border border-outline'
                        }`}
                      />
                      <p
                        className={`text-[14px] font-medium ${
                          step.status === 'done' ? 'text-on-surface' : 'text-on-surface-variant'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-[13px] text-on-surface-variant mt-0.5">{step.date}</p>
                    </div>
                  ))}
                </div>

                {report.catatan_petugas && !(report.status === 'Ditangani' && report.foto_bukti_petugas) && (
                  <div className="pt-3 border-t border-outline-variant">
                    <p className="text-[13px] font-medium text-on-surface-variant">Catatan petugas kebersihan</p>
                    <p className="text-[14px] text-on-surface mt-1">{report.catatan_petugas}</p>
                  </div>
                )}
              </div>
            )}

            {/* Map Location */}
            <div className="bg-surface border border-outline-variant rounded-xl p-5 space-y-3">
              <h3 className="text-[15px] font-semibold text-on-surface">Titik lokasi peta</h3>
              <div className="h-56 rounded-lg overflow-hidden border border-outline-variant">
                <EcoMap reports={[report]} center={[report.latitude, report.longitude]} />
              </div>
              <div className="num flex items-center justify-between text-[13px] text-on-surface-variant pt-1">
                <span>Lat {report.latitude.toFixed(6)}</span>
                <span>Lng {report.longitude.toFixed(6)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
