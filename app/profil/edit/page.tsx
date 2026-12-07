'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import { KECAMATAN_SAMARINDA } from '@/lib/mock-data';
import { useAuth } from '@/context/AuthContext';

export default function EditProfilPage() {
  const router = useRouter();
  const { user, loading: authLoading, updateProfile } = useAuth();

  const [name, setName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [kecamatan, setKecamatan] = useState(user?.kecamatan || KECAMATAN_SAMARINDA[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState('');

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Header />
        <main id="main-content" className="pt-24 px-4 sm:px-6 max-w-xl mx-auto">
          <p className="text-[14px] text-on-surface-variant text-center py-12">Memuat...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    if (trimmedName.length < 3) {
      setError('Nama lengkap minimal 3 karakter');
      return;
    }
    if (trimmedName.length > 50) {
      setError('Nama lengkap maksimal 50 karakter');
      return;
    }

    const cleanPhone = phone.trim();
    if (cleanPhone && (cleanPhone.length < 10 || cleanPhone.length > 15)) {
      setError('Nomor telepon harus berupa angka 10 - 15 digit (contoh: 081234567890)');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({ full_name: trimmedName, phone: cleanPhone, kecamatan });
      setIsSaved(true);
      setTimeout(() => {
        router.push('/profil');
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan profil');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />

      <main id="main-content" className="pt-20 md:pt-24 px-4 sm:px-6 max-w-xl mx-auto space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-outline-variant">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-10 h-10 rounded-lg border border-outline-variant bg-surface hover:bg-surface-container-low flex items-center justify-center text-on-surface shrink-0"
            aria-label="Kembali"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div>
            <h1 className="text-[22px] font-semibold text-on-surface leading-tight">Edit profil</h1>
            <p className="text-[14px] text-on-surface-variant">
              Perbarui data identitas dan kontak Anda.
            </p>
          </div>
        </div>

        {isSaved && (
          <div className="p-4 rounded-lg bg-primary-container text-on-primary-container text-[14px] font-medium flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
            Profil berhasil disimpan.
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-[13px] font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-surface border border-outline-variant rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="edit-name" className="block text-[14px] font-medium text-on-surface">
                Nama lengkap
              </label>
              <span className="num text-[12px] text-on-surface-variant">{name.length}/50</span>
            </div>
            <input
              id="edit-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 50))}
              required
              minLength={3}
              maxLength={50}
              className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="edit-email" className="block text-[14px] font-medium text-on-surface mb-1.5">
              Alamat email
            </label>
            <input
              id="edit-email"
              type="email"
              value={user.email}
              disabled
              className="w-full h-11 px-3.5 bg-surface-container border border-outline-variant rounded-lg text-[15px] text-on-surface-variant cursor-not-allowed"
            />
            <p className="text-[13px] text-on-surface-variant mt-1">Email akun tidak dapat diubah.</p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="edit-phone" className="block text-[14px] font-medium text-on-surface">
                Nomor telepon / WhatsApp
              </label>
              <span className="num text-[12px] text-on-surface-variant">{phone.length}/15</span>
            </div>
            <input
              id="edit-phone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 15))}
              placeholder="081234567890"
              maxLength={15}
              className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="edit-kecamatan" className="block text-[14px] font-medium text-on-surface mb-1.5">
              {user.role === 'pengawas' ? 'Kecamatan tugas' : 'Domisili kecamatan'}
            </label>
            <select
              id="edit-kecamatan"
              value={kecamatan}
              onChange={(e) => setKecamatan(e.target.value)}
              disabled={user.role === 'pengawas'}
              className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {KECAMATAN_SAMARINDA.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            {user.role === 'pengawas' && (
              <p className="text-[13px] text-on-surface-variant mt-1">
                Kecamatan tugas ditetapkan oleh admin DLH.
              </p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="btn-step w-full h-11 bg-primary text-on-primary font-medium text-[15px] rounded-lg disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
