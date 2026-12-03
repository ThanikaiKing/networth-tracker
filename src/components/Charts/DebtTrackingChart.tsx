// Debt over time, with debt-to-asset ratio on a second axis

'use client';

import React, { useMemo } from 'react';
import { TooltipItem } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { CheckCircle2 } from 'lucide-react';
import { DebtTrackingChartProps } from '@/lib/types';
import { parseChartDate } from '@/lib/utils';
import { SkeletonChart } from '@/components/common/LoadingSpinner';
import { EmptyState, LegendItem, Panel, Stat } from '@/components/ui/primitives';
import { C, accentFill, applyChartDefaults, axisX, axisY, lineBase, tooltipStyle } from '@/lib/chartTheme';
import { inr, inrShort, periodLabel } from '@/lib/format';

applyChartDefaults();

export const DebtTrackingChart: React.FC<DebtTrackingChartProps> = ({ data, selectedPeriod, isLoading }) => {
  const labels = useMemo(() => (data || []).map((e) => parseChartDate(e.date)), [data]);
  const debtValues = useMemo(() => (data || []).map((e) => e.totalDebt), [data]);
  const ratios = useMemo(
    () => (data || []).map((e) => (e.totalAssets > 0 ? (e.totalDebt / e.totalAssets) * 100 : 0)),
    [data]
  );

  const chart = useMemo(
    () => ({
      data: {
        labels,
        datasets: [
          {
            label: 'Debt',
            data: debtValues,
            borderColor: C.accent,
            backgroundColor: accentFill,
            fill: true,
            borderWidth: 2,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHoverBackgroundColor: C.accent,
            pointHoverBorderColor: C.card,
            yAxisID: 'y',
          },
          {
            label: 'Debt to assets',
            data: ratios,
            borderColor: C.steps[1],
            backgroundColor: C.steps[1],
            fill: false,
            borderWidth: 1.5,
            borderDash: [4, 4],
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHoverBackgroundColor: C.steps[1],
            pointHoverBorderColor: C.card,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        ...lineBase,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipStyle(),
            callbacks: {
              label: (ctx: TooltipItem<'line'>) =>
                ctx.dataset.yAxisID === 'y1'
                  ? ` ${ctx.dataset.label}  ${ctx.parsed.y.toFixed(1)}%`
                  : ` ${ctx.dataset.label}  ${inrShort(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          x: axisX(),
          y: axisY({ position: 'left' as const }),
          y1: {
            position: 'right' as const,
            min: 0,
            max: 100,
            grid: { display: false },
            border: { display: false },
            ticks: { color: C.muted, padding: 12, maxTicksLimit: 5, callback: (v: string | number) => `${v}%` },
          },
        },
      },
    }),
    [labels, debtValues, ratios]
  );

  if (isLoading) return <SkeletonChart className="h-[480px]" />;

  if (!data || data.length === 0) {
    return <EmptyState title="No debt data" body="Debt tracking is not available for this period." />;
  }

  if (!debtValues.some((v) => v > 0)) {
    return (
      <EmptyState
        icon={<CheckCircle2 strokeWidth={1.5} />}
        title="No outstanding debt"
        body="Every loan in the sheet is at zero for this period."
      />
    );
  }

  const currentDebt = debtValues[debtValues.length - 1] || 0;
  const initialDebt = debtValues[0] || 0;
  const monthlyReduction = debtValues.length > 1 ? (initialDebt - currentDebt) / (debtValues.length - 1) : 0;
  const currentRatio = ratios[ratios.length - 1] || 0;
  const payoffMonths = monthlyReduction > 0 ? Math.ceil(currentDebt / monthlyReduction) : null;

  const risk =
    currentRatio > 50
      ? { label: 'High', note: 'Debt ratio needs attention', color: 'var(--negative)' }
      : currentRatio > 30
        ? { label: 'Moderate', note: 'Debt ratio is manageable', color: 'var(--accent)' }
        : { label: 'Low', note: 'Debt ratio is healthy', color: 'var(--positive)' };

  const summary =
    monthlyReduction > 0
      ? `Debt has come down by ${inrShort(monthlyReduction)} a month on average.`
      : monthlyReduction < 0
        ? `Debt has grown by ${inrShort(Math.abs(monthlyReduction))} a month on average.`
        : 'Debt has stayed level over this period.';

  return (
    <Panel
      title="Debt over time"
      description={periodLabel(selectedPeriod)}
      meta={
        <div className="text-right">
          <p className="inline-flex items-center gap-2 text-[13px] text-foreground">
            <span className="dot" style={{ background: risk.color }} />
            {risk.label} risk
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">{risk.note}</p>
        </div>
      }
    >
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <LegendItem color={C.accent} label="Debt" />
        <LegendItem color={C.steps[1]} label="Debt to assets, right axis" dashed />
      </div>

      <div className="relative mt-4 h-[260px]">
        <Line data={chart.data} options={chart.options} />
      </div>

      <div className="hairline-t mt-6 grid grid-cols-2 gap-6 pt-4 lg:grid-cols-4">
        <Stat size="sm" label="Current debt" value={inr(currentDebt)} />
        <Stat size="sm" label="Debt to assets" value={`${currentRatio.toFixed(1)}%`} />
        <Stat size="sm" label="Paid down per month" value={inrShort(Math.max(0, monthlyReduction))} />
        <Stat size="sm" label="Paid off in" value={payoffMonths ? `${payoffMonths} months` : '—'} />
      </div>

      <p className="mt-4 text-[13px] text-muted-foreground">{summary}</p>
    </Panel>
  );
};
