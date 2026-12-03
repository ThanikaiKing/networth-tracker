'use client';

import React from 'react';
import { MetricsCardsProps } from '@/lib/types';
import { SkeletonCard } from '@/components/common/LoadingSpinner';
import { Stat } from '@/components/ui/primitives';
import { inr, signedPct, signedShort } from '@/lib/format';

interface Props extends MetricsCardsProps {
  since?: string;
  assets?: number;
  debt?: number;
}

export const MetricsCards: React.FC<Props> = ({
  currentNetWorth,
  totalGrowth,
  growthRate,
  isLoading,
  since,
  assets,
  debt,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SkeletonCard className="sm:col-span-2" />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const vs = since ? `since ${since}` : 'over this period';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="panel p-6 sm:col-span-2">
        <Stat label="Net worth" value={inr(currentNetWorth)} size="lg" valueClassName="text-accent" />
        {assets !== undefined && debt !== undefined && (
          <p className="mt-3 text-[13px] text-muted-foreground">
            Assets <span className="num text-secondary-foreground">{inr(assets)}</span>
            <span className="mx-2">·</span>
            Debt <span className="num text-secondary-foreground">{inr(debt)}</span>
          </p>
        )}
      </div>

      <div className="panel p-6">
        <Stat label="Growth" value={signedShort(totalGrowth)}>
          <p className="mt-3 text-[13px] text-muted-foreground">{vs}</p>
        </Stat>
      </div>

      <div className="panel p-6">
        <Stat label="Growth rate" value={signedPct(growthRate)}>
          <p className="mt-3 text-[13px] text-muted-foreground">{vs}</p>
        </Stat>
      </div>
    </div>
  );
};
