// PostFireHero — life after FIRE, with the monthly allowance reveal as the moment

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Eye, EyeOff, RotateCw } from 'lucide-react';
import { FireCalculationResult } from '@/lib/fireTypes';
import { Stat } from '@/components/ui/primitives';
import { inr, inrShort } from '@/lib/format';
import { cn } from '@/lib/utils';
import { FireModeToggle } from './FireHero';

interface PostFireHeroProps {
  calculation: FireCalculationResult;
  onSwitchMode?: () => void;
  isAccumulationMode: boolean;
}

type Phase = 'idle' | 'speeding' | 'decelerating' | 'landing';

// 3-phase countdown curve:
// 1. Rapid rush (0 → 86%)
// 2. Braking (86% → 97.5%)
// 3. Slow landing into the final figure (97.5% → 100%)
const getDramaticSpeedProgress = (p: number): number => {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  if (p < 0.38) {
    const sub = p / 0.38;
    return 0.86 * Math.sin((sub * Math.PI) / 2);
  }
  if (p < 0.65) {
    const sub = (p - 0.38) / 0.27;
    return 0.86 + (0.975 - 0.86) * Math.sin((sub * Math.PI) / 2);
  }
  const sub = (p - 0.65) / 0.35;
  return 0.975 + (1 - 0.975) * (1 - Math.pow(1 - sub, 3.8));
};

const REVEAL_DURATION = 8400;

export const PostFireHero: React.FC<PostFireHeroProps> = ({ calculation, onSwitchMode, isAccumulationMode }) => {
  const { postFireAnalytics, parameters } = calculation;
  const {
    freedomRatio,
    guiltFreeMonthlyAllowance,
    netAnnualGrowthAmount,
    generationalWealth30y,
    generationalWealthReal30y,
    perpetualRunway,
  } = postFireAnalytics;

  const fundingPercent = Math.round(freedomRatio * 100);

  const [isRevealed, setIsRevealed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animPhase, setAnimPhase] = useState<Phase>('idle');
  const [justLanded, setJustLanded] = useState(false);
  const [displayAllowance, setDisplayAllowance] = useState(0);
  const animRef = useRef<number | null>(null);
  const landedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startRevealAnimation = () => {
    setIsRevealed(true);
    setIsAnimating(true);
    setJustLanded(false);
    setAnimPhase('speeding');
    setDisplayAllowance(0);

    const target = guiltFreeMonthlyAllowance;
    const startTime = performance.now();
    if (animRef.current) cancelAnimationFrame(animRef.current);

    const animate = (now: number) => {
      const progress = Math.min(1, (now - startTime) / REVEAL_DURATION);
      setAnimPhase(progress < 0.38 ? 'speeding' : progress < 0.65 ? 'decelerating' : 'landing');
      setDisplayAllowance(Math.round(target * getDramaticSpeedProgress(progress)));

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayAllowance(target);
        setIsAnimating(false);
        setAnimPhase('idle');
        setJustLanded(true);
        animRef.current = null;
        if (landedTimer.current) clearTimeout(landedTimer.current);
        landedTimer.current = setTimeout(() => setJustLanded(false), 2500);
      }
    };

    animRef.current = requestAnimationFrame(animate);
  };

  useEffect(
    () => () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      if (landedTimer.current) clearTimeout(landedTimer.current);
    },
    []
  );

  // Follow parameter changes once revealed
  useEffect(() => {
    if (isRevealed && !isAnimating) setDisplayAllowance(guiltFreeMonthlyAllowance);
  }, [guiltFreeMonthlyAllowance, isRevealed, isAnimating]);

  const caption =
    animPhase === 'speeding'
      ? 'Adding up a year of returns'
      : animPhase === 'decelerating'
        ? 'Slowing down'
        : animPhase === 'landing'
          ? 'Settling on the exact figure'
          : justLanded
            ? 'Monthly allowance locked in'
            : isRevealed
              ? `Safe to spend at ${parameters.safeWithdrawalRate}% SWR`
              : 'Hidden until you reveal it';

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-[13px] text-secondary-foreground">
            <span className="dot bg-positive" />
            Financially independent
            <span className="text-muted-foreground">·</span>
            <span className="num">{fundingPercent}%</span> of lifestyle funded
          </p>
          <h1 className="mt-2 text-[28px] font-medium leading-9 text-foreground">Living off the portfolio</h1>
          <p className="mt-2 text-[15px] leading-6 text-secondary-foreground">
            The portfolio of <span className="num text-foreground">{inr(parameters.currentPortfolio)}</span>{' '}
            covers the household’s spending with{' '}
            {fundingPercent >= 100 ? (
              <>
                a <span className="num text-foreground">{fundingPercent}%</span> buffer
              </>
            ) : (
              'nearly a full buffer'
            )}
            . Each year it earns more than the household spends.
          </p>
        </div>
        <FireModeToggle isAccumulationMode={isAccumulationMode} onSwitchMode={onSwitchMode} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* The moment: safe monthly allowance */}
        <div className="panel flex flex-col justify-between p-6 sm:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] text-muted-foreground">Safe to spend each month</p>
            {isRevealed && !isAnimating && (
              <div className="-my-1 flex items-center gap-1">
                <button
                  onClick={() => {
                    setIsRevealed(false);
                    setDisplayAllowance(0);
                  }}
                  aria-label="Hide allowance"
                  title="Hide"
                  className="btn btn-ghost h-7 w-7 px-0"
                >
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} />
                </button>
                <button
                  onClick={startRevealAnimation}
                  aria-label="Replay reveal"
                  title="Replay"
                  className="btn btn-ghost h-7 w-7 px-0"
                >
                  <RotateCw className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </div>

          {!isRevealed ? (
            <div className="mt-2 flex items-center justify-between gap-4">
              <span className="num select-none text-[40px] font-medium leading-none text-chart-4" aria-hidden="true">
                ₹••,•••
              </span>
              <button onClick={startRevealAnimation} className="btn btn-primary h-9 px-4">
                <Eye className="h-4 w-4" strokeWidth={1.5} />
                Reveal
              </button>
            </div>
          ) : (
            <p
              className={cn(
                'num mt-2 select-none text-[40px] font-medium leading-none transition-colors duration-500',
                animPhase === 'speeding' || animPhase === 'decelerating' ? 'text-secondary-foreground' : 'text-accent'
              )}
              aria-live="polite"
            >
              {inr(displayAllowance)}
            </p>
          )}

          <p className="mt-4 text-[13px] text-muted-foreground">{caption}</p>
        </div>

        <div className="panel p-6">
          <Stat label="Grows each year by" value={`+${inrShort(netAnnualGrowthAmount)}`}>
            <p className="mt-3 text-[13px] text-muted-foreground">Surplus after all spending</p>
          </Stat>
        </div>

        <div className="panel p-6">
          <Stat label="Runway" value={perpetualRunway ? 'Perpetual' : '30+ years'}>
            <p className="mt-3 text-[13px] text-muted-foreground">
              {perpetualRunway ? 'Capital is never drawn down' : 'Lasts beyond 30 years'}
            </p>
          </Stat>
        </div>

        <div className="panel p-6">
          <Stat label="Legacy in 30 years" value={inrShort(generationalWealth30y)}>
            <p className="mt-3 text-[13px] text-muted-foreground">
              <span className="num">{inrShort(generationalWealthReal30y)}</span> in today’s money
            </p>
          </Stat>
        </div>
      </div>
    </div>
  );
};
