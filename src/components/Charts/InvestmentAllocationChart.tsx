// Investment allocation — holdings ranked by value, asset classes with expected returns

'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { InvestmentAllocationChartProps } from '@/lib/types';
import { getInvestmentAssetClass } from '@/lib/utils';
import { SkeletonChart } from '@/components/common/LoadingSpinner';
import { EmptyState, Panel, RankedBars } from '@/components/ui/primitives';
import { inr, inrShort, monthLabel } from '@/lib/format';

const DEFAULT_EXPECTED_RETURNS: Record<string, string> = {
  'Real Estate': '20',
  'Stock Market': '9',
  Alternate: '15',
  Gold: '12',
  Government: '10',
  Liquid: '7',
};

export const InvestmentAllocationChart: React.FC<InvestmentAllocationChartProps> = ({ data, isLoading }) => {
  const { holdings, assetClasses, total, asOf } = useMemo(() => {
    if (!data || data.length === 0) {
      return { holdings: [], assetClasses: [], total: 0, asOf: '' };
    }

    const latest = data[data.length - 1];
    const sum = latest.investments.subtotal;

    const items = latest.investments.accounts
      .map((inv) => {
        const value = inv.values[inv.values.length - 1] || 0;
        return {
          name: inv.name,
          value,
          percentage: sum > 0 ? (value / sum) * 100 : 0,
          category: getInvestmentAssetClass(inv.name),
        };
      })
      .filter((i) => i.value > 0)
      .sort((a, b) => b.value - a.value);

    const classMap = new Map<string, number>();
    items.forEach((i) => classMap.set(i.category, (classMap.get(i.category) || 0) + i.value));

    const classes = Array.from(classMap.entries())
      .map(([name, value]) => ({ name, value, percentage: sum > 0 ? (value / sum) * 100 : 0 }))
      .sort((a, b) => b.value - a.value);

    return { holdings: items, assetClasses: classes, total: sum, asOf: monthLabel(latest.date) };
  }, [data]);

  // Expected returns per asset class, persisted in localStorage
  const [expectedReturns, setExpectedReturns] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return DEFAULT_EXPECTED_RETURNS;
    try {
      const saved = JSON.parse(localStorage.getItem('investment-expected-returns') || '{}');
      return { ...DEFAULT_EXPECTED_RETURNS, ...saved };
    } catch {
      return DEFAULT_EXPECTED_RETURNS;
    }
  });

  useEffect(() => {
    localStorage.setItem('investment-expected-returns', JSON.stringify(expectedReturns));
  }, [expectedReturns]);

  const weightedReturn = useMemo(() => {
    if (total === 0) return null;
    let sum = 0;
    let coveredWeight = 0;
    assetClasses.forEach((ac) => {
      const ret = parseFloat(expectedReturns[ac.name] ?? '');
      if (!isNaN(ret)) {
        const weight = ac.value / total;
        sum += weight * ret;
        coveredWeight += weight;
      }
    });
    if (coveredWeight === 0) return null;
    return { value: sum, coveredWeight };
  }, [assetClasses, expectedReturns, total]);

  if (isLoading) return <SkeletonChart className="h-[480px]" />;

  if (!data || data.length === 0) {
    return <EmptyState title="No investment data" body="Investment allocation is not available." />;
  }

  const largest = holdings[0];

  return (
    <Panel
      title="Holdings"
      description={`${holdings.length} holdings across ${assetClasses.length} asset classes, as of ${asOf}`}
      meta={
        <div className="text-right">
          <p className="text-[13px] text-muted-foreground">Total invested</p>
          <p className="num mt-1 text-[20px] font-medium leading-none text-foreground">{inr(total)}</p>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Holdings */}
        <div className="lg:col-span-7">
          <RankedBars
            items={holdings.map((h) => ({
              name: h.name,
              note: h.category,
              value: inrShort(h.value),
              percent: h.percentage,
            }))}
          />
          {largest && (
            <p className="hairline-t mt-4 pt-4 text-[13px] text-muted-foreground">
              {largest.name} is the largest holding at{' '}
              <span className="num text-secondary-foreground">{largest.percentage.toFixed(1)}%</span> of the
              portfolio.
            </p>
          )}
        </div>

        {/* Asset classes with expected returns */}
        <div className="lg:col-span-5">
          <div className="inset p-4">
            <div className="flex items-baseline justify-between gap-4">
              <h4 className="font-medium text-foreground">Asset classes</h4>
              {weightedReturn !== null && (
                <p className="text-[13px] text-muted-foreground">
                  Weighted return{' '}
                  <span className="num ml-1 text-[15px] text-accent">{weightedReturn.value.toFixed(1)}%</span>
                  {weightedReturn.coveredWeight < 0.999 && (
                    <span className="num ml-1">({(weightedReturn.coveredWeight * 100).toFixed(0)}% covered)</span>
                  )}
                </p>
              )}
            </div>

            <table className="mt-4 w-full text-left">
              <thead>
                <tr className="text-[12px] text-muted-foreground">
                  <th className="pb-2 font-normal">Class</th>
                  <th className="pb-2 text-right font-normal">Share</th>
                  <th className="pb-2 text-right font-normal">Value</th>
                  <th className="w-24 pb-2 text-right font-normal">Expected</th>
                </tr>
              </thead>
              <tbody>
                {assetClasses.map((ac) => (
                  <tr key={ac.name} className="border-t border-border">
                    <td className="h-10 pr-2 text-foreground">{ac.name}</td>
                    <td className="num h-10 text-right text-secondary-foreground">{ac.percentage.toFixed(1)}%</td>
                    <td className="num h-10 text-right text-muted-foreground">{inrShort(ac.value)}</td>
                    <td className="h-10 text-right">
                      <label className="inline-flex items-center gap-1">
                        <span className="sr-only">Expected return for {ac.name}</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          placeholder="—"
                          value={expectedReturns[ac.name] ?? ''}
                          onChange={(e) =>
                            setExpectedReturns((prev) => ({ ...prev, [ac.name]: e.target.value }))
                          }
                          className="num h-7 w-14 rounded-md border border-input bg-deep px-2 text-right text-[13px] text-foreground transition-colors placeholder:text-muted-foreground focus:border-foreground/40 focus:outline-none"
                        />
                        <span className="text-[13px] text-muted-foreground">%</span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Panel>
  );
};
