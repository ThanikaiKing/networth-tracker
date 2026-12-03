// Projection assumptions: horizon and inflation

'use client';

import React from 'react';
import { ProjectionControlsProps } from '@/lib/types';
import { Segmented, rangeFill } from '@/components/ui/primitives';

const QUICK_YEARS = [5, 10, 20, 30];

export const ProjectionControls: React.FC<ProjectionControlsProps> = ({
  projectionYears,
  onProjectionChange,
  parameters,
  onParametersChange,
  minYears = 1,
  maxYears = 50,
}) => {
  const handleYearsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value >= minYears && value <= maxYears) onProjectionChange(value);
  };

  const handleInflationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value >= 0 && value <= 20) {
      onParametersChange({ ...parameters, annualInflationRate: value });
    }
  };

  const isQuick = QUICK_YEARS.includes(projectionYears);

  return (
    <div className="panel flex flex-col gap-6 p-6 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="text-[13px] text-muted-foreground">Horizon</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Segmented
            label="Projection years"
            options={QUICK_YEARS.map((y) => ({ value: y, label: `${y} yrs` }))}
            value={isQuick ? projectionYears : -1}
            onChange={onProjectionChange}
          />
          <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
            or
            <input
              type="number"
              value={projectionYears}
              onChange={handleYearsChange}
              min={minYears}
              max={maxYears}
              aria-label={`Projection years, ${minYears} to ${maxYears}`}
              className="field h-8 w-16 text-center text-[13px]"
            />
            years
          </label>
        </div>
      </div>

      <div className="w-full lg:w-80">
        <div className="flex items-baseline justify-between">
          <label htmlFor="inflation" className="text-[13px] text-muted-foreground">
            Inflation per year
          </label>
          <span className="num text-foreground">{parameters.annualInflationRate.toFixed(1)}%</span>
        </div>
        <input
          id="inflation"
          type="range"
          value={parameters.annualInflationRate}
          onChange={handleInflationChange}
          min={0}
          max={15}
          step={0.5}
          className="range mt-2"
          style={rangeFill(parameters.annualInflationRate, 0, 15)}
        />
      </div>
    </div>
  );
};
