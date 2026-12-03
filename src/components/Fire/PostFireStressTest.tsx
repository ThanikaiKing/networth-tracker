// PostFireStressTest — what a market crash does to the withdrawal rate

'use client';

import React from 'react';
import { FireCalculationResult } from '@/lib/fireTypes';
import { Fact, Panel, SectionHeader } from '@/components/ui/primitives';
import { inrShort } from '@/lib/format';
import { cn } from '@/lib/utils';

interface PostFireStressTestProps {
  calculation: FireCalculationResult;
}

export const PostFireStressTest: React.FC<PostFireStressTestProps> = ({ calculation }) => {
  const { postFireAnalytics, parameters } = calculation;
  const { stressTest25Percent, stressTest40Percent } = postFireAnalytics;

  const scenarios = [
    { title: 'Correction', drop: 25, test: stressTest25Percent },
    { title: 'Severe crash', drop: 40, test: stressTest40Percent },
  ];
  const allSafe = scenarios.every((s) => s.test.isStillSafe);

  return (
    <div>
      <SectionHeader
        title="Crash test"
        description="What a 25% or 40% market drop does to the withdrawal rate"
        actions={
          <span className="inline-flex items-center gap-2 text-[13px] text-secondary-foreground">
            <span className={cn('dot', allSafe ? 'bg-positive' : 'bg-accent')} />
            {allSafe ? 'Sustainable in both' : 'Needs a spending trim in a deep crash'}
          </span>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {scenarios.map(({ title, drop, test }) => (
          <Panel
            key={drop}
            title={title}
            meta={<span className="num text-[13px] text-muted-foreground">−{drop}%</span>}
          >
            <div className="grid grid-cols-3 gap-4">
              <Fact k="Portfolio after" v={inrShort(test.postDropPortfolio)} />
              <Fact
                k="Withdrawal rate"
                v={
                  <span className={test.isStillSafe ? 'text-foreground' : 'text-negative'}>
                    {test.newWithdrawalRate.toFixed(2)}%
                  </span>
                }
              />
              <Fact k="Recovery" v={`~${test.reboundYearsEstimate} yrs`} />
            </div>
            <p className="hairline-t mt-6 pt-4 text-[13px] text-muted-foreground">{test.safetyMessage}</p>
          </Panel>
        ))}
      </div>

      <p className="mt-3 text-[13px] text-muted-foreground">
        Withdrawal rate today:{' '}
        <span className="num">
          {parameters.currentPortfolio > 0
            ? ((parameters.yearlyExpense / parameters.currentPortfolio) * 100).toFixed(2)
            : '—'}
          %
        </span>
        . Recovery
        assumes the expected return of <span className="num">{parameters.expectedAnnualReturn}%</span> a year.
      </p>
    </div>
  );
};
