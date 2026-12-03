// Investment value over time — total, or each holding with the largest in marigold

'use client';

import React, { useMemo, useState } from 'react';
import { TooltipItem } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { InvestmentGrowthChartProps, TimePeriod, NetWorthEntry } from '@/lib/types';
import { parseChartDate } from '@/lib/utils';
import { SkeletonChart } from '@/components/common/LoadingSpinner';
import { EmptyState, Panel, Segmented } from '@/components/ui/primitives';
import { C, accentFill, applyChartDefaults, axisX, axisY, fonts, lineBase, tooltipStyle } from '@/lib/chartTheme';
import { inr, inrShort, periodLabel, signedPct, signedShort, tone } from '@/lib/format';
import { cn } from '@/lib/utils';

applyChartDefaults();

const filterDataByPeriod = (data: NetWorthEntry[], period: TimePeriod) => {
  if (period === 'all' || data.length === 0) return data;
  const months = { '1month': 1, '3months': 3, '6months': 6 }[period];
  return data.slice(-months);
};

const latestValue = (values: number[]) => values[values.length - 1] || 0;

export const InvestmentGrowthChart: React.FC<InvestmentGrowthChartProps> = ({
  data,
  selectedPeriod,
  selectedInvestments = [],
  isLoading,
}) => {
  const [viewMode, setViewMode] = useState<'total' | 'individual'>('total');

  const filteredData = useMemo(() => filterDataByPeriod(data || [], selectedPeriod), [data, selectedPeriod]);

  // Every holding with a non-zero value in the period, largest first
  const holdings = useMemo(() => {
    const names = new Set<string>();
    filteredData.forEach((entry) => entry.investments.accounts.forEach((a) => names.add(a.name)));
    return Array.from(names)
      .filter((name) => selectedInvestments.length === 0 || selectedInvestments.includes(name))
      .map((name) => ({
        name,
        values: filteredData.map((entry) => {
          const account = entry.investments.accounts.find((a) => a.name === name);
          return account ? latestValue(account.values) : 0;
        }),
      }))
      .filter((h) => h.values.some((v) => v > 0))
      .sort((a, b) => latestValue(b.values) - latestValue(a.values));
  }, [filteredData, selectedInvestments]);

  const chart = useMemo(() => {
    const labels = filteredData.map((e) => parseChartDate(e.date));

    const datasets =
      viewMode === 'total'
        ? [
            {
              label: 'Total',
              data: filteredData.map((e) => e.investments.subtotal),
              borderColor: C.accent,
              backgroundColor: accentFill,
              fill: true,
              borderWidth: 2,
              tension: 0.35,
              pointRadius: 0,
              pointHoverRadius: 4,
              pointHoverBackgroundColor: C.accent,
              pointHoverBorderColor: C.card,
            },
          ]
        : holdings.map((h, i) => {
            const color = i === 0 ? C.accent : C.steps[Math.min(i - 1, C.steps.length - 1)];
            return {
              label: h.name,
              data: h.values,
              borderColor: color,
              backgroundColor: color,
              fill: false,
              borderWidth: i === 0 ? 2 : 1.25,
              tension: 0.35,
              pointRadius: 0,
              pointHoverRadius: 4,
              pointHoverBackgroundColor: color,
              pointHoverBorderColor: C.card,
            };
          });

    return {
      data: { labels, datasets },
      options: {
        ...lineBase,
        plugins: {
          legend: {
            display: viewMode === 'individual',
            position: 'bottom' as const,
            align: 'start' as const,
            labels: {
              color: C.secondary,
              font: { family: fonts().sans, size: 12 },
              usePointStyle: true,
              pointStyle: 'line' as const,
              boxWidth: 16,
              padding: 16,
            },
          },
          tooltip: {
            ...tooltipStyle(),
            itemSort: (a: TooltipItem<'line'>, b: TooltipItem<'line'>) => b.parsed.y - a.parsed.y,
            callbacks: {
              label: (ctx: TooltipItem<'line'>) => {
                const values = ctx.dataset.data as number[];
                const prev = ctx.dataIndex > 0 ? values[ctx.dataIndex - 1] : 0;
                const mom = prev > 0 ? `  ${signedPct(((ctx.parsed.y - prev) / prev) * 100)}` : '';
                return ` ${ctx.dataset.label}  ${inrShort(ctx.parsed.y)}${mom}`;
              },
            },
          },
        },
        scales: {
          x: axisX(),
          y: axisY({ beginAtZero: false }),
        },
      },
    };
  }, [filteredData, holdings, viewMode]);

  if (isLoading) return <SkeletonChart className="h-[480px]" />;

  if (!data || data.length === 0) {
    return <EmptyState title="No investment data" body="Investment values are not available." />;
  }

  const totals = filteredData.map((e) => e.investments.subtotal);
  const current = latestValue(totals);
  const initial = totals[0] || 0;
  const change = current - initial;
  const changePct = initial > 0 ? (change / initial) * 100 : 0;
  const t = tone(change);

  return (
    <Panel
      title="Investment value"
      description={`${periodLabel(selectedPeriod)} · ${holdings.filter((h) => latestValue(h.values) > 0).length} holdings held now`}
      meta={
        <Segmented
          label="View"
          options={[
            { value: 'total', label: 'Total' },
            { value: 'individual', label: 'By holding' },
          ]}
          value={viewMode}
          onChange={setViewMode}
        />
      }
    >
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="num text-[28px] font-medium leading-none text-foreground">{inr(current)}</span>
        <span
          className={cn(
            'num text-[13px]',
            t === 'positive' && 'text-positive',
            t === 'negative' && 'text-negative',
            t === 'neutral' && 'text-secondary-foreground'
          )}
        >
          {signedShort(change)} ({signedPct(changePct)})
        </span>
        <span className="text-[13px] text-muted-foreground">over the period</span>
      </div>

      <div className={cn('relative mt-6', viewMode === 'total' ? 'h-[280px]' : 'h-[360px]')}>
        {chart.data.datasets.length > 0 ? (
          <Line data={chart.data} options={chart.options} />
        ) : (
          <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground">
            No investment values in this period
          </div>
        )}
      </div>
    </Panel>
  );
};
