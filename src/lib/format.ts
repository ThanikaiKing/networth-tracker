// One number format across the app.
// Headline totals: full Indian grouping (₹2,20,46,156).
// Everything secondary: compact lakh / crore (₹86.9L, ₹1.17Cr).

const fullFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const MINUS = '−';

export const inr = (amount: number): string => {
  const formatted = fullFormatter.format(Math.abs(amount));
  return amount < 0 ? `${MINUS}${formatted}` : formatted;
};

export const inrShort = (amount: number): string => {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? MINUS : '';
  let body: string;
  if (abs >= 1e7) {
    body = `${trim((abs / 1e7).toFixed(2))}Cr`;
  } else if (abs >= 1e5) {
    body = `${trim((abs / 1e5).toFixed(1))}L`;
  } else if (abs >= 1e3) {
    body = `${trim((abs / 1e3).toFixed(1))}K`;
  } else {
    body = abs.toFixed(0);
  }
  return `${sign}₹${body}`;
};

const trim = (s: string) => s.replace(/\.?0+$/, '');

/** +₹86.9L, −₹1.2L, ₹0 */
export const signedShort = (amount: number): string => {
  if (Math.round(amount) === 0) return '₹0';
  return amount > 0 ? `+${inrShort(amount)}` : inrShort(amount);
};

/** +65.0%, −2.4%, 0.0% */
export const signedPct = (value: number, digits = 1): string => {
  const fixed = Math.abs(value).toFixed(digits);
  if (Number(fixed) === 0) return `${fixed}%`;
  return value > 0 ? `+${fixed}%` : `${MINUS}${fixed}%`;
};

export const pct = (value: number, digits = 1): string => `${value.toFixed(digits)}%`;

export const tone = (value: number): 'positive' | 'negative' | 'neutral' =>
  value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral';

/** "Apr, 2025" → "Apr 2025" */
export const monthLabel = (date: string | undefined): string => (date ?? '').replace(',', '');

export const periodLabel = (period: string): string =>
  ({ all: 'All time', '6months': 'Last 6 months', '3months': 'Last 3 months', '1month': 'Last month' }[
    period
  ] ?? period);
