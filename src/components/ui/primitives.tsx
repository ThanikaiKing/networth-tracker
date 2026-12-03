'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { tone as toneOf } from '@/lib/format';

/* ─────────────────────────── Section header ─────────────────────────── */

export const SectionHeader: React.FC<{
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}> = ({ title, description, actions, className }) => (
  <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
    <div>
      <h2 className="text-xl font-medium leading-7 text-foreground">{title}</h2>
      {description && <p className="mt-1 text-secondary-foreground">{description}</p>}
    </div>
    {actions && <div className="shrink-0">{actions}</div>}
  </div>
);

/* ─────────────────────────────── Panel ──────────────────────────────── */

export const Panel: React.FC<{
  title?: React.ReactNode;
  description?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}> = ({ title, description, meta, children, className, bodyClassName }) => (
  <section className={cn('panel', className)}>
    {(title || meta) && (
      <header className="flex flex-col gap-3 px-6 pt-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {title && <h3 className="text-[15px] font-medium leading-5 text-foreground">{title}</h3>}
          {description && <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>}
        </div>
        {meta && <div className="shrink-0">{meta}</div>}
      </header>
    )}
    <div className={cn('p-6', Boolean(title || meta) && 'pt-5', bodyClassName)}>{children}</div>
  </section>
);

/* ──────────────────────────────── Stat ──────────────────────────────── */

export const Change: React.FC<{ value: string; raw: number; vs?: string; invert?: boolean }> = ({
  value,
  raw,
  vs,
  invert,
}) => {
  const t = toneOf(invert ? -raw : raw);
  return (
    <p className="mt-2 text-[13px] text-muted-foreground">
      <span
        className={cn(
          'num',
          t === 'positive' && 'text-positive',
          t === 'negative' && 'text-negative',
          t === 'neutral' && 'text-secondary-foreground'
        )}
      >
        {value}
      </span>
      {vs && <span> {vs}</span>}
    </p>
  );
};

export const Stat: React.FC<{
  label: React.ReactNode;
  value: React.ReactNode;
  children?: React.ReactNode;
  size?: 'lg' | 'md' | 'sm';
  valueClassName?: string;
  className?: string;
}> = ({ label, value, children, size = 'md', valueClassName, className }) => (
  <div className={cn('min-w-0', className)}>
    <p className="text-[13px] text-muted-foreground">{label}</p>
    <p
      className={cn(
        'num mt-2 truncate font-medium leading-none',
        valueClassName ?? 'text-foreground',
        size === 'lg' && 'text-[40px]',
        size === 'md' && 'text-[28px]',
        size === 'sm' && 'text-[20px]'
      )}
    >
      {value}
    </p>
    {children}
  </div>
);

/* ───────────────────────────── Segmented ────────────────────────────── */

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('seg', className)}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          data-active={o.value === value}
          onClick={() => onChange(o.value)}
          className="seg-item"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ──────────────────────────── Ranked bars ───────────────────────────── */

export const RankedBars: React.FC<{
  items: { name: string; value: string; percent: number; note?: string }[];
  className?: string;
}> = ({ items, className }) => {
  const max = Math.max(...items.map((i) => i.percent), 1);
  return (
    <ol className={cn('flex flex-col', className)}>
      {items.map((item, i) => (
        <li key={item.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-2">
          <div className="min-w-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className="truncate text-foreground">
                {item.name}
                {item.note && <span className="ml-2 text-[13px] text-muted-foreground">{item.note}</span>}
              </span>
              <span className="num text-[13px] text-secondary-foreground">{item.value}</span>
            </div>
            <div className="mt-2 h-1 rounded-sm bg-muted">
              <div
                className="h-1 rounded-sm"
                style={{
                  width: `${(item.percent / max) * 100}%`,
                  background: i === 0 ? 'var(--accent)' : '#6e6e74',
                }}
              />
            </div>
          </div>
          <span className="num w-14 text-right text-foreground">{item.percent.toFixed(1)}%</span>
        </li>
      ))}
    </ol>
  );
};

/* ─────────────────────────── Legend item ────────────────────────────── */

export const LegendItem: React.FC<{ color: string; label: string; dashed?: boolean }> = ({
  color,
  label,
  dashed,
}) => (
  <span className="inline-flex items-center gap-2 text-[13px] text-secondary-foreground">
    <span
      className="inline-block h-0 w-4"
      style={{ borderTop: `2px ${dashed ? 'dashed' : 'solid'} ${color}` }}
    />
    {label}
  </span>
);

/* ──────────────────────────── Empty state ───────────────────────────── */

export const EmptyState: React.FC<{
  title: string;
  body?: string;
  icon?: React.ReactNode;
  className?: string;
}> = ({ title, body, icon, className }) => (
  <div className={cn('panel flex min-h-64 flex-col items-center justify-center p-8 text-center', className)}>
    {icon && <div className="mb-4 text-muted-foreground [&_svg]:h-5 [&_svg]:w-5">{icon}</div>}
    <p className="font-medium text-foreground">{title}</p>
    {body && <p className="mt-1 max-w-sm text-[13px] text-muted-foreground">{body}</p>}
  </div>
);

/* ─────────────────────────── Key/value row ──────────────────────────── */

export const Fact: React.FC<{ k: React.ReactNode; v: React.ReactNode; className?: string }> = ({
  k,
  v,
  className,
}) => (
  <div className={cn('min-w-0', className)}>
    <p className="text-[13px] text-muted-foreground">{k}</p>
    <p className="num mt-1 truncate text-foreground">{v}</p>
  </div>
);

export const KV: React.FC<{ k: React.ReactNode; v: React.ReactNode; className?: string }> = ({
  k,
  v,
  className,
}) => (
  <div className={cn('flex items-baseline justify-between gap-4 text-[13px]', className)}>
    <span className="text-muted-foreground">{k}</span>
    <span className="num text-foreground">{v}</span>
  </div>
);

/** Inline style for range inputs so the filled part tracks the value */
export const rangeFill = (value: number, min: number, max: number): React.CSSProperties =>
  ({ '--fill': `${((value - min) / (max - min)) * 100}%` }) as React.CSSProperties;
