// Projection section: assumptions, chart with scenarios, method notes

'use client';

import React, { useState } from 'react';
import { ProjectionSectionProps, ProjectionParameters } from '@/lib/types';
import { useProjectionData } from '@/hooks/useProjectionData';
import { ProjectionControls } from './ProjectionControls';
import { ProjectionChart } from './ProjectionChart';
import { EmptyState, SectionHeader } from '@/components/ui/primitives';

export const ProjectionSection: React.FC<ProjectionSectionProps> = ({ data, isLoading }) => {
  const [projectionYears, setProjectionYears] = useState(10);
  const [parameters, setParameters] = useState<ProjectionParameters>({
    annualInflationRate: 6.0, // Default inflation rate for India
  });

  const { projectionResult, validationError } = useProjectionData(data, projectionYears, parameters);

  const header = (
    <SectionHeader
      title="Projection"
      description="Where net worth heads from here, based on past growth and planned savings"
    />
  );

  if (!isLoading && validationError) {
    return (
      <div>
        {header}
        <EmptyState
          className="mt-6"
          title="Projection unavailable"
          body={`${validationError} Add more months of history to enable projections.`}
        />
      </div>
    );
  }

  return (
    <div>
      {header}

      <div className="mt-6 flex flex-col gap-4">
        <ProjectionControls
          projectionYears={projectionYears}
          onProjectionChange={setProjectionYears}
          parameters={parameters}
          onParametersChange={setParameters}
          minYears={1}
          maxYears={50}
        />

        <ProjectionChart data={data} projectionResult={projectionResult} isLoading={isLoading} />

        <div className="panel p-6">
          <h3 className="font-medium text-foreground">How the projection works</h3>
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 text-[13px] md:grid-cols-2">
            <div>
              <dt className="text-foreground">Past growth</dt>
              <dd className="mt-1 text-muted-foreground">
                Based on <span className="num">{data.length}</span> months of net worth history
              </dd>
            </div>
            <div>
              <dt className="text-foreground">Inflation</dt>
              <dd className="mt-1 text-muted-foreground">
                Adjusted for <span className="num">{parameters.annualInflationRate}%</span> inflation a year
              </dd>
            </div>
            <div>
              <dt className="text-foreground">Savings</dt>
              <dd className="mt-1 text-muted-foreground">
                Monthly contributions included, stepping up 10% a year
              </dd>
            </div>
            <div>
              <dt className="text-foreground">Scenarios</dt>
              <dd className="mt-1 text-muted-foreground">
                Conservative, moderate and aggressive assume 70%, 100% and 130% of past growth
              </dd>
            </div>
          </dl>
          <p className="hairline-t mt-6 pt-4 text-[13px] text-muted-foreground">
            These are estimates from past patterns. Markets and life events will move the real numbers.
          </p>
        </div>
      </div>
    </div>
  );
};
