// FireDashboard - Master container component orchestrating live data and FIRE features

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useNetWorthData } from '@/hooks/useNetWorthData';
import { calculateInvestmentAnalytics } from '@/lib/analytics';
import { FireParameters } from '@/lib/fireTypes';
import { calculateFire } from '@/lib/fireCalculator';
import { PostFireHero } from './PostFireHero';
import { PostFireGrowthChart } from './PostFireGrowthChart';
import { PostFireFreedomMetrics } from './PostFireFreedomMetrics';
import { PostFireStressTest } from './PostFireStressTest';
import { FireHero } from './FireHero';
import { FireChart } from './FireChart';
import { FireControls } from './FireControls';
import { FireMilestones } from './FireMilestones';
import { WifeReassuranceSection } from './WifeReassuranceSection';
import { SkeletonCard, SkeletonChart } from '@/components/common/LoadingSpinner';
import { ErrorDisplay } from '@/components/common/ErrorBoundary';

export const FireDashboard: React.FC = () => {
  const { data, loading, error, refetch } = useNetWorthData('all');

  // Calculate live total investment value
  const liveTotalInvestmentValue = useMemo(() => {
    if (!data || !data.entries || data.entries.length === 0) return 0;
    const analytics = calculateInvestmentAnalytics(data.entries);
    if (analytics && analytics.totalInvestmentValue > 0) {
      return analytics.totalInvestmentValue;
    }
    const lastEntry = data.entries[data.entries.length - 1];
    return lastEntry?.investments?.subtotal || 0;
  }, [data]);

  // Initial parameters
  const [parameters, setParameters] = useState<FireParameters>({
    currentPortfolio: 0,
    monthlyExpense: 30000,
    yearlyExpense: 360000,
    expectedAnnualReturn: 13.0,
    inflationRate: 6.0,
    safeWithdrawalRate: 4.0,
    currentAge: 30,
    targetRetirementAge: 45,
    monthlySavings: 50000,
    annualSavingsStepUp: 10.0,
  });

  const [hasInitializedWithLive, setHasInitializedWithLive] = useState(false);
  const [isAccumulationMode, setIsAccumulationMode] = useState(false);

  // Sync initial portfolio with live investment value once fetched
  useEffect(() => {
    if (liveTotalInvestmentValue > 0 && !hasInitializedWithLive) {
      setParameters((prev) => ({
        ...prev,
        currentPortfolio: liveTotalInvestmentValue,
      }));
      setHasInitializedWithLive(true);
    }
  }, [liveTotalInvestmentValue, hasInitializedWithLive]);

  // Execute pure FIRE math engine
  const calculation = useMemo(() => {
    return calculateFire(parameters);
  }, [parameters]);

  if (loading && !hasInitializedWithLive) {
    return (
      <div className="flex flex-col gap-4">
        <div className="skeleton h-24 w-full max-w-xl" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <SkeletonCard className="lg:col-span-2" />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonChart className="h-[480px]" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorDisplay
        error={error}
        onRetry={refetch}
        className="max-w-2xl mx-auto my-12"
      />
    );
  }

  return (
    <div className="rise-in">
      {!isAccumulationMode ? (
        <PostFireHero
          calculation={calculation}
          onSwitchMode={() => setIsAccumulationMode(!isAccumulationMode)}
          isAccumulationMode={isAccumulationMode}
        />
      ) : (
        <FireHero
          calculation={calculation}
          onSwitchMode={() => setIsAccumulationMode(!isAccumulationMode)}
          isAccumulationMode={isAccumulationMode}
        />
      )}

      <div className="mt-4">
        {!isAccumulationMode ? (
          <PostFireGrowthChart calculation={calculation} />
        ) : (
          <FireChart calculation={calculation} />
        )}
      </div>

      <section className="mt-16">
        <FireMilestones calculation={calculation} />
      </section>

      <section className="mt-16">
        <FireControls
          parameters={parameters}
          onParametersChange={setParameters}
          liveTotalInvestmentValue={liveTotalInvestmentValue}
        />
      </section>

      <section className="mt-16">
        <PostFireFreedomMetrics calculation={calculation} />
      </section>

      <section className="mt-16">
        <PostFireStressTest calculation={calculation} />
      </section>

      <section className="mt-16">
        <WifeReassuranceSection parameters={parameters} calculation={calculation} />
      </section>
    </div>
  );
};
