// Asset growth by category — stacked areas, investments lead in marigold

'use client';

import React, { useMemo } from 'react';
import { TooltipItem } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { AssetGrowthChartProps } from '@/lib/types';
import { parseChartDate } from '@/lib/utils';
import { SkeletonChart } from '@/components/common/LoadingSpinner';
import { EmptyState, LegendItem, Panel } from '@/components/ui/primitives';
import { C, applyChartDefaults, axisX, axisY, lineBase, tooltipStyle } from '@/lib/chartTheme';
import { inr, inrShort, periodLabel, signedShort, tone } from '@/lib/format';
import { cn } from '@/lib/utils';

applyChartDefaults();

const SERIES = [
  { key: 'investments', label: 'Investments', color: C.accent, fill: 'rgba(233, 162, 59, 0.16)' },
  { key: 'otherAssets', label: 'Other assets', color: C.steps[0], fill: 'rgba(201, 201, 205, 0.08)' },
  { key: 'bankAccounts', label: 'Bank accounts', color: C.steps[2], fill: 'rgba(94, 94, 100, 0.12)' },
] as const;

export const AssetGrowthChart: React.FC<AssetGrowthChartProps> = ({ data, selectedPeriod, isLoading }) => {
  const series = useMemo(
    () =>
      SERIES.map((s) => ({
        ...s,
        values: (data || []).map((e) => e[s.key].subtotal),
      })),
    [data]
  );

  const chart = useMemo(() => {
    const labels = (data || []).map((e) => parseChartDate(e.date));
    return {
      data: {
        labels,
        datasets: series.map((s, i) => ({
          label: s.label,
          data: s.values,
          borderColor: s.color,
          backgroundColor: s.fill,
          borderWidth: i === 0 ? 2 : 1.5,
          fill: i === 0 ? 'origin' : '-1',
          tension: 0.35,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: s.color,
          pointHoverBorderColor: C.card,
        })),
      },
      options: {
        ...lineBase,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipStyle(),
            callbacks: {
              label: (ctx: TooltipItem<'line'>) => ` ${ctx.dataset.label}  ${inrShort(ctx.parsed.y)}`,
              footer: (items: TooltipItem<'line'>[]) => {
                const i = items[0]?.dataIndex ?? 0;
                const total = series.reduce((sum, s) => sum + (s.values[i] || 0), 0);
                return `Total  ${inr(total)}`;
              },
            },
          },
        },
        scales: {
          x: axisX(),
          y: axisY({ stacked: true }),
        },
      },
    };
  }, [data, series]);

  if (isLoading) return <SkeletonChart className="h-full min-h-[440px]" />;

  if (!data || data.length === 0) {
    return <EmptyState title="No data for this period" body="Asset growth is not available for the selected period." />;
  }

  const growth = series.map((s) => ({
    label: s.label,
    change: s.values.length > 1 ? s.values[s.values.length - 1] - s.values[0] : 0,
    current: s.values[s.values.length - 1] || 0,
  }));
  const totalGrowth = growth.reduce((sum, g) => sum + g.change, 0);

  return (
    <Panel
      title="Growth by category"
      description={`${periodLabel(selectedPeriod)}, stacked`}
      className="h-full"
      meta={
        <div className="text-right">
          <p className="text-[13px] text-muted-foreground">Change</p>
          <p className="num mt-1 text-[20px] font-medium leading-none text-foreground">{signedShort(totalGrowth)}</p>
        </div>
      }
    >
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {SERIES.map((s) => (
          <LegendItem key={s.key} color={s.color} label={s.label} />
        ))}
      </div>

      <div className="relative mt-4 h-[240px]">
        <Line data={chart.data} options={chart.options} />
      </div>

      <div className="hairline-t mt-6 grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
        {growth.map((g) => {
          const t = tone(g.change);
          return (
            <div key={g.label}>
              <p className="text-[13px] text-muted-foreground">{g.label}</p>
              <p
                className={cn(
                  'num mt-1',
                  t === 'positive' && 'text-positive',
                  t === 'negative' && 'text-negative',
                  t === 'neutral' && 'text-secondary-foreground'
                )}
              >
                {signedShort(g.change)}
              </p>
              <p className="num mt-1 text-[13px] text-muted-foreground">now {inrShort(g.current)}</p>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};
