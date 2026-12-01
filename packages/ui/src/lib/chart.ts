import { Directive } from '@angular/core';
import { Chart, ChartTooltipBodyDirective } from '@tanstack/angular-charts';
import type { ChartTheme, ChartTooltipInput, ChartTooltipOptions, ChartValue } from '@tanstack/charts';
import { tooltip } from '@tanstack/charts/tooltip';
import { cn } from './utils';

export const UI_CHART_THEME = {
  foreground: 'var(--foreground)',
  muted: 'var(--muted-foreground)',
  grid: 'var(--muted-foreground)',
  background: 'transparent',
  palette: ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'],
} as const satisfies ChartTheme;

export function uiChartTooltip<
  TDatum = unknown,
  TXValue extends ChartValue = ChartValue,
  TYValue extends ChartValue = ChartValue,
>(options: ChartTooltipOptions<TDatum, TXValue, TYValue> = {}): ChartTooltipInput<TDatum, TXValue, TYValue, 'dom'> {
  return {
    use: tooltip,
    ...options,
    className: cn('ui-chart-tooltip', options.className),
  };
}

@Directive({
  selector: 'tanstack-chart[uiChart]',
  host: {
    'data-slot': 'chart',
    class: 'text-foreground',
    style: `
      --ts-chart-1: var(--chart-1);
      --ts-chart-2: var(--chart-2);
      --ts-chart-3: var(--chart-3);
      --ts-chart-4: var(--chart-4);
      --ts-chart-5: var(--chart-5);
      --ts-chart-focus-fill: var(--background);
      --ts-chart-crosshair-label-halo: var(--background);
      --ts-chart-crosshair-marker-fill: var(--background);
      --ts-chart-tooltip-background: var(--popover);
      --ts-chart-tooltip-color: var(--popover-foreground);
      --ts-chart-tooltip-border: 1px solid var(--border);
    `,
  },
})
export class UiChart {}

export const UiChartImports = [Chart, ChartTooltipBodyDirective, UiChart] as const;
