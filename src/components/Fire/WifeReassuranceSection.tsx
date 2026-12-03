// WifeReassuranceSection — the plan in plain words, for the household

'use client';

import React, { useState, useRef } from 'react';
import {
  ChevronDown,
  Coffee,
  Heart,
  Plane,
  ShieldCheck,
  ShoppingBag,
  Smile,
  Sprout,
  TrendingUp,
  Trees,
} from 'lucide-react';
import { FireCalculationResult, FireParameters } from '@/lib/fireTypes';
import { inr, inrShort } from '@/lib/format';
import { cn } from '@/lib/utils';

interface WifeReassuranceProps {
  parameters: FireParameters;
  calculation: FireCalculationResult;
}

const Pillar: React.FC<{ icon: React.ReactNode; title: string; note: string; children: React.ReactNode }> = ({
  icon,
  title,
  note,
  children,
}) => (
  <div className="bg-card p-6">
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      <div>
        <h4 className="font-medium text-foreground">{title}</h4>
        <p className="mt-1 text-[13px] text-muted-foreground">{note}</p>
        <p className="mt-3 leading-6 text-secondary-foreground">{children}</p>
      </div>
    </div>
  </div>
);

export const WifeReassuranceSection: React.FC<WifeReassuranceProps> = ({ parameters, calculation }) => {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const { currentPortfolio, monthlyExpense, yearlyExpense, expectedAnnualReturn, inflationRate } = parameters;
  const { postFireAnalytics } = calculation;

  const annualGrossReturn = Math.round(currentPortfolio * (expectedAnnualReturn / 100));
  const annualSurplus = Math.round(annualGrossReturn - yearlyExpense);
  const safeMonthlyAllowance = postFireAnalytics.guiltFreeMonthlyAllowance;

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      }
      return next;
    });
  };

  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <button
          onClick={handleToggle}
          aria-expanded={isOpen}
          className="btn btn-secondary h-12 gap-3 rounded-xl px-6 text-[15px]"
        >
          <Heart className="h-4 w-4 text-accent" strokeWidth={1.5} />
          {isOpen ? 'Close the reassurance' : 'Reassure my wife'}
          <span className="text-muted-foreground">Plain words, no jargon</span>
          <ChevronDown
            className={cn('h-4 w-4 text-muted-foreground transition-transform duration-200', isOpen && 'rotate-180')}
            strokeWidth={1.5}
          />
        </button>
        <p className="mt-3 text-[13px] text-muted-foreground">
          Side effects include relief, sudden vacation ideas and zero financial anxiety
        </p>
      </div>

      {isOpen && (
        <div ref={contentRef} className="panel rise-in mt-8 scroll-mt-20 p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-[13px] text-muted-foreground">For the two of us, in plain words</p>
            <h2 className="mt-2 text-[28px] font-medium leading-9 text-foreground">
              “Yes, honey. We are going to be totally fine.”
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-secondary-foreground">
              No spreadsheets and no finance formulas. Here is the simple truth about why our money will outlive us
              while paying for everything we need.
            </p>
          </div>

          {/* The mango tree */}
          <div className="inset mt-8 p-6">
            <div className="flex flex-col gap-6 md:flex-row">
              <Trees className="h-6 w-6 shrink-0 text-accent" strokeWidth={1.5} />
              <div>
                <p className="text-[13px] text-muted-foreground">The mango tree rule</p>
                <h3 className="mt-1 text-xl font-medium text-foreground">
                  We never cut the tree. We only eat the fruit that falls.
                </h3>
                <p className="mt-3 leading-6 text-secondary-foreground">
                  Think of our <span className="num text-foreground">{inr(currentPortfolio)}</span> as a big mango
                  tree. Every year it grows <span className="num text-foreground">{inr(annualGrossReturn)}</span>{' '}
                  worth of ripe mangoes. The whole household only eats{' '}
                  <span className="num text-foreground">{inr(yearlyExpense)}</span> of them, for every bill, the
                  groceries and Netflix.
                </p>
                <p className="hairline-t mt-4 flex gap-3 pt-4 leading-6 text-secondary-foreground">
                  <Sprout className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                  <span>
                    Even after we eat our fill, <span className="num text-accent">{inr(annualSurplus)}</span> of extra
                    mangoes fall back into the soil and grow new branches every year. The tree never shrinks.
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Four pillars */}
          <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-2">
            <Pillar
              icon={<Coffee strokeWidth={1.5} />}
              title="A paycheck on the 1st of every month"
              note="No boss, no meetings, no commute"
            >
              The portfolio safely pays out <span className="num text-foreground">{inr(safeMonthlyAllowance)}</span>{' '}
              every month. Our budget is only <span className="num text-foreground">{inr(monthlyExpense)}</span>, so
              there is a cushion of{' '}
              <span className="num text-foreground">{inr(safeMonthlyAllowance - monthlyExpense)}</span> a month for
              unplanned fun.
            </Pillar>
            <Pillar
              icon={<ShoppingBag strokeWidth={1.5} />}
              title="“Can I buy this?” Yes"
              note="Guilt-free spending is allowed"
            >
              No guilt about clothes, café dates or weekend trips. The plan does not depend on penny-pinching. A
              luxury holiday fits inside our yearly surplus of{' '}
              <span className="num text-foreground">{inrShort(annualSurplus)}</span> several times over, without
              touching the principal.
            </Pillar>
            <Pillar
              icon={<ShieldCheck strokeWidth={1.5} />}
              title="“What if the market crashes?”"
              note="Checked against 25% and 40% drops"
            >
              Even if the market falls 40% in a global crisis, what is left still pays for groceries, bills and
              insurance. We never have to sell at a loss or panic. Time and compounding do the heavy lifting.
            </Pillar>
            <Pillar icon={<Smile strokeWidth={1.5} />} title="The best part: husband 2.0" note="More energy, no Sunday evening blues">
              No more 9 PM corporate emails, no grumpy moods after late deadlines, no missed family dinners. You get a
              relaxed partner with time to make breakfast, take walks, travel together and stay healthy.
            </Pillar>
          </div>

          {/* Doubt busters */}
          <div className="mt-10">
            <h3 className="text-xl font-medium text-foreground">Quick answers to fair doubts</h3>
            <dl className="mt-4 flex flex-col">
              {[
                {
                  icon: <TrendingUp strokeWidth={1.5} />,
                  q: '“What about inflation? Won’t milk, vegetables and school fees cost double in 10 years?”',
                  a: (
                    <>
                      Yes, and it is already in the numbers. The model assumes{' '}
                      <span className="num text-foreground">{inflationRate.toFixed(1)}%</span> inflation every year,
                      forever. Everyday costs triple over time in this plan, and the investments still grow into many
                      crores.
                    </>
                  ),
                },
                {
                  icon: <Plane strokeWidth={1.5} />,
                  q: '“Can we still go to the Maldives or Japan?”',
                  a: 'Yes. We can even fly on a Tuesday afternoon, when flights are 40% cheaper and the villas are quiet, because nobody has to ask HR for five days of leave.',
                },
                {
                  icon: <Heart strokeWidth={1.5} />,
                  q: '“What if you get bored and drive me crazy around the house?”',
                  a: 'I will pick up hobbies, go to the gym, learn new skills, start passion projects and happily run the household errands, so you get more peace and quiet too.',
                },
              ].map((item) => (
                <div key={item.q} className="flex gap-3 border-t border-border py-4">
                  <span className="mt-0.5 text-muted-foreground [&_svg]:h-4 [&_svg]:w-4">{item.icon}</span>
                  <div>
                    <dt className="font-medium text-foreground">{item.q}</dt>
                    <dd className="mt-1 leading-6 text-secondary-foreground">{item.a}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* Certificate */}
          <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-dashed border-input p-8 text-center">
            <p className="text-[13px] text-muted-foreground">Household guarantee</p>
            <h4 className="mt-1 text-xl font-medium text-foreground">Certificate of financial freedom</h4>
            <p className="mt-3 text-[13px] leading-5 text-secondary-foreground">
              This certifies that our household finances are backed by plain compound interest, a yearly surplus of{' '}
              <span className="num text-foreground">+{inrShort(annualSurplus)}</span>, and a lifetime of love,
              laughter and zero corporate stress.
            </p>
            <div className="hairline-t mt-6 flex items-center justify-between pt-4 text-[13px]">
              <span className="text-muted-foreground">Certified not broke</span>
              <span className="text-foreground">Signed with love and maths</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
