// Shared Chart.js theme for the Night desk direction.
// One lead colour per chart (marigold), everything else in neutral steps.

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  Plugin,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export const C = {
  bg: '#141415',
  card: '#19191b',
  raised: '#1f1f21',
  text: '#ededed',
  secondary: '#a1a1a6',
  muted: '#85858b',
  grid: 'rgba(237, 237, 237, 0.06)',
  hairline: 'rgba(237, 237, 237, 0.12)',
  accent: '#e9a23b',
  accentFill: 'rgba(233, 162, 59, 0.14)',
  positive: '#4cc38a',
  negative: '#e5484d',
  // Neutral series steps, lightest first
  steps: ['#c9c9cd', '#8e8e94', '#5e5e64', '#45454a', '#36363a'],
} as const;

const readFontVar = (name: string, fallback: string): string => {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.body).getPropertyValue(name).trim();
  return value || fallback;
};

export const fonts = () => ({
  sans: readFontVar('--font-geist-sans', 'system-ui, sans-serif'),
  mono: readFontVar('--font-geist-mono', 'ui-monospace, monospace'),
});

let defaultsApplied = false;
export const applyChartDefaults = () => {
  if (defaultsApplied || typeof window === 'undefined') return;
  const f = fonts();
  ChartJS.defaults.font.family = f.mono;
  ChartJS.defaults.font.size = 11;
  ChartJS.defaults.color = C.muted;
  ChartJS.defaults.borderColor = C.grid;
  ChartJS.defaults.devicePixelRatio = 2;
  defaultsApplied = true;
};

/** Compact rupee figure for axes: ₹2.2Cr, ₹45L, ₹12K */
export const formatAxisINR = (value: string | number): string => {
  const num = typeof value === 'number' ? value : parseFloat(value);
  const abs = Math.abs(num);
  const sign = num < 0 ? '−' : '';
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(abs >= 1e8 ? 0 : 1)}Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(0)}L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(0)}K`;
  return `${sign}₹${abs.toFixed(0)}`;
};

export const tooltipStyle = () => {
  const f = fonts();
  return {
    backgroundColor: C.raised,
    borderColor: C.hairline,
    borderWidth: 1,
    titleColor: C.text,
    bodyColor: C.secondary,
    titleFont: { family: f.sans, size: 12, weight: 500 },
    bodyFont: { family: f.mono, size: 12 },
    footerFont: { family: f.mono, size: 11, weight: 400 },
    footerColor: C.muted,
    padding: 12,
    cornerRadius: 8,
    boxWidth: 8,
    boxHeight: 8,
    boxPadding: 4,
    usePointStyle: true,
  };
};

export const axisX = (extra: Record<string, unknown> = {}) => ({
  grid: { display: false },
  border: { color: C.hairline },
  ticks: { color: C.muted, maxRotation: 0, autoSkip: true, maxTicksLimit: 6, padding: 8 },
  ...extra,
});

export const axisY = (extra: Record<string, unknown> = {}) => ({
  grid: { color: C.grid, drawTicks: false },
  border: { display: false },
  ticks: { color: C.muted, padding: 12, maxTicksLimit: 5, callback: formatAxisINR },
  ...extra,
});

export const lineBase = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { intersect: false, mode: 'index' as const },
  animation: { duration: 400, easing: 'easeOutQuart' as const },
  elements: { point: { radius: 0, hoverRadius: 4, hitRadius: 8 } },
};

/** Vertical fill under the lead line: marigold fading to nothing (one hue, opacity only) */
export const accentFill = (context: { chart: ChartJS }) => {
  const { ctx, chartArea } = context.chart;
  if (!chartArea) return C.accentFill;
  const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  g.addColorStop(0, 'rgba(233, 162, 59, 0.18)');
  g.addColorStop(1, 'rgba(233, 162, 59, 0)');
  return g;
};

/**
 * Signature: the horizon tick.
 * A hairline at one moment on a timeline (today, the FIRE year, the horizon age)
 * with a small mono label, and a marigold ring where it meets the lead series.
 */
export const horizonTick = (opts: {
  at: number; // value on the x scale (index for category, timestamp for time)
  label: string;
  pointIndex?: number;
  datasetIndex?: number;
}): Plugin<'line'> => ({
  id: 'horizonTick',
  afterDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const xScale = scales.x;
    if (!chartArea || !xScale) return;
    const x = Math.round(xScale.getPixelForValue(opts.at)) + 0.5;
    if (x < chartArea.left - 1 || x > chartArea.right + 1) return;

    ctx.save();
    ctx.strokeStyle = 'rgba(237, 237, 237, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, chartArea.top + 16);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();

    ctx.font = `400 11px ${fonts().mono}`;
    ctx.fillStyle = C.secondary;
    ctx.textBaseline = 'top';
    const width = ctx.measureText(opts.label).width;
    const flip = x + 6 + width > chartArea.right;
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText(opts.label, flip ? x - 6 : x + 6, chartArea.top);

    if (opts.pointIndex !== undefined) {
      const meta = chart.getDatasetMeta(opts.datasetIndex ?? 0);
      const point = meta?.data?.[opts.pointIndex];
      if (point && !meta.hidden) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = C.accent;
        ctx.stroke();
      }
    }
    ctx.restore();
  },
});
