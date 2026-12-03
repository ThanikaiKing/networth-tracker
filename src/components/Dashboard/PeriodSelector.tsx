'use client';

import React from 'react';
import { PeriodSelectorProps, TimePeriod } from '@/lib/types';
import { Segmented } from '@/components/ui/primitives';

const PERIOD_OPTIONS: { value: TimePeriod; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: '6months', label: '6M' },
  { value: '3months', label: '3M' },
  { value: '1month', label: '1M' },
];

export const PeriodSelector: React.FC<PeriodSelectorProps> = ({
  selectedPeriod,
  onPeriodChange,
  availablePeriods,
}) => (
  <Segmented
    label="Period"
    options={PERIOD_OPTIONS.filter((o) => availablePeriods.includes(o.value))}
    value={selectedPeriod}
    onChange={onPeriodChange}
  />
);

// The segmented control fits on mobile, so one component serves every width
export const ResponsivePeriodSelector = PeriodSelector;
export const PeriodSelectorDropdown = PeriodSelector;
