'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import PasswordInput from '@/components/ui/PasswordInput';
import { useAuth } from '@/context/AuthContext';

export default function DaftarPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    if (trimmedName.length < 3) {
      setError('Nama lengkap minimal 3 karakter');
      return;
    }
    if (trimmedName.length > 50) {
      setError('Nama lengkap maksimal 50 karakter');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Format email tidak valid. Gunakan format yang benar (contoh: nama@domain.com).');
      return;
    }

    if (phone.trim() && (phone.trim().length < 10 || phone.trim().length > 15)) {
      setError('Nomor HP harus berupa angka 10 - 15 digit (contoh: 081234567890)');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi password tidak sama');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ full_name: trimmedName, email: email.trim(), password, phone: phone.trim() });
      setSuccess(true);
      setTimeout(() => router.push('/login'), 1500);
    } catch (err: any) {
      setError(err.message || 'Gagal mendaftar');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-16">
      <Header />
      <main id="main-content" className="pt-24 md:pt-28 px-4 sm:px-6 max-w-md mx-auto">
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-[24px] font-semibold text-on-surface">Daftar akun warga</h1>
            <p className="text-[14px] text-on-surface-variant">
              Simpan riwayat pengaduan dan pantau progres penanganan laporan Anda.
            </p>
          </div>

          {success && (
            <div className="p-4 rounded-lg bg-primary-container text-on-primary-container flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              <p className="text-[14px] font-medium">Pendaftaran berhasil. Mengarahkan ke halaman login...</p>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-[13px] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="reg-name" className="block text-[14px] font-medium text-on-surface">
                  Nama lengkap
                </label>
                <span className="num text-[12px] text-on-surface-variant">{fullName.length}/50</span>
              </div>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value.slice(0, 50))}
                required
                minLength={3}
                maxLength={50}
                placeholder="Contoh: Budi Santoso"
                className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="nama@email.com"
                className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="reg-phone" className="block text-[14px] font-medium text-on-surface">
                  Nomor HP / WhatsApp <span className="text-on-surface-variant font-normal">(opsional)</span>
                </label>
                <span className="num text-[12px] text-on-surface-variant">{phone.length}/15</span>
              </div>
              <input
                id="reg-phone"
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
              <label htmlFor="reg-password" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Password
              </label>
              <PasswordInput
                id="reg-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                inputClassName="h-11 pl-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Konfirmasi password
              </label>
              <PasswordInput
                id="reg-confirm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                inputClassName="h-11 pl-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-step w-full h-11 bg-primary text-on-primary font-medium text-[15px] rounded-lg disabled:opacity-50"
            >
              {isSubmitting ? 'Mendaftar...' : 'Buat Akun'}
            </button>

            <p className="text-center text-[14px] text-on-surface-variant pt-1">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-primary font-medium hover:underline">
                Masuk
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
