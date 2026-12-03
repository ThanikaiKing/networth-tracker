// Asset allocation — ranked list of asset categories with proportional bars

'use client';

import React from 'react';
import { AssetAllocationChartProps } from '@/lib/types';
import { calculateAssetAllocation } from '@/lib/utils';
import { SkeletonChart } from '@/components/common/LoadingSpinner';
import { EmptyState, Panel, RankedBars } from '@/components/ui/primitives';
import { inr, inrShort, monthLabel } from '@/lib/format';

export const AssetAllocationChart: React.FC<AssetAllocationChartProps> = ({ data, isLoading }) => {
  if (isLoading) return <SkeletonChart className="h-full min-h-[440px]" />;

  if (!data || data.length === 0) {
    return <EmptyState title="No asset data" body="Asset allocation is not available yet." />;
  }

  const latest = data[data.length - 1];

  if (latest.totalAssets === 0) {
    return <EmptyState title="No assets found" body="Add asset rows to the sheet to see the breakdown." />;
  }

  const allocation = calculateAssetAllocation(latest);
  const items = [
    { name: 'Investments', amount: latest.investments.subtotal, percent: allocation.investments },
    { name: 'Other assets', amount: latest.otherAssets.subtotal, percent: allocation.otherAssets },
    { name: 'Bank accounts', amount: latest.bankAccounts.subtotal, percent: allocation.bankAccounts },
  ]
    .filter((i) => i.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const lead = items[0];

  return (
    <Panel
      title="Allocation"
      description={`As of ${monthLabel(latest.date)}`}
      className="h-full"
      meta={
        <div className="text-right">
          <p className="text-[13px] text-muted-foreground">Total assets</p>
          <p className="num mt-1 text-[20px] font-medium leading-none text-foreground">{inr(latest.totalAssets)}</p>
        </div>
      }
    >
      <RankedBars items={items.map((i) => ({ name: i.name, value: inrShort(i.amount), percent: i.percent }))} />

      {lead && (
        <p className="hairline-t mt-4 pt-4 text-[13px] text-muted-foreground">
          {lead.name} hold the largest share, at{' '}
          <span className="num text-secondary-foreground">{lead.percent.toFixed(1)}%</span> of everything owned.
        </p>
      )}
    </Panel>
  );
};
