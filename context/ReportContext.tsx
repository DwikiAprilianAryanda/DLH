'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ReportItem, ArmadaItem, NotificationItem } from '@/lib/mock-data';
import { useAuth } from '@/context/AuthContext';

interface ReportContextType {
  reports: ReportItem[];
  armada: ArmadaItem[];
  notifications: NotificationItem[];
  loading: boolean;
  addReport: (
    newReportData: Omit<ReportItem, 'id' | 'created_at' | 'updated_at' | 'status'>
  ) => Promise<{ report: ReportItem | null; error?: string; fields?: Record<string, string> }>;
  updateReportStatus: (
    id: string,
    status: ReportItem['status'],
    notes?: string,
    fotoBukti?: string
  ) => Promise<boolean>;
  deleteReport: (id: string) => Promise<{ success: boolean; error?: string }>;
  getReportById: (id: string) => ReportItem | undefined;
  markAllNotificationsRead: () => void;
  /** Ambil ulang daftar armada (setelah admin tambah/edit/hapus armada atau catat ritase). */
  refreshArmada: () => Promise<void>;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export function ReportProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [armada, setArmada] = useState<ArmadaItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/laporan');
      const data = await res.json();
      if (Array.isArray(data)) {
        setReports(data);
      }
    } catch (error) {
      console.error('Gagal ambil data laporan:', error);
    }
  };

  const fetchArmada = async () => {
    if (!user || user.role !== 'admin') {
      setArmada([]);
      return;
    }
    try {
      const res = await fetch('/api/armada');
      if (!res.ok) {
        setArmada([]);
        return;
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        setArmada(data);
      }
    } catch (error) {
      console.error('Gagal ambil data armada:', error);
    }
  };

  const fetchNotifications = async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    try {
      const res = await fetch('/api/notifikasi');
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotifications(data);
      }
    } catch (error) {
      console.error('Gagal ambil notifikasi:', error);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchReports(), fetchArmada(), fetchNotifications()]);
      setLoading(false);
    };
    loadAll();
  }, [user]);

  const addReport = async (
    data: Omit<ReportItem, 'id' | 'created_at' | 'updated_at' | 'status'>
  ): Promise<{ report: ReportItem | null; error?: string; fields?: Record<string, string> }> => {
    try {
      const res = await fetch('/api/laporan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        return {
          report: null,
          error: json?.error || 'Gagal mengirim laporan, coba lagi.',
          fields: json?.fields,
        };
      }

      setReports((prev) => [json, ...prev]);
      fetchNotifications();

      return { report: json };
    } catch (error) {
      console.error('Gagal kirim laporan:', error);
      return { report: null, error: 'Tidak bisa terhubung ke server. Periksa koneksi internet kamu.' };
    }
  };

  const updateReportStatus = async (
    id: string,
    status: ReportItem['status'],
    notes?: string,
    fotoBukti?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch(`/api/laporan/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          catatan_petugas: notes,
          foto_bukti_petugas: fotoBukti,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.error || 'Gagal update status laporan');
      }

      const updated = await res.json();
      setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
      fetchNotifications();
      return true;
    } catch (error) {
      console.error('Gagal update status laporan:', error);
      return false;
    }
  };

  const deleteReport = async (id: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/laporan/${id}`, {
        method: 'DELETE',
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        return {
          success: false,
          error: json?.error || 'Gagal menghapus laporan dari server.',
        };
      }

      setReports((prev) => prev.filter((r) => r.id !== id));
      return { success: true };
    } catch (error) {
      console.error('Gagal menghapus laporan:', error);
      return { success: false, error: 'Tidak dapat terhubung ke server.' };
    }
  };

  const getReportById = (id: string) => reports.find((r) => r.id === id);

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, dibaca: true })));
    try {
      await fetch('/api/notifikasi/mark-read', { method: 'PATCH' });
    } catch (error) {
      console.error('Gagal update status baca notifikasi:', error);
    }
  };

  return (
    <ReportContext.Provider
      value={{
        reports,
        armada,
        notifications,
        loading,
        addReport,
        updateReportStatus,
        deleteReport,
        getReportById,
        markAllNotificationsRead,
        refreshArmada: fetchArmada,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReports must be used within a ReportProvider');
  }
  return context;
}