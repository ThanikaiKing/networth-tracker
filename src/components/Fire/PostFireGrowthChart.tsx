// PostFireGrowthChart — the portfolio over the decades after FIRE

'use client';

import React, { useMemo, useState } from 'react';
import { TooltipItem } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { FireCalculationResult } from '@/lib/fireTypes';
import { Fact, LegendItem, Panel, Segmented } from '@/components/ui/primitives';
import { C, accentFill, applyChartDefaults, axisX, axisY, horizonTick, lineBase, tooltipStyle } from '@/lib/chartTheme';
import { inr, inrShort } from '@/lib/format';

applyChartDefaults();

interface PostFireGrowthChartProps {
  calculation: FireCalculationResult;
}

export const PostFireGrowthChart: React.FC<PostFireGrowthChartProps> = ({ calculation }) => {
  const { postFireTrajectory, parameters } = calculation;
  const [horizonYears, setHorizonYears] = useState<15 | 30>(30);

  const visibleData = useMemo(() => postFireTrajectory.slice(0, horizonYears), [postFireTrajectory, horizonYears]);

  const chart = useMemo(() => {
    const labels = visibleData.map((d) => `${d.calendarYear}`);
    const targetIndex = visibleData.findIndex((d) => d.age === parameters.targetRetirementAge);

    return {
      tick: horizonTick({
        at: targetIndex,
        pointIndex: targetIndex >= 0 ? targetIndex : undefined,
        label: `Target age ${parameters.targetRetirementAge}`,
      }),
      data: {
        labels,
        datasets: [
          {
            label: 'Portfolio',
            data: visibleData.map((d) => d.endBalance),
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
          {
            label: 'In today’s money',
            data: visibleData.map((d) => d.realPurchasingPower),
            borderColor: C.steps[0],
            backgroundColor: C.steps[0],
            borderDash: [6, 4],
            borderWidth: 1.5,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
          },
          {
            label: 'Spent so far',
            data: visibleData.map((d) => d.cumulativeWithdrawals),
            borderColor: C.steps[2],
            backgroundColor: C.steps[2],
            borderDash: [2, 3],
            borderWidth: 1.5,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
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
              title: (items: TooltipItem<'line'>[]) => {
                const d = visibleData[items[0]?.dataIndex ?? 0];
                return d ? `${d.calendarYear} · age ${d.age}` : '';
              },
              label: (ctx: TooltipItem<'line'>) => ` ${ctx.dataset.label}  ${inrShort(ctx.parsed.y)}`,
              footer: (items: TooltipItem<'line'>[]) => {
                const d = visibleData[items[0]?.dataIndex ?? 0];
                return d
                  ? [`Withdrawn  ${inrShort(d.annualWithdrawalAmount)}`, `Surplus  +${inrShort(d.netSurplusAnnual)}`]
                  : [];
              },
            },
          },
        },
        scales: { x: axisX({ ticks: { color: C.muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 7, padding: 8 } }), y: axisY() },
      },
    };
  }, [visibleData, parameters.targetRetirementAge]);

  const endData = visibleData[visibleData.length - 1];

  return (
    <Panel
      title="Portfolio after FIRE"
      description="Funding the lifestyle every year and still outgrowing inflation"
      meta={
        <Segmented
          label="Horizon"
          options={[
            { value: 15, label: '15 years' },
            { value: 30, label: '30 years' },
          ]}
          value={horizonYears}
          onChange={setHorizonYears}
        />
      }
    >
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <LegendItem color={C.accent} label="Portfolio" />
        <LegendItem color={C.steps[0]} label="In today’s money" dashed />
        <LegendItem color={C.steps[2]} label="Spent so far" dashed />
      </div>

      <div className="relative mt-4 h-[340px]">
        <Line data={chart.data} options={chart.options} plugins={[chart.tick]} />
      </div>

      {endData && (
        <div className="hairline-t mt-6 grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
          <Fact k={`Today, age ${parameters.currentAge}`} v={inr(parameters.currentPortfolio)} />
          <Fact
            k={`In ${horizonYears} years`}
            v={
              <>
                {inr(endData.endBalance)}
                <span className="ml-2 text-[13px] text-muted-foreground">
                  {inrShort(endData.realPurchasingPower)} today
                </span>
              </>
            }
          />
          <Fact k={`Spent over ${horizonYears} years`} v={inr(endData.cumulativeWithdrawals)} />
        </div>
      )}
    </Panel>
  );
};
