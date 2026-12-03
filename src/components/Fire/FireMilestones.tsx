// FireMilestones — five levels of independence as one ledger table

'use client';

import React from 'react';
import { FireCalculationResult } from '@/lib/fireTypes';
import { SectionHeader } from '@/components/ui/primitives';
import { inr, inrShort } from '@/lib/format';

interface FireMilestonesProps {
  calculation: FireCalculationResult;
}

export const FireMilestones: React.FC<FireMilestonesProps> = ({ calculation }) => {
  const { milestones, currentMonthlyPassiveIncome } = calculation;

  return (
    <div>
      <SectionHeader
        title="Milestones"
        description="Five levels of financial independence, from coasting to a lavish lifestyle"
        actions={
          <p className="text-[13px] text-muted-foreground">
            Passive income now <span className="num text-foreground">{inr(currentMonthlyPassiveIncome)}</span> a month
          </p>
        }
      />

      <div className="panel mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="text-[12px] text-muted-foreground">
              <th className="h-11 pl-6 font-normal">Level</th>
              <th className="h-11 text-right font-normal">Spend a month</th>
              <th className="h-11 text-right font-normal">Target</th>
              <th className="h-11 w-[28%] pl-8 font-normal">Funded</th>
              <th className="h-11 pr-6 text-right font-normal">Gap</th>
            </tr>
          </thead>
          <tbody>
            {milestones.map((m) => {
              const isFull = m.progressPercentage >= 100;
              return (
                <tr key={m.type} className="border-t border-border">
                  <td className="py-4 pl-6">
                    <p className="text-foreground">{m.title}</p>
                    <p className="mt-1 text-[13px] text-muted-foreground">{m.tagline}</p>
                  </td>
                  <td className="num py-4 text-right text-secondary-foreground">{inr(m.monthlyExpense)}</td>
                  <td className="num py-4 text-right text-foreground" title={inr(m.targetCorpus)}>
                    {inrShort(m.targetCorpus)}
                  </td>
                  <td className="py-4 pl-8">
                    <div className="flex items-center gap-3">
                      <div className="h-1 flex-1 rounded-sm bg-muted">
                        <div
                          className="h-1 rounded-sm"
                          style={{
                            width: `${Math.min(100, m.progressPercentage)}%`,
                            background: isFull ? '#c9c9cd' : 'var(--accent)',
                          }}
                        />
                      </div>
                      <span className="num w-12 text-right text-[13px] text-foreground">
                        {Math.min(999, m.progressPercentage).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td className="num py-4 pr-6 text-right text-[13px]">
                    {isFull ? (
                      <span className="text-positive">+{inrShort(m.surplusOrDeficit)}</span>
                    ) : (
                      <span className="text-secondary-foreground">{inrShort(Math.abs(m.surplusOrDeficit))} to go</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
