// Error boundary component for handling React errors

'use client';

import React, { Component, ReactNode } from 'react';
import { AlertCircle, RotateCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
          <div className="panel w-full max-w-md p-8">
            <AlertCircle className="h-5 w-5 text-negative" strokeWidth={1.5} />
            <h3 className="mt-4 text-[15px] font-medium text-foreground">Something went wrong</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              The dashboard hit an unexpected error while loading.
            </p>
            <button onClick={() => window.location.reload()} className="btn btn-primary mt-6">
              <RotateCw className="h-4 w-4" strokeWidth={1.5} />
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onRetry, className = '' }) => (
  <div className={`panel p-6 ${className}`}>
    <div className="flex items-start gap-3">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-negative" strokeWidth={1.5} />
      <div className="flex-1">
        <h3 className="font-medium text-foreground">Could not load data</h3>
        <p className="mt-1 text-[13px] text-muted-foreground">{error}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn btn-secondary mt-4">
            <RotateCw className="h-4 w-4" strokeWidth={1.5} />
            Try again
          </button>
        )}
      </div>
    </div>
  </div>
);
