// FireControls — the assumptions behind every figure on the FIRE page

'use client';

import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FireParameters } from '@/lib/fireTypes';
import { SectionHeader, Segmented, rangeFill } from '@/components/ui/primitives';
import { inr, inrShort } from '@/lib/format';
import { cn } from '@/lib/utils';

interface FireControlsProps {
  parameters: FireParameters;
  onParametersChange: (newParams: FireParameters) => void;
  liveTotalInvestmentValue: number;
}

const Field: React.FC<{
  label: string;
  htmlFor?: string;
  aside?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ label, htmlFor, aside, footer, children }) => (
  <div className="flex flex-col bg-card p-6">
    <div className="flex min-h-7 items-center justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[13px] text-muted-foreground">
        {label}
      </label>
      {aside}
    </div>
    <div className="mt-3">{children}</div>
    {footer && <div className="mt-auto pt-3 text-[13px] text-muted-foreground">{footer}</div>}
  </div>
);

const MoneyInput: React.FC<{ id: string; value: number; onChange: (v: number) => void }> = ({
  id,
  value,
  onChange,
}) => (
  <div className="relative">
    <span className="num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
    <input
      id={id}
      type="number"
      inputMode="numeric"
      value={value || ''}
      placeholder="0"
      onChange={(e) => onChange(Number(e.target.value))}
      className="field pl-8"
    />
  </div>
);

