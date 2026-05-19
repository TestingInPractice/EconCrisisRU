import * as echarts from 'echarts';

const categoryColors: Record<string, string> = {
  inflation: '#e74c3c',
  gdp: '#2ecc71',
  employment: '#f39c12',
  exchange_rate: '#3498db',
  debt: '#9b59b6',
  budget: '#e67e22',
  monetary: '#1abc9c',
  external: '#34495e',
  commodity: '#e91e63',
  production: '#00bcd4',
};

export function initChart(container: HTMLElement, options: echarts.EChartsOption): echarts.ECharts {
  const existing = echarts.getInstanceByDom(container);
  if (existing) existing.dispose();
  const chart = echarts.init(container, {
    backgroundColor: 'transparent',
    textStyle: { color: '#a0a0b0' },
  });
  chart.setOption(options);
  return chart;
}

export function indicatorColor(category: string): string {
  return categoryColors[category] || '#3498db';
}

export function timeSeriesOption(
  data: Array<{ date: string; value: number }>,
  unit: string,
  color: string = '#3498db'
): echarts.EChartsOption {
  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const p = Array.isArray(params) ? params[0] : params as { value: [string, number] };
        if (!p || typeof p !== 'object') return '';
        const val = 'value' in p ? (p as { value: [string, number] }).value : null;
        if (!val || !Array.isArray(val)) return '';
        return `${val[0]}: <strong>${val[1].toFixed(1)} ${unit}</strong>`;
      },
    },
    grid: { left: 50, right: 16, top: 16, bottom: 30 },
    xAxis: {
      type: 'time',
      axisLine: { lineStyle: { color: '#2a2a3e' } },
      axisLabel: { color: '#6a6a7a', fontSize: 11 },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: '#6a6a7a', fontSize: 11 },
      splitLine: { lineStyle: { color: '#1a1a2e', type: 'dashed' } },
    },
    series: [{
      type: 'line',
      data: data.map(d => [d.date, d.value]),
      smooth: true,
      symbol: 'none',
      lineStyle: { color, width: 2 },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: color + '40' },
          { offset: 1, color: color + '05' },
        ]),
      },
    }],
  };
}
