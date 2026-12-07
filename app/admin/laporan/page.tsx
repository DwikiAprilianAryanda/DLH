'use client';

import { useEffect, useState } from 'react';
import { KECAMATAN_SAMARINDA, ReportItem } from '@/lib/mock-data';
import { useReports } from '@/context/ReportContext';
import ArmadaPicker from '@/components/admin/ArmadaPicker';

const ADMIN_REPORTS_PER_PAGE = 10;

export default function ManajemenLaporanAdminPage() {
  const { reports, armada, updateReportStatus, deleteReport, refreshArmada } = useReports();
  const [selectedKecamatan, setSelectedKecamatan] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  const [selectedJenis, setSelectedJenis] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedKecamatan, selectedStatus, selectedJenis, searchQuery]);

  const [activeReport, setActiveReport] = useState<ReportItem | null>(null);
  const [selectedArmadaId, setSelectedArmadaId] = useState('');
  const [catatan, setCatatan] = useState('');

  const [completingReport, setCompletingReport] = useState<ReportItem | null>(null);
  const [selesaiCatatan, setSelesaiCatatan] = useState('');
  const [selesaiFoto, setSelesaiFoto] = useState<string | null>(null);
  const [selesaiError, setSelesaiError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [rejectTarget, setRejectTarget] = useState<ReportItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<ReportItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleFotoBuktiUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFoto: (v: string | null) => void,
    setError: (v: string | null) => void
  ) => {
    const file = e.target.files?.[0];
    setError(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG/PNG).');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal 5MB.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setFoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const filteredReports = reports.filter((r) => {
    if (selectedKecamatan !== 'Semua' && r.kecamatan !== selectedKecamatan) return false;
    if (selectedStatus !== 'Semua' && r.status !== selectedStatus) return false;
    if (selectedJenis !== 'Semua' && r.jenis_laporan !== selectedJenis) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        (r.user_name || '').toLowerCase().includes(q) ||
        (r.kelurahan || '').toLowerCase().includes(q) ||
        r.kecamatan.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / ADMIN_REPORTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReports = filteredReports.slice(
    (safePage - 1) * ADMIN_REPORTS_PER_PAGE,
    safePage * ADMIN_REPORTS_PER_PAGE
  );

  const handleKirimArmada = async () => {
    if (!activeReport) return;
    if (!catatan.trim()) {
      alert('Catatan petugas disposisi wajib diisi.');
      return;
    }

    const chosenArmada = armada.find((a) => a.id === selectedArmadaId);
    if (chosenArmada && chosenArmada.status === 'Bertugas') {
      alert('Armada ini sedang bertugas di lokasi lain. Silakan pilih unit armada yang berstatus Tersedia.');
      return;
    }
    if (chosenArmada && chosenArmada.status === 'Perawatan') {
      alert('Armada ini sedang dalam perawatan teknis. Silakan pilih unit armada yang Tersedia.');
      return;
    }

    setIsSubmitting(true);
    const noteToSend = chosenArmada
      ? `${catatan.trim()} [Armada: ${chosenArmada.nama_armada} (${chosenArmada.plat_nomor}) | ID:${chosenArmada.id}]`
      : catatan.trim();

    const ok = await updateReportStatus(activeReport.id, 'Proses', noteToSend);
    if (ok) {
      // Otomatis ubah status armada yang ditugaskan menjadi 'Bertugas' tanpa perlu admin ubah manual
      if (chosenArmada) {
        try {
          await fetch(`/api/armada/${chosenArmada.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Bertugas' }),
          });
          await refreshArmada();
        } catch (e) {
          console.error('Gagal update status armada bertugas:', e);
        }
      }
      setActiveReport(null);
      setSelectedArmadaId('');
      setCatatan('');
    } else {
      alert('Gagal mengirim armada, coba lagi.');
    }
    setIsSubmitting(false);
  };

  const handleSelesaikan = async () => {
    if (!completingReport) return;
    if (!selesaiCatatan.trim() || !selesaiFoto) {
      setSelesaiError(!selesaiFoto ? 'Foto bukti wajib diupload.' : null);
      if (!selesaiCatatan.trim()) alert('Deskripsi penyelesaian wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    const ok = await updateReportStatus(completingReport.id, 'Ditangani', selesaiCatatan, selesaiFoto);
    if (ok) {
      // Otomatis kembalikan status armada menjadi 'Tersedia' setelah tugas selesai
      const matchedArmadaId = completingReport.catatan_petugas?.match(/ID:([a-zA-Z0-9_-]+)\]/)?.[1];
      if (matchedArmadaId) {
        try {
          await fetch(`/api/armada/${matchedArmadaId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Tersedia' }),
          });
          await refreshArmada();
        } catch (e) {
          console.error('Gagal kembalikan status armada ke Tersedia:', e);
        }
      } else {
        const matchedArmada = armada.find(
          (a) => completingReport.catatan_petugas && completingReport.catatan_petugas.includes(a.nama_armada)
        );
        if (matchedArmada && matchedArmada.status === 'Bertugas') {
          try {
            await fetch(`/api/armada/${matchedArmada.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'Tersedia' }),
            });
            await refreshArmada();
          } catch (e) {
            console.error('Gagal kembalikan status armada ke Tersedia:', e);
          }
        }
      }
      setCompletingReport(null);
      setSelesaiCatatan('');
      setSelesaiFoto(null);
    } else {
      alert('Gagal menyelesaikan laporan, coba lagi.');
    }
    setIsSubmitting(false);
  };

  const handleApprove = (report: ReportItem) => {
    const isGotongRoyong = report.jenis_laporan === 'Gotong Royong';
    updateReportStatus(
      report.id,
      'Belum Ditangani',
      isGotongRoyong
        ? 'Permohonan gotong royong disetujui dan akan dijadwalkan oleh petugas DLH.'
        : 'Laporan pengaduan warga telah diverifikasi dan disetujui (ACC) untuk ditindaklanjuti.'
    );
  };

  const handleReject = () => {
    if (!rejectTarget) return;
    updateReportStatus(rejectTarget.id, 'Ditolak', rejectReason || undefined);
    setRejectTarget(null);
    setRejectReason('');
  };

  const handleDeleteReport = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);

    // Jika laporan berstatus 'Proses' dan ada armada bertugas, kembalikan ke Tersedia
    if (deleteTarget.status === 'Proses') {
      const matchedArmadaId = deleteTarget.catatan_petugas?.match(/ID:([a-zA-Z0-9_-]+)\]/)?.[1];
      if (matchedArmadaId) {
        try {
          await fetch(`/api/armada/${matchedArmadaId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Tersedia' }),
          });
          await refreshArmada();
        } catch (e) {
          console.error('Gagal restore status armada:', e);
        }
      }
    }

    const result = await deleteReport(deleteTarget.id);
    setIsDeleting(false);

    if (!result.success) {
      setDeleteError(result.error || 'Gagal menghapus laporan.');
      return;
    }

    const title = deleteTarget.title;
    setDeleteTarget(null);
    setToastMessage(`Laporan "${title}" berhasil dihapus.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const statusBadgeClass = (status: ReportItem['status']) => {
    if (status === 'Ditangani') return 'bg-primary-container text-on-primary-container';
    if (status === 'Proses') return 'bg-secondary-container text-on-secondary-container';
    if (status === 'Menunggu Persetujuan') return 'bg-tertiary-container text-on-tertiary-container';
    if (status === 'Ditolak') return 'bg-surface-container-high text-on-surface-variant';
    return 'bg-error-container text-on-error-container';
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-on-surface">Laporan Pengaduan</h1>
          <p className="text-xs text-on-surface-variant">
            Verifikasi, disposisi armada kebersihan, dan pembaruan status laporan warga
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, pelapor, lokasi..."
            className="h-10 px-3.5 w-full sm:w-56 bg-surface border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <select
            value={selectedJenis}
            onChange={(e) => setSelectedJenis(e.target.value)}
            className="h-10 px-3 bg-surface border border-outline-variant rounded-lg text-[13px] font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="Semua">Semua Jenis</option>
            <option value="Pengaduan">Pengaduan</option>
            <option value="Gotong Royong">Gotong Royong</option>
          </select>

          <select
            value={selectedKecamatan}
            onChange={(e) => setSelectedKecamatan(e.target.value)}
            className="px-3.5 py-2 bg-surface-container-lowest border border-outline-variant/40 rounded-xl text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="Semua">Semua Kecamatan</option>
            {KECAMATAN_SAMARINDA.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3.5 py-2 bg-surface-container-lowest border border-outline-variant/40 rounded-xl text-xs font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="Semua">Semua Status</option>
            <option value="Menunggu Persetujuan">Menunggu Persetujuan</option>
            <option value="Belum Ditangani">Belum Ditangani</option>
            <option value="Proses">Proses</option>
            <option value="Ditangani">Ditangani</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-surface rounded-xl border border-outline-variant overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-surface-container-low text-on-surface-variant font-semibold border-b border-outline-variant">
              <tr>
                <th className="py-3.5 px-4">Detail Laporan</th>
                <th className="py-3.5 px-4">Wilayah & GPS</th>
                <th className="py-3.5 px-4">Urgensi</th>
                <th className="py-3.5 px-4">Status Saat Ini</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-medium text-on-surface">
              {paginatedReports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[14px] text-on-surface-variant">
                    Tidak ada laporan yang sesuai dengan filter.
                  </td>
                </tr>
              ) : paginatedReports.map((report) => {
                const isGotongRoyong = report.jenis_laporan === 'Gotong Royong';
                const isPending = report.status === 'Menunggu Persetujuan';

                return (
                  <tr key={report.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-4 px-4 max-w-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={report.foto_url}
                          alt={report.title}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 bg-surface-container"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                                isGotongRoyong
                                  ? 'bg-secondary-container text-on-secondary-container'
                                  : 'bg-surface-container-high text-on-surface-variant'
                              }`}
                            >
                              {report.jenis_laporan}
                            </span>
                          </div>
                          <p className="font-bold text-on-surface line-clamp-1">
                            {report.title}
                          </p>
                          <p className="text-[11px] text-on-surface-variant line-clamp-1 mt-0.5">
                            Pelapor: {report.user_name}
                          </p>
                          {isGotongRoyong && (
                            <>
                              <p className="text-[10px] text-on-surface-variant mt-0.5">
                                {report.tanggal_rencana
                                  ? new Date(report.tanggal_rencana).toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })
                                  : '-'}{' '}
                                &middot; {report.jumlah_peserta || '-'} peserta
                              </p>
                              {(report.nama_pemohon || report.institusi) && (
                                <p className="text-[10px] text-on-surface-variant mt-0.5 line-clamp-1">
                                  {report.nama_pemohon || '-'}
                                  {report.institusi ? ` · ${report.institusi}` : ''}
                                </p>
                              )}
                              {report.surat_permohonan_url && (
                                <a
                                  href={report.surat_permohonan_url}
                                  download={`Surat-Permohonan-${report.title}.pdf`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-primary hover:underline"
                                >
                                  <span className="material-symbols-outlined text-[13px]">picture_as_pdf</span>
                                  Lihat Surat Permohonan
                                </a>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-bold text-on-surface">{report.kecamatan}</p>
                      <p className="text-[11px] text-on-surface-variant">{report.kelurahan}</p>
                      <p className="text-[10px] text-on-surface-variant font-mono">
                        {report.latitude}, {report.longitude}
                      </p>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          report.urgensi === 'Kritis'
                            ? 'bg-error text-on-error'
                            : report.urgensi === 'Sedang'
                            ? 'bg-tertiary-container text-on-tertiary-container'
                            : 'bg-primary text-on-primary'
                        }`}
                      >
                        {report.urgensi}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusBadgeClass(
                          report.status
                        )}`}
                      >
                        {report.status}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isPending ? (
                          <>
                            <button
                              onClick={() => setRejectTarget(report)}
                              className="px-3 py-1.5 bg-surface-container text-on-surface-variant font-bold text-xs rounded-xl hover:bg-surface-container-high transition-all"
                            >
                              Tolak
                            </button>
                            <button
                              onClick={() => handleApprove(report)}
                              className="px-3.5 py-1.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:bg-primary/90 transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
                            >
                              <span className="material-symbols-outlined text-[16px]">check_circle</span>
                              ACC Laporan
                            </button>
                          </>
                        ) : report.status === 'Ditolak' ? (
                          <span className="text-[11px] font-bold text-error bg-error/10 px-2.5 py-1 rounded-lg mr-2">Ditolak</span>
                        ) : report.status === 'Belum Ditangani' ? (
                          <button
                            onClick={() => {
                              setActiveReport(report);
                              setSelectedArmadaId('');
                              setCatatan('');
                            }}
                            className="px-3 py-1.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:bg-primary/90 transition-all flex items-center gap-1 shadow-xs"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              local_shipping
                            </span>
                            Disposisi Armada
                          </button>
                        ) : report.status === 'Proses' ? (
                          <button
                            onClick={() => setCompletingReport(report)}
                            className="px-3 py-1.5 bg-secondary-container text-on-secondary-container font-bold text-xs rounded-xl hover:opacity-90 transition-all flex items-center gap-1 shadow-xs"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              task_alt
                            </span>
                            Selesaikan
                          </button>
                        ) : report.status === 'Ditangani' ? (
                          <div className="flex items-center gap-1.5 mr-1">
                            <span className="px-2.5 py-1 rounded-xl bg-primary-container text-on-primary-container text-xs font-bold inline-flex items-center gap-1">
                              <span className="material-symbols-outlined text-[16px]">check_circle</span>
                              Tuntas Ditangani
                            </span>
                            {report.foto_bukti_petugas && (
                              <button
                                type="button"
                                onClick={() => {
                                  const win = window.open('', '_blank');
                                  if (win) {
                                    win.document.write(`<img src="${report.foto_bukti_petugas}" style="max-width:100%;height:auto;display:block;margin:auto;" alt="Bukti Penanganan" />`);
                                  }
                                }}
                                className="px-2 py-1 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-on-surface text-[11px] font-bold inline-flex items-center gap-0.5"
                                title="Lihat foto bukti penyelesaian lapangan"
                              >
                                <span className="material-symbols-outlined text-[14px]">photo_camera</span>
                                Bukti
                              </button>
                            )}
                          </div>
                        ) : null}

                        {/* Tombol Hapus Laporan untuk Admin */}
                        <button
                          onClick={() => {
                            setDeleteTarget(report);
                            setDeleteError(null);
                          }}
                          className="w-8 h-8 rounded-xl bg-error/10 text-error hover:bg-error hover:text-on-error transition-all flex items-center justify-center shrink-0 ml-1"
                          title="Hapus Laporan"
                          aria-label="Hapus Laporan"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {filteredReports.length > 0 && (
          <div className="px-4 py-3.5 border-t border-outline-variant bg-surface-container-low/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[13px] text-on-surface-variant">
              Menampilkan{' '}
              <span className="num font-semibold text-on-surface">
                {(safePage - 1) * ADMIN_REPORTS_PER_PAGE + 1}–{Math.min(safePage * ADMIN_REPORTS_PER_PAGE, filteredReports.length)}
              </span>{' '}
              dari <span className="num font-semibold text-on-surface">{filteredReports.length}</span> laporan
            </p>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="btn-step h-9 px-3 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[13px] font-medium inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <span className="material-symbols-outlined text-[17px]">chevron_left</span>
                  Sebelumnya
                </button>
                <span className="num text-[13px] font-medium text-on-surface px-2">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="btn-step h-9 px-3 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[13px] font-medium inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none"
                >
                  Berikutnya
                  <span className="material-symbols-outlined text-[17px]">chevron_right</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dispatch Fleet Truck Modal */}
      {activeReport && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl space-y-4 border border-outline-variant/30">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">
                Disposisi Armada Kebersihan
              </h3>
              <button
                onClick={() => setActiveReport(null)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low text-xs">
              <p className="font-bold text-on-surface">{activeReport.title}</p>
              <p className="text-on-surface-variant">
                Wilayah: {activeReport.kecamatan} ({activeReport.kelurahan})
              </p>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-on-surface mb-1.5">
                Pilih Armada Siaga DLH
              </label>
              <ArmadaPicker
                armada={armada}
                value={selectedArmadaId}
                onChange={setSelectedArmadaId}
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-on-surface mb-1.5">
                Catatan Petugas Disposisi *
              </label>
              <textarea
                rows={2}
                placeholder="Contoh: Armada Truk DLH-04 dikirim menuju lokasi RT 12 Antasari."
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                required
                className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              ></textarea>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-start gap-2.5 text-xs text-on-surface-variant">
              <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5">info</span>
              <p className="leading-relaxed">
                Armada akan langsung dikirim ke lokasi titik sampah. Foto bukti penyelesaian dapat diunggah nanti saat penanganan tuntas diselesaikan.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  setActiveReport(null);
                  setCatatan('');
                }}
                className="flex-1 py-2.5 bg-surface-container text-on-surface-variant font-bold text-xs rounded-xl hover:bg-surface-container-high"
              >
                Batal
              </button>
              <button
                onClick={handleKirimArmada}
                disabled={isSubmitting}
                className="flex-1 py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:bg-primary/90 shadow-md disabled:opacity-50"
              >
                {isSubmitting ? 'Mengirim...' : 'Kirim Armada'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl space-y-4 border border-outline-variant/30">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">
                {rejectTarget.jenis_laporan === 'Gotong Royong' ? 'Tolak Permohonan' : 'Tolak Laporan Pengaduan'}
              </h3>
              <button
                onClick={() => setRejectTarget(null)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low text-xs">
              <p className="font-bold text-on-surface">{rejectTarget.title}</p>
              <p className="text-on-surface-variant">Pelapor: {rejectTarget.user_name}</p>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-on-surface mb-1.5">
                Alasan Penolakan
              </label>
              <textarea
                rows={3}
                placeholder="Jelaskan alasan penolakan (misal: lokasi fiktif, foto tidak jelas, duplikasi laporan)..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              ></textarea>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setRejectTarget(null)}
                className="flex-1 py-2.5 bg-surface-container text-on-surface-variant font-bold text-xs rounded-xl hover:bg-surface-container-high"
              >
                Batal
              </button>
              <button
                onClick={handleReject}
                className="flex-1 py-2.5 bg-error text-on-error font-bold text-xs rounded-xl hover:opacity-90 shadow-md"
              >
                Tolak Laporan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Report Modal */}
      {completingReport && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl space-y-4 border border-outline-variant/30">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-on-surface">Selesaikan Laporan</h3>
              <button
                onClick={() => {
                  setCompletingReport(null);
                  setSelesaiCatatan('');
                  setSelesaiFoto(null);
                  setSelesaiError(null);
                }}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low text-xs">
              <p className="font-bold text-on-surface">{completingReport.title}</p>
              <p className="text-on-surface-variant">
                Wilayah: {completingReport.kecamatan} ({completingReport.kelurahan})
              </p>
            </div>

            <div className="p-3 rounded-xl bg-tertiary-container/30 border border-tertiary/20 flex gap-2">
              <span className="material-symbols-outlined text-tertiary text-[18px] shrink-0">info</span>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Foto bukti & deskripsi wajib diisi sebagai dokumentasi pengawasan bahwa pembersihan sudah dilaksanakan.
              </p>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-on-surface mb-1.5">
                Deskripsi Penyelesaian *
              </label>
              <textarea
                rows={2}
                placeholder="Contoh: Sampah di lokasi telah diangkut dan area sudah bersih."
                value={selesaiCatatan}
                onChange={(e) => setSelesaiCatatan(e.target.value)}
                required
                className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              ></textarea>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-on-surface mb-1.5">
                Foto Bukti Hasil Pembersihan *
              </label>
              {selesaiFoto ? (
                <div className="relative w-full h-36 rounded-xl overflow-hidden">
                  <img src={selesaiFoto} alt="Bukti selesai" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setSelesaiFoto(null)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-error text-on-error flex items-center justify-center shadow-md"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              ) : (
                <label className="w-full h-28 rounded-xl border-2 border-dashed border-primary/40 bg-surface-container-low hover:bg-surface-container transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer">
                  <span className="material-symbols-outlined text-primary text-xl">add_a_photo</span>
                  <p className="text-[11px] font-bold text-primary">Upload Foto Bukti</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFotoBuktiUpload(e, setSelesaiFoto, setSelesaiError)}
                    className="hidden"
                  />
                </label>
              )}
              {selesaiError && <p className="text-[11px] text-error mt-1.5">{selesaiError}</p>}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  setCompletingReport(null);
                  setSelesaiCatatan('');
                  setSelesaiFoto(null);
                  setSelesaiError(null);
                }}
                className="flex-1 py-2.5 bg-surface-container text-on-surface-variant font-bold text-xs rounded-xl hover:bg-surface-container-high"
              >
                Batal
              </button>
              <button
                onClick={handleSelesaikan}
                disabled={isSubmitting}
                className="flex-1 py-2.5 bg-primary-container text-on-primary-container font-bold text-xs rounded-xl hover:opacity-90 shadow-md disabled:opacity-50"
              >
                {isSubmitting ? 'Menyimpan...' : 'Tandai Selesai'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 shadow-2xl space-y-4 border border-outline-variant/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-error">
                <div className="w-9 h-9 rounded-xl bg-error/10 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">delete_forever</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-on-surface">Hapus Laporan</h3>
                  <p className="text-[11px] text-on-surface-variant">Tindakan ini tidak dapat dibatalkan</p>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!isDeleting) {
                    setDeleteTarget(null);
                    setDeleteError(null);
                  }
                }}
                disabled={isDeleting}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>

            {deleteError && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-base shrink-0">error</span>
                <span>{deleteError}</span>
              </div>
            )}

            {/* Detail Laporan yang akan dihapus */}
            <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-2">
              <div className="flex items-start gap-3">
                {deleteTarget.foto_url && (
                  <img
                    src={deleteTarget.foto_url}
                    alt={deleteTarget.title}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-surface-container"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider bg-surface-container-high text-on-surface-variant inline-block mb-1">
                    {deleteTarget.jenis_laporan}
                  </span>
                  <p className="font-bold text-xs text-on-surface line-clamp-1">{deleteTarget.title}</p>
                  <p className="text-[11px] text-on-surface-variant line-clamp-1">
                    Pelapor: {deleteTarget.user_name}
                  </p>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">
                    Wilayah: {deleteTarget.kecamatan} ({deleteTarget.kelurahan || '-'})
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-error-container/20 border border-error/20 flex gap-2">
              <span className="material-symbols-outlined text-error text-[18px] shrink-0">warning</span>
              <p className="text-[11px] text-on-surface-variant leading-relaxed">
                Apakah Anda yakin ingin menghapus laporan ini? Seluruh data laporan dan survei terkait akan dihapus secara permanen dari basis data DLH Samarinda.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError(null);
                }}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-surface-container text-on-surface-variant font-bold text-xs rounded-xl hover:bg-surface-container-high transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteReport}
                disabled={isDeleting}
                className="flex-1 py-2.5 bg-error text-on-error font-bold text-xs rounded-xl hover:bg-error/90 transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isDeleting ? (
                  <>
                    <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                    Menghapus...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    Ya, Hapus Permanen
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Success Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-on-surface text-surface shadow-2xl border border-outline-variant/30 text-xs font-bold animate-fade-in">
          <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}