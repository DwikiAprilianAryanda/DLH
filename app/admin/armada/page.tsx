'use client';

import { useReports } from '@/context/ReportContext';
import ArmadaManager from '@/components/admin/ArmadaManager';

export default function AdminArmadaPage() {
  const { armada } = useReports();

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-outline-variant">
        <h2 className="text-[22px] font-semibold text-on-surface leading-tight">
          Armada Kebersihan Kota Samarinda
        </h2>
        <p className="text-[14px] text-on-surface-variant mt-1">
          <span className="num font-medium text-on-surface">{armada.length}</span> unit armada terdaftar. Kelola data kendaraan dan pantau status operasional per unit.
        </p>
      </div>

      <ArmadaManager />
    </div>
  );
}
