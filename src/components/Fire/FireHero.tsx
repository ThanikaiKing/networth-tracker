// FireHero — the road to FIRE (accumulation view)

'use client';

import React from 'react';
import { FireCalculationResult } from '@/lib/fireTypes';
import { Segmented, Stat } from '@/components/ui/primitives';
import { inr, inrShort } from '@/lib/format';

interface FireHeroProps {
  calculation: FireCalculationResult;
  onSwitchMode?: () => void;
  isAccumulationMode: boolean;
}

export const FireModeToggle: React.FC<{ isAccumulationMode: boolean; onSwitchMode?: () => void }> = ({
  isAccumulationMode,
  onSwitchMode,
}) => (
  <Segmented
    label="View"
    options={[
      { value: 'after', label: 'After FIRE' },
      { value: 'road', label: 'Road to FIRE' },
    ]}
    value={isAccumulationMode ? 'road' : 'after'}
    onChange={(v) => {
      if ((v === 'road') !== isAccumulationMode) onSwitchMode?.();
    }}
  />
);

export const FireHero: React.FC<FireHeroProps> = ({ calculation, onSwitchMode, isAccumulationMode }) => {
  const {
    standardFireNumber,
    currentProgressPercentage,
    currentMonthlyPassiveIncome,
    yearsToFire,
    projectedFireDate,
    projectedFireAge,
    isFireAchieved,
    parameters,
  } = calculation;

  const progress = Math.min(100, currentProgressPercentage);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-medium leading-9 text-foreground">
            {isFireAchieved ? 'FIRE target reached' : `Financial freedom in ${yearsToFire} years`}
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-secondary-foreground">
            {isFireAchieved ? (
              <>
                The portfolio has passed the standard FIRE target of{' '}
                <span className="num text-foreground">{inr(standardFireNumber)}</span>.
              </>
            ) : (
              <>
                On current savings and returns, the portfolio crosses the FIRE target in{' '}
                <span className="text-foreground">{projectedFireDate}</span>, at age{' '}
                <span className="num text-foreground">{projectedFireAge}</span>.
              </>
            )}
          </p>
        </div>
        <FireModeToggle isAccumulationMode={isAccumulationMode} onSwitchMode={onSwitchMode} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="panel p-6 sm:col-span-2">
          <Stat
            label="Projected FIRE date"
            value={isFireAchieved ? 'Reached' : projectedFireDate}
            size="lg"
            valueClassName="text-accent"
          />
          <div className="mt-6">
            <div className="flex items-baseline justify-between text-[13px]">
              <span className="text-muted-foreground">Progress to target</span>
              <span className="num text-foreground">{currentProgressPercentage.toFixed(1)}%</span>
            </div>
            <div className="mt-2 h-1 rounded-sm bg-muted">
              <div className="h-1 rounded-sm bg-accent" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="panel p-6">
          <Stat label="FIRE target" value={inrShort(standardFireNumber)}>
            <p className="mt-3 text-[13px] text-muted-foreground">
              <span className="num">{calculation.swrMultiplier}×</span> yearly expenses
            </p>
          </Stat>
        </div>

        <div className="panel p-6">
          <Stat label="Portfolio" value={inrShort(parameters.currentPortfolio)}>
            <p className="mt-3 text-[13px] text-muted-foreground">
              Age <span className="num">{parameters.currentAge}</span> today
            </p>
          </Stat>
        </div>

        <div className="panel p-6">
          <Stat label="Passive income" value={inrShort(currentMonthlyPassiveIncome)}>
            <p className="mt-3 text-[13px] text-muted-foreground">
              a month at <span className="num">{parameters.safeWithdrawalRate}%</span> SWR
            </p>
          </Stat>
        </div>
      </div>
    </div>
  );
};
