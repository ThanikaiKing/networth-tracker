// Main chart: net worth over time

'use client';

import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { NetWorthChartProps } from '@/lib/types';
import { useChartData } from '@/hooks/useChartData';
import { SkeletonChart } from '@/components/common/LoadingSpinner';
import { EmptyState, Fact, Panel } from '@/components/ui/primitives';
import { applyChartDefaults, horizonTick } from '@/lib/chartTheme';
import { inrShort, monthLabel, periodLabel } from '@/lib/format';

applyChartDefaults();

export const NetWorthChart: React.FC<NetWorthChartProps> = ({ data, selectedPeriod, isLoading }) => {
  const { chartConfig, values, minValue, maxValue } = useChartData(data);

  const tick = useMemo(
    () =>
      horizonTick({
        at: values.length - 1,
        pointIndex: values.length - 1,
        label: 'Now',
      }),
    [values.length]
  );

  if (isLoading) return <SkeletonChart className="h-[480px]" />;

  if (!data || data.length === 0) {
    return <EmptyState title="No data for this period" body="Pick a longer period to see the trend." />;
  }

  const peakIndex = values.indexOf(maxValue);
  const lowIndex = values.indexOf(minValue);

  return (
    <Panel
      title="Net worth over time"
      description={periodLabel(selectedPeriod)}
      meta={<span className="num text-[13px] text-muted-foreground">{data.length} months</span>}
    >
      <div className="relative h-[340px]">
        <Line data={chartConfig.data} options={chartConfig.options} plugins={[tick]} />
      </div>

      <div className="hairline-t mt-6 grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
        <Fact k="Period" v={`${monthLabel(data[0]?.date)} – ${monthLabel(data[data.length - 1]?.date)}`} />
        <Fact k={`Peak · ${monthLabel(data[peakIndex]?.date)}`} v={inrShort(maxValue)} />
        <Fact k={`Low · ${monthLabel(data[lowIndex]?.date)}`} v={inrShort(minValue)} />
      </div>
    </Panel>
  );
};
