// Custom hook for the main net worth chart

import { useMemo } from 'react';
import { TooltipItem } from 'chart.js';
import { NetWorthEntry, ChartDataPoint } from '@/lib/types';
import { generateChartData, parseChartDate } from '@/lib/utils';
import { C, accentFill, axisX, axisY, lineBase, tooltipStyle } from '@/lib/chartTheme';
import { inr } from '@/lib/format';

export const useChartData = (data: NetWorthEntry[]) => {
  const chartData: ChartDataPoint[] = useMemo(
    () => (!data || data.length === 0 ? [] : generateChartData(data)),
    [data]
  );

  const labels = useMemo(() => chartData.map((p) => parseChartDate(p.x)), [chartData]);
  const values = useMemo(() => chartData.map((p) => p.y), [chartData]);
  const minValue = useMemo(() => (values.length ? Math.min(...values) : 0), [values]);
  const maxValue = useMemo(() => (values.length ? Math.max(...values) : 0), [values]);

  const chartConfig = useMemo(
    () => ({
      type: 'line' as const,
      data: {
        labels,
        datasets: [
          {
            label: 'Net worth',
            data: values,
            borderColor: C.accent,
            backgroundColor: accentFill,
            borderWidth: 2,
            fill: true,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHoverBackgroundColor: C.accent,
            pointHoverBorderColor: C.card,
            pointHoverBorderWidth: 2,
          },
        ],
      },
      options: {
        ...lineBase,
        layout: { padding: { top: 4 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipStyle(),
            displayColors: false,
            callbacks: {
              label: (context: TooltipItem<'line'>) => inr(context.parsed.y),
            },
          },
        },
        scales: {
          x: axisX(),
          y: axisY(),
        },
      },
    }),
    [labels, values]
  );

  return { chartData, labels, values, minValue, maxValue, chartConfig };
};
