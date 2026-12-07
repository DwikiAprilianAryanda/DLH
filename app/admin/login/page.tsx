'use client';

import { useState } from 'react';
import Link from 'next/link';
import PasswordInput from '@/components/ui/PasswordInput';
import ThemeToggle from '@/components/ThemeToggle';
import { useAuth } from '@/context/AuthContext';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const loggedInUser = await login(email, password);

      // Semua jenis akun boleh masuk dari halaman ini; tujuan mengikuti peran akun.
      window.location.href =
        loggedInUser.role === 'admin' ? '/admin' : loggedInUser.role === 'pengawas' ? '/pengawas' : '/';
    } catch (err: any) {
      setErrorMsg(err.message || 'Email atau password salah.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[19px]">eco</span>
          </div>
          <span className="font-semibold text-[17px] text-on-surface tracking-tight">TROPIS</span>
        </Link>
        <ThemeToggle />
      </div>

      <main id="main-content" className="w-full max-w-md mx-auto my-8">
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <p className="text-[13px] font-medium text-on-surface-variant">
              Dinas Lingkungan Hidup Kota Samarinda
            </p>
            <h1 className="text-[24px] font-semibold text-on-surface">Portal Admin & Petugas</h1>
            <p className="text-[14px] text-on-surface-variant">
              Masuk dengan akun kedinasan untuk mengelola laporan, TPS, dan armada.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-error-container text-on-error-container text-[13px] font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Email kedinasan
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@dlh.samarindakota.go.id"
                className="w-full h-11 px-3.5 bg-surface-container-low border border-outline-variant rounded-lg text-[15px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-[14px] font-medium text-on-surface mb-1.5">
                Kata sandi
              </label>
              <PasswordInput
                id="admin-password"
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
              className="btn-step w-full h-11 bg-primary text-on-primary font-medium text-[15px] rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                  Memverifikasi...
                </>
              ) : (
                'Masuk Dashboard'
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-outline-variant text-center">
            <Link
              href="/"
              className="text-[14px] font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              &larr; Kembali ke Portal Warga
            </Link>
          </div>
        </div>
      </main>

      <div className="text-center text-[13px] text-on-surface-variant">
        TROPIS · Dinas Lingkungan Hidup Kota Samarinda
      </div>
    </div>
  );
}
