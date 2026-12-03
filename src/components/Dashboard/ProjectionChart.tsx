// Net worth projection: history in ink, three scenarios ahead, moderate leads

'use client';

import React, { useMemo } from 'react';
import { Chart as ChartJS, TimeScale, TooltipItem } from 'chart.js';
import 'chartjs-adapter-date-fns';
import { Line } from 'react-chartjs-2';
import { NetWorthEntry, ProjectionResult } from '@/lib/types';
import { SkeletonChart } from '@/components/common/LoadingSpinner';
import { EmptyState, LegendItem, Panel } from '@/components/ui/primitives';
import { C, applyChartDefaults, axisY, horizonTick, lineBase, tooltipStyle } from '@/lib/chartTheme';
import { inr, inrShort, signedPct } from '@/lib/format';

ChartJS.register(TimeScale);
applyChartDefaults();

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Apr, 2025" → "2025-04" so the time scale can read it */
const toISOMonth = (date: string): string => {
  const [mon, year] = date.replace(',', '').split(/\s+/);
  const m = MONTHS.indexOf(mon);
  return m >= 0 && year ? `${year}-${String(m + 1).padStart(2, '0')}` : date;
};

export const SCENARIOS = [
  { name: 'conservative', label: 'Conservative', share: '70%', color: C.steps[2], width: 1.5 },
  { name: 'moderate', label: 'Moderate', share: '100%', color: C.accent, width: 2 },
  { name: 'aggressive', label: 'Aggressive', share: '130%', color: C.steps[0], width: 1.5 },
] as const;

interface Props {
  data: NetWorthEntry[];
  projectionResult: ProjectionResult | null;
  isLoading: boolean;
}

export const ProjectionChart: React.FC<Props> = ({ data, projectionResult, isLoading }) => {
  const chart = useMemo(() => {
    if (isLoading || !data.length || !projectionResult) return null;

    const historical = data.map((e) => ({ x: toISOMonth(e.date), y: e.netWorth }));
    const last = historical[historical.length - 1];

    const datasets = [
      {
        label: 'Actual',
        data: historical,
        borderColor: C.text,
        backgroundColor: C.text,
        borderWidth: 2,
        tension: 0.35,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: C.text,
        pointHoverBorderColor: C.card,
        fill: false,
      },
      ...SCENARIOS.map((s) => {
        const scenario = projectionResult.scenarios.find((p) => p.name === s.name);
        return {
          label: s.label,
          // Start each scenario at today's figure so the lines branch from the same point
          data: [last, ...(scenario?.data.map((p) => ({ x: p.x, y: p.y })) || [])],
          borderColor: s.color,
          backgroundColor: s.color,
          borderWidth: s.width,
          borderDash: [6, 4],
          tension: 0.35,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: s.color,
          pointHoverBorderColor: C.card,
          fill: false,
        };
      }),
    ];

    const [y, m] = last.x.split('-').map(Number);
    const todayTs = new Date(y, (m || 1) - 1, 1).getTime();

    return {
      tick: horizonTick({ at: todayTs, label: 'Today', pointIndex: historical.length - 1, datasetIndex: 0 }),
      data: { datasets },
      options: {
        ...lineBase,
        scales: {
          x: {
            type: 'time' as const,
            time: { unit: 'year' as const, displayFormats: { year: 'yyyy', month: 'MMM yyyy' } },
            grid: { display: false },
            border: { color: C.hairline },
            ticks: { color: C.muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 8, padding: 8 },
          },
          y: axisY({ beginAtZero: false }),
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipStyle(),
            itemSort: (a: TooltipItem<'line'>, b: TooltipItem<'line'>) => b.parsed.y - a.parsed.y,
            callbacks: {
              title: (items: TooltipItem<'line'>[]) =>
                new Date(items[0].parsed.x).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' }),
              label: (ctx: TooltipItem<'line'>) => ` ${ctx.dataset.label}  ${inrShort(ctx.parsed.y)}`,
            },
          },
        },
      },
    };
  }, [data, projectionResult, isLoading]);

  if (isLoading) return <SkeletonChart className="h-[520px]" />;

  if (!data || data.length === 0) {
    return <EmptyState title="No history to project from" body="Net worth history is needed for a projection." />;
  }

  if (!projectionResult || !chart) {
    return <EmptyState title="Projection unavailable" body="There is not enough history for a reliable projection." />;
  }

  const years = projectionResult.projectionPeriodYears;
  const current = projectionResult.summary.currentNetWorth;

  return (
    <Panel
      title="Net worth ahead"
      description={`History, then ${years} ${years === 1 ? 'year' : 'years'} of projection`}
      meta={
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <LegendItem color={C.text} label="Actual" />
          {SCENARIOS.map((s) => (
            <LegendItem key={s.name} color={s.color} label={s.label} dashed />
          ))}
        </div>
      }
    >
      <div className="relative h-[340px]">
        <Line data={chart.data} options={chart.options} plugins={[chart.tick]} />
      </div>

      {/* Scenario comparison */}
      <div className="hairline-t mt-6 overflow-x-auto pt-2">
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="text-[12px] text-muted-foreground">
              <th className="h-10 font-normal">Scenario</th>
              <th className="h-10 text-right font-normal">Of past growth</th>
              <th className="h-10 text-right font-normal">In {years} years</th>
              <th className="h-10 text-right font-normal">Change</th>
              <th className="h-10 text-right font-normal">Confidence</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border">
              <td className="h-11 text-secondary-foreground">Today</td>
              <td className="num h-11 text-right text-muted-foreground">—</td>
              <td className="num h-11 text-right text-foreground">{inr(current)}</td>
              <td className="num h-11 text-right text-muted-foreground">—</td>
              <td className="num h-11 text-right text-muted-foreground">—</td>
            </tr>
            {SCENARIOS.map((s) => {
              const scenario = projectionResult.scenarios.find((p) => p.name === s.name);
              const final = scenario?.data[scenario.data.length - 1]?.y || 0;
              const change = current > 0 ? ((final - current) / current) * 100 : 0;
              const lead = s.name === 'moderate';
              return (
                <tr key={s.name} className="border-t border-border">
                  <td className="h-11">
                    <span className="inline-flex items-center gap-2 text-foreground">
                      <span className="dot" style={{ background: s.color }} />
                      {s.label}
                    </span>
                  </td>
                  <td className="num h-11 text-right text-muted-foreground">{s.share}</td>
                  <td className={`num h-11 text-right ${lead ? 'text-accent' : 'text-foreground'}`}>
                    {inrShort(final)}
                  </td>
                  <td className="num h-11 text-right text-secondary-foreground">{signedPct(change)}</td>
                  <td className="num h-11 text-right text-secondary-foreground">
                    {scenario ? `${scenario.confidenceLevel}%` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
};
