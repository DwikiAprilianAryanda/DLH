'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { useReports } from '@/context/ReportContext';
import { useAuth } from '@/context/AuthContext';

interface SurveiItem {
  id: string;
  laporan_id: string;
  rating: number;
  komentar: string | null;
}

const ITEMS_PER_PAGE = 6;

export default function RiwayatLaporanPage() {
  const { user, loading: authLoading } = useAuth();
  const { reports } = useReports();
  const [activeTab, setActiveTab] = useState<
    'Semua' | 'Menunggu Persetujuan' | 'Belum Ditangani' | 'Proses' | 'Ditangani' | 'Ditolak'
  >('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [surveiList, setSurveiList] = useState<SurveiItem[]>([]);
  const [reviewTarget, setReviewTarget] = useState<{ id: string; title: string } | null>(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [komentar, setKomentar] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const fetchSurvei = async () => {
    try {
      const res = await fetch('/api/survei');
      const data = await res.json();
      setSurveiList(data);
    } catch (error) {
      console.error('Gagal ambil data survei:', error);
    }
  };

  useEffect(() => {
    if (user) fetchSurvei();
  }, [user]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  const myReports = reports.filter((r) => r.user_id === user?.id);
  const filteredReports = myReports.filter((r) => {
    if (activeTab !== 'Semua' && r.status !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.kecamatan.toLowerCase().includes(q) ||
        (r.kelurahan || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReports = filteredReports.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const getSurveiFor = (laporanId: string) => surveiList.find((s) => s.laporan_id === laporanId);

  const openReviewModal = (report: { id: string; title: string }) => {
    setReviewTarget(report);
    setRating(0);
    setHoverRating(0);
    setKomentar('');
    setSubmitError('');
  };

  const handleSubmitReview = async () => {
    if (!reviewTarget || rating === 0) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/survei', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ laporan_id: reviewTarget.id, rating, komentar }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal kirim ulasan');

      setSurveiList((prev) => [...prev, data]);
      setReviewTarget(null);
    } catch (err: any) {
      setSubmitError(err.message || 'Gagal kirim ulasan');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusClass = (status: string) => {
    if (status === 'Ditangani') return 'bg-primary-container text-on-primary-container';
    if (status === 'Proses') return 'bg-secondary-container text-on-secondary-container';
    if (status === 'Menunggu Persetujuan') return 'bg-tertiary-container text-on-tertiary-container';
    if (status === 'Ditolak') return 'bg-surface-container-high text-on-surface-variant';
    return 'bg-error-container text-on-error-container';
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Header />
        <main id="main-content" className="pt-24 px-4 sm:px-6 max-w-5xl mx-auto">
          <p className="text-[14px] text-on-surface-variant text-center py-12">Memuat riwayat laporan...</p>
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
            <h1 className="text-[22px] font-semibold text-on-surface">Riwayat laporan pribadi</h1>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Masuk ke akun Anda untuk melacak status laporan yang pernah Anda kirimkan dan memberikan ulasan penanganan DLH.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <Link
                href="/login"
                className="btn-step h-11 px-5 rounded-lg bg-primary text-on-primary text-[14px] font-medium inline-flex items-center justify-center"
              >
                Login
              </Link>
              <Link
                href="/lapor"
                className="btn-step h-11 px-5 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[14px] font-medium inline-flex items-center justify-center"
              >
                Lapor Tanpa Akun
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-outline-variant">
          <div>
            <h1 className="text-[26px] sm:text-[30px] font-semibold text-on-surface leading-tight">
              Laporan Saya
            </h1>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Total <span className="num font-semibold text-on-surface">{myReports.length}</span> laporan yang Anda kirim ke DLH Samarinda.
            </p>
          </div>
          <Link
            href="/lapor"
            className="btn-step h-10 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-medium inline-flex items-center justify-center gap-1.5 self-start sm:self-auto shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
            Buat Laporan
          </Link>
        </div>

        {/* Filter Status + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
            {(
              [
                'Semua',
                'Menunggu Persetujuan',
                'Belum Ditangani',
                'Proses',
                'Ditangani',
                'Ditolak',
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  type="button"
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`h-9 px-3.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors border ${
                    isActive
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface-variant border-outline-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul atau lokasi..."
            className="h-9 px-3.5 w-full md:w-60 bg-surface border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {filteredReports.length === 0 ? (
          <div className="bg-surface border border-outline-variant rounded-xl p-10 text-center space-y-3">
            <p className="text-[16px] font-semibold text-on-surface">Belum ada laporan</p>
            <p className="text-[14px] text-on-surface-variant">
              Tidak ada laporan yang cocok dengan filter status &ldquo;{activeTab}&rdquo;.
            </p>
            <div className="pt-2">
              <Link
                href="/lapor"
                className="btn-step h-10 px-4 rounded-lg bg-primary text-on-primary text-[14px] font-medium inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">add_a_photo</span>
                Laporkan Sampah
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Compact 2-Column Grid — prevents long vertical stacking */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedReports.map((report) => {
                const formattedDate = new Date(report.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                });
                const survei = getSurveiFor(report.id);
                const isSelesai = report.status === 'Ditangani';

                return (
                  <div
                    key={report.id}
                    className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <Link href={`/laporan/${report.id}`} className="photo-zoom-wrap block group">
                      <div className="flex gap-3.5">
                        <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0 bg-surface-container-low border border-outline-variant">
                          <img
                            src={report.foto_url}
                            alt={report.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`px-2 py-0.5 rounded-md text-[12px] font-medium truncate ${getStatusClass(report.status)}`}>
                              {report.status}
                            </span>
                            <span className="num text-[12px] text-on-surface-variant shrink-0">{formattedDate}</span>
                          </div>

                          <h2 className="text-[15px] font-semibold text-on-surface line-clamp-1 group-hover:text-primary transition-colors">
                            {report.title}
                          </h2>
                          <p className="text-[13px] text-on-surface-variant line-clamp-2 leading-relaxed">
                            {report.description}
                          </p>
                          <p className="text-[12px] text-on-surface-variant truncate pt-0.5">
                            {report.kecamatan}, {report.kelurahan}
                          </p>
                        </div>
                      </div>
                    </Link>

                    {isSelesai && (
                      <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2 flex-wrap">
                        {report.foto_bukti_petugas ? (
                          <Link
                            href={`/laporan/${report.id}`}
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline"
                          >
                            <span className="material-symbols-outlined text-[16px]">task_alt</span>
                            Foto bukti
                          </Link>
                        ) : (
                          <span />
                        )}

                        {survei ? (
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <span
                                  key={n}
                                  className="material-symbols-outlined text-[16px] text-[#EAB308]"
                                  style={{ fontVariationSettings: n <= survei.rating ? "'FILL' 1" : "'FILL' 0" }}
                                >
                                  star
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openReviewModal({ id: report.id, title: report.title })}
                            className="btn-step h-8 px-3 rounded-lg border border-outline-variant bg-surface-container-low hover:bg-surface-container text-on-surface text-[13px] font-medium inline-flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-[15px]">rate_review</span>
                            Tulis Ulasan
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pagination Bar */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-outline-variant">
                <p className="text-[13px] text-on-surface-variant">
                  Menampilkan{' '}
                  <span className="num font-semibold text-on-surface">
                    {(safePage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safePage * ITEMS_PER_PAGE, filteredReports.length)}
                  </span>{' '}
                  dari <span className="num font-semibold text-on-surface">{filteredReports.length}</span> laporan
                </p>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                    className="btn-step h-9 px-2.5 sm:px-3 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface text-[12px] sm:text-[13px] font-medium inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                    Sebelumnya
                  </button>
                  <span className="num text-[12px] sm:text-[13px] font-medium text-on-surface px-1.5 whitespace-nowrap">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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
      </main>

      {/* Modal Review */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-surface rounded-2xl p-6 border border-outline-variant space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[18px] font-semibold text-on-surface">Beri ulasan penanganan</h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="w-9 h-9 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low flex items-center justify-center text-on-surface-variant"
                aria-label="Tutup"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <p className="text-[14px] text-on-surface-variant line-clamp-2">
              Laporan: <span className="font-medium text-on-surface">{reviewTarget.title}</span>
            </p>

            <div className="flex items-center justify-center gap-1.5 py-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1"
                  aria-label={`Nilai ${n} bintang`}
                >
                  <span
                    className="material-symbols-outlined text-[40px] text-[#EAB308]"
                    style={{ fontVariationSettings: n <= (hoverRating || rating) ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    star
                  </span>
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Komentar <span className="text-on-surface-variant font-normal">(opsional)</span>
              </label>
              <textarea
                id="review-comment"
                rows={3}
                placeholder="Bagikan pengalaman Anda terkait penanganan DLH..."
                value={komentar}
                onChange={(e) => setKomentar(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant rounded-lg text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </div>

            {submitError && (
              <p className="text-[13px] text-error font-medium">{submitError}</p>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="btn-step flex-1 h-11 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-on-surface font-medium text-[14px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmitReview}
                disabled={rating === 0 || isSubmitting}
                className="btn-step flex-1 h-11 rounded-lg bg-primary text-on-primary font-medium text-[14px] disabled:opacity-50"
              >
                {isSubmitting ? 'Mengirim...' : 'Kirim Ulasan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
