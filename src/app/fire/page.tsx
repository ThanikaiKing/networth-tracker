import { Metadata } from 'next';
import { Header } from '@/components/common/Header';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { FireDashboard } from '@/components/Fire/FireDashboard';

export const metadata: Metadata = {
  title: 'FIRE · Networth Atlas',
  description: 'When the portfolio covers the household, and what it can safely pay each month.',
};

export default function FirePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-8 sm:px-8">
        <ErrorBoundary>
          <FireDashboard />
        </ErrorBoundary>
      </main>
    </div>
  );
}
