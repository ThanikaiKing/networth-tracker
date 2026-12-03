// PostFireFreedomMetrics — spending headroom and where each year's returns go

'use client';

import React, { useState } from 'react';
import { Sprout, TrendingUp } from 'lucide-react';
import { FireCalculationResult } from '@/lib/fireTypes';
import { Fact, Panel, SectionHeader, Segmented, rangeFill } from '@/components/ui/primitives';
import { inr, inrShort } from '@/lib/format';
import { cn } from '@/lib/utils';

interface PostFireFreedomMetricsProps {
  calculation: FireCalculationResult;
}

const UPGRADE_MAX = 150000;
const PRESETS = [0, 15000, 30000, 50000, 100000];

export const PostFireFreedomMetrics: React.FC<PostFireFreedomMetricsProps> = ({ calculation }) => {
  const { parameters, postFireAnalytics } = calculation;
  const { currentPortfolio, expectedAnnualReturn, monthlyExpense } = parameters;
  const { reinvestmentRatePercent, netRealSurplusRate } = postFireAnalytics;

  const [upgradeAddMonthly, setUpgradeAddMonthly] = useState<number>(0);

  const upgradedMonthlyExpense = monthlyExpense + upgradeAddMonthly;
  const upgradedYearlyExpense = upgradedMonthlyExpense * 12;
  const upgradedWithdrawalRate = currentPortfolio > 0 ? (upgradedYearlyExpense / currentPortfolio) * 100 : 0;
  const isUpgradeSafe = upgradedWithdrawalRate <= 5.0;
  const upgradedAnnualSurplus = currentPortfolio * (expectedAnnualReturn / 100) - upgradedYearlyExpense;

  const spendShare = Math.max(0, 100 - reinvestmentRatePercent);

  return (
    <div>
      <SectionHeader title="Spending" description="How much more the household could spend, and where returns go" />

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Lifestyle upgrade */}
        <Panel
          title="Lifestyle upgrade"
          description="A bigger home, a new car, more travel: try a higher monthly budget"
          meta={
            <span className="inline-flex items-center gap-2 text-[13px] text-secondary-foreground">
              <span className={cn('dot', isUpgradeSafe ? 'bg-positive' : 'bg-negative')} />
              {isUpgradeSafe ? 'Sustainable' : 'Eats into the buffer'}
            </span>
          }
        >
          <div className="flex items-baseline justify-between">
            <label htmlFor="upgrade" className="text-[13px] text-muted-foreground">
              Extra spend a month
            </label>
            <span className="num text-[20px] font-medium text-foreground">+{inr(upgradeAddMonthly)}</span>
          </div>
          <input
            id="upgrade"
            type="range"
            min={0}
            max={UPGRADE_MAX}
            step={5000}
            value={upgradeAddMonthly}
            onChange={(e) => setUpgradeAddMonthly(Number(e.target.value))}
            className="range mt-3"
            style={rangeFill(upgradeAddMonthly, 0, UPGRADE_MAX)}
          />
          <Segmented
            label="Upgrade presets"
            className="mt-3 max-w-full overflow-x-auto"
            options={PRESETS.map((p) => ({ value: p, label: p === 0 ? 'Today' : `+${inrShort(p)}` }))}
            value={PRESETS.includes(upgradeAddMonthly) ? upgradeAddMonthly : -1}
            onChange={setUpgradeAddMonthly}
          />

          <div className="hairline-t mt-6 grid grid-cols-2 gap-4 pt-4">
            <Fact
              k="Monthly budget"
              v={
                <>
                  {inr(upgradedMonthlyExpense)}
                  <span className="ml-2 text-[13px] text-muted-foreground">{upgradedWithdrawalRate.toFixed(2)}% SWR</span>
                </>
              }
            />
            <Fact
              k={upgradedAnnualSurplus >= 0 ? 'Still grows each year by' : 'Draws down each year by'}
              v={
                <span className={upgradedAnnualSurplus >= 0 ? 'text-positive' : 'text-negative'}>
                  {inrShort(Math.abs(upgradedAnnualSurplus))}
                </span>
              }
            />
          </div>
        </Panel>

        {/* Where returns go */}
        <Panel title="Where returns go" description="Each year’s portfolio return, split between living and growing">
          <div className="flex justify-between text-[13px]">
            <span className="inline-flex items-center gap-2 text-secondary-foreground">
              <span className="dot" style={{ background: '#6e6e74' }} />
              Spent <span className="num text-foreground">{spendShare.toFixed(1)}%</span>
            </span>
            <span className="inline-flex items-center gap-2 text-secondary-foreground">
              <span className="dot bg-accent" />
              Reinvested <span className="num text-foreground">{reinvestmentRatePercent.toFixed(1)}%</span>
            </span>
          </div>
          <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-sm">
            <div style={{ width: `${Math.max(2, spendShare)}%`, background: '#6e6e74' }} />
            <div className="bg-accent" style={{ width: `${Math.min(98, reinvestmentRatePercent)}%` }} />
          </div>

          <ul className="mt-6 flex flex-col gap-4 text-[13px]">
            <li className="flex gap-3">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
              <p className="text-muted-foreground">
                <span className="text-foreground">Capital is not drawn down. </span>
                After inflation and spending the portfolio still gains{' '}
                <span className="num text-secondary-foreground">+{netRealSurplusRate}%</span> a year, so withdrawals
                stay below returns.
              </p>
            </li>
            <li className="flex gap-3">
              <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
              <p className="text-muted-foreground">
                <span className="text-foreground">Family wealth compounds. </span>
                In a normal year the portfolio adds{' '}
                <span className="num text-secondary-foreground">
                  +{inrShort(postFireAnalytics.netAnnualGrowthAmount)}
                </span>{' '}
                on top of everything spent.
              </p>
            </li>
          </ul>

          <div className="hairline-t mt-6 flex justify-between pt-4 text-[13px] text-muted-foreground">
            <span>
              Target is <span className="num">{calculation.swrMultiplier}×</span> yearly expenses
            </span>
            <span>
              Funded <span className="num text-foreground">{calculation.currentProgressPercentage.toFixed(0)}%</span>
            </span>
          </div>
        </Panel>
      </div>
    </div>
  );
};
