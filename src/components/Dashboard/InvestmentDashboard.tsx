// Investments section: headline stats, value over time, holdings

'use client';

import React, { useMemo } from 'react';
import { InvestmentDashboardProps } from '@/lib/types';
import { InvestmentGrowthChart } from '@/components/Charts/InvestmentGrowthChart';
import { InvestmentAllocationChart } from '@/components/Charts/InvestmentAllocationChart';
import { PeriodSelector } from '@/components/Dashboard/PeriodSelector';
import { calculateInvestmentAnalytics } from '@/lib/analytics';
import { SkeletonCard } from '@/components/common/LoadingSpinner';
import { EmptyState, SectionHeader, Stat } from '@/components/ui/primitives';
import { inr, signedPct } from '@/lib/format';

export const InvestmentDashboard: React.FC<InvestmentDashboardProps> = ({
  data,
  selectedPeriod,
  onPeriodChange,
  isLoading,
}) => {
  const analytics = useMemo(() => {
    if (!data || data.length === 0) return null;
    return calculateInvestmentAnalytics(data);
  }, [data]);

  const totalInvestmentValue = analytics?.totalInvestmentValue || 0;
  const averageGrowthRate = analytics?.averageGrowthRate || 0;
  const diversificationScore = analytics?.diversificationScore || 0;

  const header = (
    <SectionHeader
      title="Investments"
      description="Value of every holding, month by month"
      actions={
        <PeriodSelector
          selectedPeriod={selectedPeriod}
          onPeriodChange={onPeriodChange}
          availablePeriods={['all', '6months', '3months', '1month']}
        />
      }
    />
  );

  if (isLoading) {
    return (
      <div>
        {header}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div>
        {header}
        <EmptyState
          className="mt-6"
          title="No investment data"
          body="Add investment rows to the Google Sheet to track them here."
        />
      </div>
    );
  }

  const diversificationNote =
    diversificationScore >= 70
      ? 'Well diversified'
      : diversificationScore >= 50
        ? 'Moderately diversified'
        : 'Concentrated in a few holdings';

  return (
    <div>
      {header}

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="panel p-6">
          <Stat label="Invested value" value={inr(totalInvestmentValue)}>
            <p className="mt-3 text-[13px] text-muted-foreground">Across all holdings</p>
          </Stat>
        </div>
        <div className="panel p-6">
          <Stat label="Average growth rate" value={signedPct(averageGrowthRate)}>
            <p className="mt-3 text-[13px] text-muted-foreground">Mean across holdings</p>
          </Stat>
        </div>
        <div className="panel p-6">
          <Stat
            label="Diversification"
            value={
              <>
                {diversificationScore.toFixed(0)}
                <span className="text-muted-foreground"> / 100</span>
              </>
            }
          >
            <p className="mt-3 text-[13px] text-muted-foreground">{diversificationNote}</p>
          </Stat>
        </div>
      </div>

      <div className="mt-4">
        <InvestmentGrowthChart data={data} selectedPeriod={selectedPeriod} isLoading={isLoading} />
      </div>

      <div className="mt-4">
        <InvestmentAllocationChart data={data} isLoading={isLoading} />
      </div>
    </div>
  );
};
