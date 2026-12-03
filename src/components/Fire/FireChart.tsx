// FireChart — the road to FIRE, where the portfolio crosses the moving target

'use client';

import React, { useMemo } from 'react';
import { TooltipItem } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { FireCalculationResult } from '@/lib/fireTypes';
import { LegendItem, Panel } from '@/components/ui/primitives';
import { C, accentFill, applyChartDefaults, axisX, axisY, horizonTick, lineBase, tooltipStyle } from '@/lib/chartTheme';
import { inrShort } from '@/lib/format';

applyChartDefaults();

interface FireChartProps {
  calculation: FireCalculationResult;
}

export const FireChart: React.FC<FireChartProps> = ({ calculation }) => {
  const { accumulationTrajectory, crossoverPoint } = calculation;

  const chart = useMemo(() => {
    const crossIndex = accumulationTrajectory.findIndex((d) => d.isCrossoverYear);
    const cross = accumulationTrajectory[crossIndex];

    return {
      tick: horizonTick({
        at: crossIndex,
        pointIndex: crossIndex >= 0 ? crossIndex : undefined,
        label: cross ? `FIRE · age ${cross.age}` : '',
      }),
      data: {
        labels: accumulationTrajectory.map((d) => `${d.calendarYear}`),
        datasets: [
          {
            label: 'Portfolio',
            data: accumulationTrajectory.map((d) => d.portfolioValue),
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
            label: 'FIRE target',
            data: accumulationTrajectory.map((d) => d.fireTargetNominal),
            borderColor: C.text,
            backgroundColor: C.text,
            borderDash: [6, 4],
            borderWidth: 1.5,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
          },
          {
            label: 'Money put in',
            data: accumulationTrajectory.map((d) => d.totalContributions),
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
                const d = accumulationTrajectory[items[0]?.dataIndex ?? 0];
                return d ? `${d.calendarYear} · age ${d.age}` : '';
              },
              label: (ctx: TooltipItem<'line'>) => ` ${ctx.dataset.label}  ${inrShort(ctx.parsed.y)}`,
            },
          },
        },
        scales: { x: axisX({ ticks: { color: C.muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 7, padding: 8 } }), y: axisY() },
      },
    };
  }, [accumulationTrajectory]);

  return (
    <Panel
      title="Road to FIRE"
      description="The portfolio against a FIRE target that rises with inflation"
      meta={
        crossoverPoint && (
          <p className="text-[13px] text-muted-foreground">
            Crosses in <span className="text-foreground">{crossoverPoint.monthDate}</span>, age{' '}
            <span className="num text-foreground">{crossoverPoint.age}</span>
          </p>
        )
      }
    >
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <LegendItem color={C.accent} label="Portfolio" />
        <LegendItem color={C.text} label="FIRE target" dashed />
        <LegendItem color={C.steps[2]} label="Money put in" dashed />
      </div>
      <div className="relative mt-4 h-[340px]">
        <Line data={chart.data} options={chart.options} plugins={[chart.tick]} />
      </div>
    </Panel>
  );
};
