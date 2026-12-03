import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', className, text }) => {
  const sizeClasses = {
    sm: 'h-4 w-4 border',
    md: 'h-6 w-6 border-2',
    lg: 'h-8 w-8 border-2',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div className={cn('animate-spin rounded-full border-muted border-t-foreground', sizeClasses[size])} />
      {text && <p className="text-[13px] text-muted-foreground">{text}</p>}
    </div>
  );
};

export const SkeletonCard: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('panel p-6', className)}>
    <div className="skeleton h-3 w-24" />
    <div className="skeleton mt-4 h-8 w-40" />
    <div className="skeleton mt-4 h-3 w-32" />
  </div>
);

export const SkeletonChart: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('panel flex flex-col p-6', className)}>
    <div className="skeleton h-4 w-32" />
    <div className="skeleton mt-2 h-3 w-48" />
    <div className="mt-6 flex-1 rounded-lg border border-border" style={{ minHeight: 200 }} />
  </div>
);
