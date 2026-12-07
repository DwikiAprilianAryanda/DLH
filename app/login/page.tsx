'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import PasswordInput from '@/components/ui/PasswordInput';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Format email tidak valid. Gunakan format yang benar (contoh: nama@domain.com).');
      return;
    }

    setIsSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      router.push(
        loggedInUser.role === 'admin' ? '/admin' : loggedInUser.role === 'pengawas' ? '/pengawas' : '/'
      );
    } catch (err: any) {
      setError(err.message || 'Gagal login');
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
            <h1 className="text-[24px] font-semibold text-on-surface">Masuk ke TROPIS</h1>
            <p className="text-[14px] text-on-surface-variant">
              Pantau riwayat laporan sampah Anda atau akses panel petugas DLH.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-[13px] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Email
              </label>
              <input
                id="login-email"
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
              <label htmlFor="login-password" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Password
              </label>
              <PasswordInput
                id="login-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                inputClassName="h-11 pl-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-step w-full h-11 bg-primary text-on-primary font-medium text-[15px] rounded-lg disabled:opacity-50"
            >
              {isSubmitting ? 'Memverifikasi...' : 'Masuk'}
            </button>

            <p className="text-center text-[14px] text-on-surface-variant pt-1">
              Belum punya akun?{' '}
              <Link href="/daftar" className="text-primary font-medium hover:underline">
                Daftar akun
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
