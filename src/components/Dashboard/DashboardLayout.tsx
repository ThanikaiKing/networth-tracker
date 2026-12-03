'use client';

import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { DashboardLayoutProps, TimePeriod } from '@/lib/types';
import { useNetWorthData } from '@/hooks/useNetWorthData';
import { Header } from '@/components/common/Header';
import { ErrorDisplay } from '@/components/common/ErrorBoundary';
import { MetricsCards } from './MetricsCards';
import { NetWorthChart } from './NetWorthChart';
import { PeriodSelector } from './PeriodSelector';
import { AssetAllocationChart } from '@/components/Charts/AssetAllocationChart';
import { AssetGrowthChart } from '@/components/Charts/AssetGrowthChart';
import { DebtTrackingChart } from '@/components/Charts/DebtTrackingChart';
import { InvestmentDashboard } from './InvestmentDashboard';
import { ProjectionSection } from './ProjectionSection';
import { SectionHeader } from '@/components/ui/primitives';
import { monthLabel } from '@/lib/format';

const AVAILABLE_PERIODS: TimePeriod[] = ['all', '6months', '3months', '1month'];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('all');
  const { data, loading, error, refetch } = useNetWorthData(selectedPeriod);

  const entries = data?.entries || [];
  const first = entries[0];
  const last = entries[entries.length - 1];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-8 sm:px-8">
        {error ? (
          <ErrorDisplay error={error} onRetry={refetch} className="mx-auto max-w-2xl" />
        ) : (
          <div className="rise-in">
            {/* Page head */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-[28px] font-medium leading-9 text-foreground">Financial overview</h1>
                <p className="mt-1 text-secondary-foreground">
                  {first && last ? (
                    <>
                      <span className="num">
                        {monthLabel(first.date)} – {monthLabel(last.date)}
                      </span>
                      <span className="mx-2 text-muted-foreground">·</span>
                      <span className="num">{entries.length}</span> months from Google Sheets
                    </>
                  ) : (
                    'Loading from Google Sheets'
                  )}
                </p>
              </div>
              <PeriodSelector
                selectedPeriod={selectedPeriod}
                onPeriodChange={setSelectedPeriod}
                availablePeriods={AVAILABLE_PERIODS}
              />
            </div>

            <div className="mt-6">
              <MetricsCards
                currentNetWorth={data?.summary.currentNetWorth || 0}
                totalGrowth={data?.summary.totalGrowth || 0}
                growthRate={data?.summary.growthRate || 0}
                isLoading={loading}
                since={first ? monthLabel(first.date) : undefined}
                assets={last?.totalAssets}
                debt={last?.totalDebt}
              />
            </div>

            <div className="mt-4">
              <NetWorthChart data={entries} selectedPeriod={selectedPeriod} isLoading={loading} />
            </div>

            {/* Assets */}
            <section className="mt-16">
              <SectionHeader title="Assets" description="Where the money sits and how each part has grown" />
              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <AssetAllocationChart data={entries} isLoading={loading} />
                </div>
                <div className="lg:col-span-7">
                  <AssetGrowthChart data={entries} selectedPeriod={selectedPeriod} isLoading={loading} />
                </div>
              </div>
            </section>

            {/* Investments */}
            <section className="mt-16">
              <InvestmentDashboard
                data={entries}
                selectedPeriod={selectedPeriod}
                onPeriodChange={setSelectedPeriod}
                isLoading={loading}
              />
            </section>

            {/* Debt */}
            <section className="mt-16">
              <SectionHeader title="Debt" description="Outstanding loans and how fast they are being paid down" />
              <div className="mt-6">
                <DebtTrackingChart data={entries} selectedPeriod={selectedPeriod} isLoading={loading} />
              </div>
            </section>

            {/* Projection */}
            <section className="mt-16">
              <ProjectionSection data={entries} isLoading={loading} />
            </section>

            {children && <div className="mt-16 space-y-6">{children}</div>}

            {data && !loading && (
              <footer className="hairline-t mt-16 flex flex-wrap items-center justify-between gap-3 pt-4 text-[13px] text-muted-foreground">
                <span>
                  Data as of <span className="num text-secondary-foreground">{monthLabel(last?.date)}</span>
                  <span className="mx-2">·</span>
                  Google Sheets
                </span>
                <button onClick={() => window.location.reload()} className="btn btn-ghost">
                  <RotateCw className="h-4 w-4" strokeWidth={1.5} />
                  Refresh
                </button>
              </footer>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
