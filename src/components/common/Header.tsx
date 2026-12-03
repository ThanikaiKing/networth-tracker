'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Overview' },
  { href: '/fire', label: 'FIRE' },
];

export const Header: React.FC = () => {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-8 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2 rounded-md text-foreground">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <rect width="20" height="20" rx="6" fill="#232325" />
            <path
              d="M4.5 13.5 L8 10 L10.5 12 L15.5 6.5"
              fill="none"
              stroke="#e9a23b"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[15px] font-medium">Networth Atlas</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-8 items-center rounded-lg px-3 text-[13px] transition-colors',
                  active
                    ? 'bg-muted text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
