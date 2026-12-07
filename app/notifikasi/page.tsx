'use client';

import Link from 'next/link';
import Header from '@/components/layout/Header';
import { useReports } from '@/context/ReportContext';

export default function NotifikasiPage() {
  const { notifications, markAllNotificationsRead } = useReports();

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-outline-variant">
          <div>
            <h1 className="text-[26px] font-semibold text-on-surface leading-tight">Notifikasi</h1>
            <p className="text-[14px] text-on-surface-variant mt-1">
              Pembaruan status laporan dan informasi resmi DLH Kota Samarinda.
            </p>
          </div>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="btn-step h-9 px-3.5 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low text-[13px] font-medium text-on-surface self-start sm:self-auto"
            >
              Tandai semua dibaca
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="bg-surface border border-outline-variant rounded-xl p-10 text-center space-y-1.5">
            <p className="text-[15px] font-medium text-on-surface">Belum ada notifikasi</p>
            <p className="text-[14px] text-on-surface-variant">
              Pembaruan penanganan laporan Anda akan muncul di halaman ini.
            </p>
          </div>
        ) : (
          <div className="bg-surface border border-outline-variant rounded-xl divide-y divide-outline-variant overflow-hidden">
            {notifications.map((n) => {
              const formattedDate = new Date(n.created_at).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              });

              const isSurveyInvite = n.pesan.toLowerCase().includes('survei');
              const CardTag = isSurveyInvite ? Link : 'div';
              const cardProps = isSurveyInvite ? { href: '/riwayat' } : {};

              return (
                <CardTag
                  key={n.id}
                  {...(cardProps as any)}
                  className={`block p-4 sm:p-5 transition-colors ${
                    n.dibaca ? 'bg-surface' : 'bg-primary-container/25'
                  } ${isSurveyInvite ? 'hover:bg-surface-container-low' : ''}`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg border border-outline-variant bg-surface-container-low flex items-center justify-center shrink-0 text-on-surface-variant">
                      <span className="material-symbols-outlined text-[19px]">
                        {isSurveyInvite
                          ? 'rate_review'
                          : n.tipe === 'status_update'
                          ? 'local_shipping'
                          : 'notifications'}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          {!n.dibaca && (
                            <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                          )}
                          <h2 className="text-[14px] font-semibold text-on-surface truncate">
                            {n.judul}
                          </h2>
                        </div>
                        <span className="num text-[12px] text-on-surface-variant shrink-0">
                          {formattedDate}
                        </span>
                      </div>
                      <p className="text-[14px] text-on-surface-variant leading-relaxed mt-1">
                        {n.pesan}
                      </p>
                      {isSurveyInvite && (
                        <span className="inline-flex items-center gap-1 mt-2 text-[13px] font-medium text-primary">
                          Beri ulasan penanganan &rarr;
                        </span>
                      )}
                    </div>
                  </div>
                </CardTag>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