export const FireControls: React.FC<FireControlsProps> = ({
  parameters,
  onParametersChange,
  liveTotalInvestmentValue,
}) => {
  const [expenseMode, setExpenseMode] = useState<'monthly' | 'yearly'>('monthly');
  const isCustomPortfolio = parameters.currentPortfolio !== liveTotalInvestmentValue;
  const set = (patch: Partial<FireParameters>) => onParametersChange({ ...parameters, ...patch });

  const realReturn =
    ((1 + parameters.expectedAnnualReturn / 100) / (1 + parameters.inflationRate / 100) - 1) * 100;

  const swrPresets = [
    { value: 2.5, label: '40×' },
    { value: 3.33, label: '30×' },
    { value: 4.0, label: '25×' },
  ];
  const swrPreset = swrPresets.find((p) => Math.abs(parameters.safeWithdrawalRate - p.value) < 0.05)?.value ?? -1;

  const returnPresets = [
    { value: 10, label: 'Conservative 10%' },
    { value: 13, label: 'Standard 13%' },
    { value: 15, label: 'Aggressive 15%' },
  ];

  return (
    <div>
      <SectionHeader
        title="Assumptions"
        description="Change any input and every figure on this page follows"
        actions={
          isCustomPortfolio && (
            <button onClick={() => set({ currentPortfolio: liveTotalInvestmentValue })} className="btn btn-secondary">
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              Use sheet value, {inrShort(liveTotalInvestmentValue)}
            </button>
          )
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
        <Field
          label="Starting portfolio"
          htmlFor="fire-portfolio"
          aside={
            <span className="inline-flex items-center gap-2 text-[13px] text-secondary-foreground">
              <span className={cn('dot', isCustomPortfolio ? 'bg-accent' : 'bg-positive')} />
              {isCustomPortfolio ? 'Custom' : 'From sheet'}
            </span>
          }
          footer={
            <span className="flex justify-between">
              <span>Invested per sheet</span>
              <span className="num text-secondary-foreground">{inr(liveTotalInvestmentValue)}</span>
            </span>
          }
        >
          <MoneyInput
            id="fire-portfolio"
            value={parameters.currentPortfolio}
            onChange={(v) => set({ currentPortfolio: Math.max(0, v) })}
          />
        </Field>

        <Field
          label="Living expenses"
          htmlFor="fire-expenses"
          aside={
            <Segmented
              label="Expense period"
              className="-my-1"
              options={[
                { value: 'monthly', label: 'Monthly' },
                { value: 'yearly', label: 'Yearly' },
              ]}
              value={expenseMode}
              onChange={setExpenseMode}
            />
          }
          footer={
            <span className="flex justify-between">
              <span>{expenseMode === 'monthly' ? 'Per year' : 'Per month'}</span>
              <span className="num text-secondary-foreground">
                {expenseMode === 'monthly' ? inr(parameters.yearlyExpense) : inr(parameters.monthlyExpense)}
              </span>
            </span>
          }
        >
          {expenseMode === 'monthly' ? (
            <MoneyInput
              id="fire-expenses"
              value={parameters.monthlyExpense}
              onChange={(v) => {
                const m = Math.max(0, v);
                set({ monthlyExpense: m, yearlyExpense: m * 12 });
              }}
            />
          ) : (
            <MoneyInput
              id="fire-expenses"
              value={parameters.yearlyExpense}
              onChange={(v) => {
                const y = Math.max(0, v);
                set({ yearlyExpense: y, monthlyExpense: Math.round(y / 12) });
              }}
            />
          )}
        </Field>

        <Field
          label="Safe withdrawal rate"
          htmlFor="fire-swr"
          aside={
            <span className="num text-foreground">
              {parameters.safeWithdrawalRate.toFixed(2)}%
              <span className="ml-2 text-muted-foreground">{Math.round(100 / parameters.safeWithdrawalRate)}×</span>
            </span>
          }
          footer={
            <Segmented
              label="Withdrawal presets"
              options={swrPresets}
              value={swrPreset}
              onChange={(v) => set({ safeWithdrawalRate: v })}
            />
          }
        >
          <input
            id="fire-swr"
            type="range"
            min={2.5}
            max={5.0}
            step={0.1}
            value={parameters.safeWithdrawalRate}
            onChange={(e) => set({ safeWithdrawalRate: parseFloat(e.target.value) })}
            className="range"
            style={rangeFill(parameters.safeWithdrawalRate, 2.5, 5)}
          />
        </Field>

        <Field
          label="Expected return a year"
          htmlFor="fire-return"
          aside={<span className="num text-foreground">{parameters.expectedAnnualReturn.toFixed(1)}%</span>}
          footer={
            <Segmented
              label="Return presets"
              options={returnPresets}
              value={returnPresets.some((p) => p.value === parameters.expectedAnnualReturn) ? parameters.expectedAnnualReturn : -1}
              onChange={(v) => set({ expectedAnnualReturn: v })}
            />
          }
        >
          <input
            id="fire-return"
            type="range"
            min={6.0}
            max={18.0}
            step={0.5}
            value={parameters.expectedAnnualReturn}
            onChange={(e) => set({ expectedAnnualReturn: parseFloat(e.target.value) })}
            className="range"
            style={rangeFill(parameters.expectedAnnualReturn, 6, 18)}
          />
        </Field>

        <Field
          label="Inflation a year"
          htmlFor="fire-inflation"
          aside={<span className="num text-foreground">{parameters.inflationRate.toFixed(1)}%</span>}
          footer={
            <span className="flex justify-between">
              <span>Real return after inflation</span>
              <span className="num text-secondary-foreground">{realReturn.toFixed(2)}%</span>
            </span>
          }
        >
          <input
            id="fire-inflation"
            type="range"
            min={3.0}
            max={10.0}
            step={0.5}
            value={parameters.inflationRate}
            onChange={(e) => set({ inflationRate: parseFloat(e.target.value) })}
            className="range"
            style={rangeFill(parameters.inflationRate, 3, 10)}
          />
        </Field>

        <Field
          label="Current age"
          htmlFor="fire-age"
          aside={<span className="num text-foreground">{parameters.currentAge}</span>}
          footer={
            <span className="flex justify-between">
              <span>Target retirement age</span>
              <span className="num text-secondary-foreground">{parameters.targetRetirementAge}</span>
            </span>
          }
        >
          <input
            id="fire-age"
            type="range"
            min={20}
            max={70}
            value={parameters.currentAge}
            onChange={(e) => set({ currentAge: parseInt(e.target.value) })}
            className="range"
            style={rangeFill(parameters.currentAge, 20, 70)}
          />
        </Field>
      </div>
    </div>
  );
};
