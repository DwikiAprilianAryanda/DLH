'use client';

import { useState } from 'react';
import type { ReportItem, ArmadaItem } from '@/lib/mock-data';
import type { TpsItem } from '@/components/map/TpsMap';
import MonthlyRecapChart from './MonthlyRecapChart';
import SurveyRecapChart, { type SurveiItem } from './SurveyRecapChart';
import CriticalTpsList from './CriticalTpsList';
import ExportExcelButton from './ExportExcelButton';

interface RekapTabsProps {
  reports: ReportItem[];
  surveiList: SurveiItem[];
  tpsList?: TpsItem[];
  armadaList?: ArmadaItem[];
  selectedKecamatan?: string;
}

type TabKey = 'tps_kritis' | 'laporan' | 'survey';

export default function RekapTabs({
  reports,
  surveiList,
  tpsList = [],
  selectedKecamatan = 'Semua Kecamatan',
}: RekapTabsProps) {
  const [tab, setTab] = useState<TabKey>('tps_kritis');

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'tps_kritis', label: 'Area Kritis' },
    { key: 'laporan', label: 'Rekap Laporan Bulanan' },
    { key: 'survey', label: 'Survei Kepuasan' },
  ];

  return (
    <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
      <div className="px-5 pt-2 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                type="button"
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`relative px-3 py-3 text-[14px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t.label}
                {active && <span className="absolute bottom-0 inset-x-3 h-[2px] bg-primary" />}
              </button>
            );
          })}
        </div>
        <div className="pb-2 sm:pb-0">
          <ExportExcelButton kecamatan={selectedKecamatan} />
        </div>
      </div>

      <div className="p-5">
        {tab === 'tps_kritis' && (
          <CriticalTpsList
            reports={reports}
            tpsList={tpsList}
            selectedKecamatan={selectedKecamatan}
          />
        )}

        {tab === 'laporan' && <MonthlyRecapChart reports={reports} />}

        {tab === 'survey' && <SurveyRecapChart surveiList={surveiList} />}
      </div>
    </div>
  );
}
