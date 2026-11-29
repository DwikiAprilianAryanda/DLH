'use client';

import { useState } from 'react';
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
    <div className="min-h-screen bg-background pb-24">
      <Header />
      <main className="pt-20 px-4 max-w-md mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-on-surface">Daftar Akun</h1>
          <p className="text-xs text-on-surface-variant">
            Buat akun untuk melapor sampah dan memantau status laporan Anda
          </p>
        </div>

        {success && (
          <div className="mb-4 p-4 rounded-2xl bg-primary-container text-on-primary-container flex items-center gap-3">
            <span className="material-symbols-outlined text-2xl">check_circle</span>
            <p className="text-sm font-bold">Pendaftaran berhasil! Mengarahkan ke login...</p>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">Nama Lengkap *</label>
              <span className="text-[10px] text-on-surface-variant font-medium">{fullName.length}/50</span>
            </div>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value.slice(0, 50))} required
              minLength={3} maxLength={50} placeholder="Contoh: Budi Santoso"
              className="w-full px-3 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Email *</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="nama@email.com"
              className="w-full px-3 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">No. HP (WhatsApp)</label>
              <span className="text-[10px] text-on-surface-variant font-medium">{phone.length}/15</span>
            </div>
            <input type="tel" inputMode="numeric" value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 15))}
              placeholder="Contoh: 081234567890" maxLength={15}
              className="w-full px-3 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Password *</label>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              inputClassName="pl-3 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Konfirmasi Password *</label>
            <PasswordInput
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              inputClassName="pl-3 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <button type="submit" disabled={isSubmitting}
            className="w-full py-3 bg-primary text-on-primary font-bold text-sm rounded-2xl shadow-md hover:bg-primary/90 transition-all disabled:opacity-50">
            {isSubmitting ? 'Mendaftar...' : 'Daftar'}
          </button>

          <p className="text-center text-xs text-on-surface-variant">
            Sudah punya akun?{' '}
            <a href="/login" className="text-primary font-bold hover:underline">Login di sini</a>
          </p>
        </form>
      </main>
    </div>
  );
}