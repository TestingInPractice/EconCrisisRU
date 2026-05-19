import * as echarts from 'echarts';
import { dataService } from '../services/data-service';
import { dataRefreshService } from '../services/data-refresh-service';
import { forecastService } from '../services/forecast-service';
import { initChart, timeSeriesOption } from '../components/chart';
import { SEED_INDICATORS } from '../data/seed/indicators';
import { SEED_CRISES } from '../data/seed/crises';

const CURRENT_YEAR = 2026;

function filterRecords(records: Array<{ date: string; value: number }>, from: number, to: number) {
  return records.filter(r => {
    const y = parseInt(r.date, 10);
    return y >= from && y <= to;
  });
}

function probColor(p: number): string {
  if (p >= 60) return 'var(--accent)';
  if (p >= 30) return 'var(--accent-yellow)';
  return 'var(--accent-green)';
}

function probLabel(p: number): string {
  if (p >= 70) return 'Критический';
  if (p >= 50) return 'Высокий';
  if (p >= 30) return 'Повышенный';
  if (p >= 15) return 'Умеренный';
  return 'Низкий';
}

export async function renderDashboard(container: HTMLElement): Promise<void> {
  const metaList = await dataService.getAllIndicators();
  const indicators = metaList.length > 0 ? metaList : SEED_INDICATORS;
  const crisisCount = SEED_CRISES.length;
  const criticalCount = SEED_CRISES.filter(c => c.severity === 'critical').length;

  if (await dataRefreshService.shouldRefresh()) {
    await dataRefreshService.refresh();
  }
  const forecast = await forecastService.computeForecast();

  const allCpi = await dataService.getIndicator('CPI');
  const allCpiAlt = await dataService.getIndicator('CPI_ALT');
  const allOil = await dataService.getIndicator('OIL_PRICE');
  const allGdp = await dataService.getIndicator('GDP_R');
  const allOfz = await dataService.getIndicator('OFZ_YIELD');

  function getRange(): [number, number] {
    const mode = document.querySelector('input[name="period"]:checked') as HTMLInputElement;
    if (!mode) return [1900, CURRENT_YEAR];
    const val = mode.value;
    if (val === 'all') return [1900, CURRENT_YEAR];
    if (val === 'year') return [CURRENT_YEAR, CURRENT_YEAR];
    const from = parseInt((document.getElementById('period-from') as HTMLInputElement)?.value || '1900', 10);
    const to = parseInt((document.getElementById('period-to') as HTMLInputElement)?.value || String(CURRENT_YEAR), 10);
    return [Math.min(from, to), Math.min(Math.max(from, to), CURRENT_YEAR)];
  }

  function renderCharts(): void {
    const [from, to] = getRange();

    const cpiData = filterRecords(allCpi, from, to);
    const cpiAltData = filterRecords(allCpiAlt, from, to);
    if (cpiData.length > 0 || cpiAltData.length > 0) {
      initChart(document.getElementById('chart-cpi')!, {
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const p = Array.isArray(params) ? params : [params];
            return p.filter((item: unknown) => {
              const d = item as { value?: [string, number] };
              return d?.value;
            }).map((item: unknown) => {
              const d = item as { seriesName?: string; value: [string, number] };
              return `${d.seriesName}: <strong>${Number(d.value[1]).toFixed(1)}%</strong>`;
            }).join('<br/>');
          },
        },
        legend: { data: ['ИПЦ (офиц.)', 'Реальная инфляция'], textStyle: { color: '#a0a0b0' } },
        grid: { left: 50, right: 16, top: 40, bottom: 30 },
        xAxis: { type: 'time', axisLine: { lineStyle: { color: '#2a2a3e' } }, axisLabel: { color: '#6a6a7a', fontSize: 11 }, splitLine: { show: false } },
        yAxis: { type: 'value', name: '% г/г', nameTextStyle: { color: '#6a6a7a', fontSize: 11 }, axisLabel: { color: '#6a6a7a', fontSize: 11 }, splitLine: { lineStyle: { color: '#1a1a2e', type: 'dashed' } } },
        series: [
          { name: 'ИПЦ (офиц.)', type: 'line', data: cpiData.map(r => [r.date, r.value]), smooth: true, symbol: 'none', lineStyle: { color: '#e74c3c', width: 2 }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#e74c3c30' }, { offset: 1, color: '#e74c3c05' }]) } },
          { name: 'Реальная инфляция', type: 'line', data: cpiAltData.map(r => [r.date, r.value]), smooth: true, symbol: 'none', lineStyle: { color: '#f39c12', width: 2, type: 'dashed' }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#f39c1230' }, { offset: 1, color: '#f39c1205' }]) } },
        ],
      });
    }

    const oilData = filterRecords(allOil, from, to);
    const gdpData = filterRecords(allGdp, from, to);
    if (oilData.length > 0 && gdpData.length > 0) {
      initChart(document.getElementById('chart-oil-gdp')!, {
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const p = Array.isArray(params) ? params : [params];
            return p.map((item: unknown) => {
              const d = item as { seriesName?: string; value?: [string, number] };
              return d.value ? `${d.seriesName}: ${Number(d.value[1]).toFixed(1)}` : '';
            }).join('<br/>');
          },
        },
        legend: { data: ['Нефть Urals (USD/барр.)', 'ВВП реальный (млрд руб.)'], textStyle: { color: '#a0a0b0' } },
        grid: { left: 60, right: 20, top: 40, bottom: 30 },
        xAxis: { type: 'time', axisLine: { lineStyle: { color: '#2a2a3e' } }, axisLabel: { color: '#6a6a7a', fontSize: 11 } },
        yAxis: [
          { type: 'value', name: 'USD/барр.', nameTextStyle: { color: '#6a6a7a' }, axisLabel: { color: '#6a6a7a' }, splitLine: { lineStyle: { color: '#1a1a2e' } } },
          { type: 'value', name: 'млрд руб.', nameTextStyle: { color: '#6a6a7a' }, axisLabel: { color: '#6a6a7a' }, splitLine: { show: false } },
        ],
        series: [
          { name: 'Нефть Urals (USD/барр.)', type: 'line', data: oilData.map(r => [r.date, r.value]), smooth: true, symbol: 'none', lineStyle: { color: '#f39c12', width: 2 } },
          { name: 'ВВП реальный (млрд руб.)', type: 'line', yAxisIndex: 1, data: gdpData.map(r => [r.date, r.value]), smooth: true, symbol: 'none', lineStyle: { color: '#2ecc71', width: 2 } },
        ],
      });
    }

    const ofzData = filterRecords(allOfz, from, to);
    if (ofzData.length > 0) {
      initChart(document.getElementById('chart-ofz')!, timeSeriesOption(ofzData, '% годовых', '#9b59b6'));
    }
  }

  function renderControls(): string {
    return `
      <div class="panel" style="margin-bottom:24px">
        <div class="panel-body" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px">
          <span style="color:var(--text-secondary);font-size:0.9rem">Период:</span>
          <label style="cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="radio" name="period" value="all" checked />
            <span style="font-size:0.9rem">Весь период</span>
          </label>
          <label style="cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="radio" name="period" value="range" />
            <span style="font-size:0.9rem">Диапазон:</span>
          </label>
          <input type="number" id="period-from" value="1998" min="1900" max="${CURRENT_YEAR}" style="width:80px" disabled />
          <span style="color:var(--text-muted)">—</span>
          <input type="number" id="period-to" value="${CURRENT_YEAR}" min="1900" max="${CURRENT_YEAR}" style="width:80px" disabled />
          <label style="cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="radio" name="period" value="year" />
            <span style="font-size:0.9rem">Только ${CURRENT_YEAR}</span>
          </label>
          <button id="apply-period" class="primary" style="padding:6px 16px">Применить</button>
        </div>
      </div>
    `;
  }

  async function refreshData(): Promise<void> {
    const btn = document.getElementById('refresh-data-btn') as HTMLButtonElement;
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Обновление...'; }
    await dataRefreshService.refresh();
    container.innerHTML = '';
    await renderDashboard(container);
  }

  const lastRefresh = await dataRefreshService.getLastRefreshTime();
  const refreshLabel = lastRefresh
    ? `обновлено: ${new Date(lastRefresh).toLocaleString('ru-RU')}`
    : 'не обновлялось';

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:24px">
      <div>
        <h1 class="page-title" style="margin-bottom:4px">📊 Дашборд экономических кризисов России</h1>
        <p class="page-subtitle" style="margin-bottom:0">Анализ кризисов с 1900 года на основе ${indicators.length} макроэкономических индикаторов</p>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:0.75rem;color:var(--text-muted)">🔄 ${refreshLabel}</span>
        <button id="refresh-data-btn" class="primary" style="padding:6px 14px;font-size:0.8rem">⟳ Обновить данные</button>
      </div>
    </div>

    <div class="panel" style="margin-bottom:24px;border-color:${probColor(forecast.overallProbability)}">
      <div class="panel-body">
        <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
          <div style="text-align:center;flex:0 0 160px">
            <div style="font-size:3rem;font-weight:700;font-family:var(--mono);color:${probColor(forecast.overallProbability)}">
              ${forecast.overallProbability}%
            </div>
            <div style="font-size:0.85rem;color:var(--text-secondary)">
              ${probLabel(forecast.overallProbability)}
            </div>
            <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px">
              CI: ${forecast.confidenceInterval[0]}–${forecast.confidenceInterval[1]}%
            </div>
          </div>
          <div style="flex:1;min-width:200px">
            <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px">Модели ансамбля:</div>
            ${forecast.models.map(m => {
              const glossIdMap: Record<string, string> = { logit: 'logit', warningScore: 'warning-score', esIndex: 'es-index', weibull: 'weibull' };
              const gid = glossIdMap[m.modelId] || '';
              const timeStr = m.expectedTimeMonths !== undefined ? ` | E[T] ≈ ${m.expectedTimeMonths} мес.` : '';
              return `
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <a href="#/glossary?term=${gid}" style="flex:1;font-size:0.85rem;color:var(--text-secondary);text-decoration:none;border-bottom:1px dashed var(--text-muted)">${m.modelName}</a>
                <span style="font-size:0.7rem;color:var(--text-muted)">${timeStr}</span>
                <div style="flex:0 0 120px;height:6px;background:var(--bg-primary);border-radius:3px;overflow:hidden">
                  <div style="height:100%;width:${m.probability}%;background:${probColor(m.probability)};border-radius:3px;transition:width 0.5s"></div>
                </div>
                <span style="flex:0 0 36px;font-size:0.85rem;font-family:var(--mono);color:${probColor(m.probability)};text-align:right">${m.probability}%</span>
              </div>
            `}).join('')}
          </div>
        </div>
        <div style="margin-top:12px;font-size:0.75rem;color:var(--text-muted)">
          Данные на: ${forecast.dataFreshness} | Расчёт: ${new Date(forecast.timestamp).toLocaleString('ru-RU')}
        </div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <div class="panel-header">⚠️ Сигналы индикаторов</div>
      <div class="panel-body" style="padding:0">
        <div style="display:flex;gap:12px;padding:6px 16px;border-bottom:1px solid var(--border);font-size:0.7rem;color:var(--text-muted)">
          <span>🟢 норма</span>
          <span>🟡 внимание</span>
          <span>🟠 опасно</span>
          <span>🔴 критично</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;padding:8px 16px;border-bottom:2px solid var(--border);font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">
          <span style="flex:1">Индикатор</span>
          <span style="flex:0 0 100px;text-align:right">Текущее значение</span>
          <span style="flex:0 0 100px;text-align:right">Норма</span>
          <span style="flex:0 0 90px;text-align:center">Статус</span>
        </div>
        ${(() => {
          const fmt = (s: typeof forecast.signals[0]) => {
            const units: Record<string, string> = { CPI: '%', CPI_ALT: '%', USDRUB: ' ₽', OIL_PRICE: ' $/барр', RESERVES: ' млрд $', M2: ' млрд ₽' };
            return units[s.indicatorId] || '';
          };
          const severityText = (sev: string) => ({ critical: 'критично', high: 'опасно', medium: 'внимание', low: 'норма' })[sev] || sev;
          return forecast.signals.map(s => {
            const displayVal = s.displayValue ?? s.value;
            return `
            <div style="display:flex;align-items:center;gap:12px;padding:8px 16px;border-bottom:1px solid var(--border)">
              <a href="#/glossary?term=${s.indicatorId}" style="flex:1;font-size:0.85rem;color:var(--text-primary);text-decoration:none;border-bottom:1px dashed var(--text-muted)">${s.name}</a>
              <span style="flex:0 0 100px;font-family:var(--mono);font-size:0.9rem;color:${s.direction === 'above' ? 'var(--accent)' : 'var(--accent-blue)'};text-align:right">
                ${displayVal}${fmt(s)}
              </span>
              <span style="flex:0 0 100px;font-size:0.8rem;color:var(--text-muted);text-align:right">
                ${s.indicatorId === 'M2' || s.indicatorId === 'IND_PROD' ? `темп ${s.value >= 0 ? '+' : ''}${s.value.toFixed(1)}%` : `${s.direction === 'above' ? '≤' : '≥'} ${s.threshold}${fmt(s)}`}
              </span>
              <span style="flex:0 0 90px;text-align:center">
                <span class="crisis-badge ${s.severity}">${severityText(s.severity)}</span>
              </span>
            </div>
          `}).join('');
        })()}
      </div>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <div class="panel-header">🏛️ Прогноз действий властей</div>
      <div class="panel-body" style="padding:0">
        <div style="display:flex;align-items:center;gap:12px;padding:8px 16px;border-bottom:2px solid var(--border);font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">
          <span style="flex:0 0 55px">Вер-ть</span>
          <span style="flex:1">Действие</span>
          <span style="flex:0 0 90px;text-align:right">Категория</span>
          <span style="flex:0 0 100px;text-align:right">Срок</span>
        </div>
        ${forecast.actions.map(a => {
          const catColors: Record<string, string> = {
            monetary: 'var(--accent-blue)',
            fiscal: 'var(--accent-yellow)',
            regulatory: 'var(--accent-purple)',
            capital_controls: 'var(--accent)',
            social: 'var(--accent-green)',
            other: 'var(--text-muted)',
          };
          const catLabels: Record<string, string> = {
            monetary: 'ДКП',
            fiscal: 'Бюджет',
            regulatory: 'Регуляторика',
            capital_controls: 'Валютный контроль',
            social: 'Социальная',
            other: 'Прочее',
          };
          const catGloss: Record<string, string> = {
            monetary: 'government-response-monetary',
            fiscal: 'government-response-fiscal',
            capital_controls: 'government-response-capital-controls',
          };
          const catBadge = (cat: string) => {
            const glossId = catGloss[cat];
            const label = catLabels[cat] || cat;
            const color = catColors[cat] || 'var(--text-muted)';
            const style = `font-size:0.7rem;padding:1px 4px;border-radius:2px;background:${color}20;color:${color}`;
            if (glossId) {
              return `<a href="#/glossary?term=${glossId}" style="${style};text-decoration:none">${label}</a>`;
            }
            return `<span style="${style}">${label}</span>`;
          };
          return `
            <div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--border)">
              <span style="flex:0 0 55px;font-family:var(--mono);font-size:0.85rem;color:${probColor(a.probability)};font-weight:600">${a.probability}%</span>
              <div style="flex:1;font-size:0.85rem">${a.name}</div>
              <span style="flex:0 0 90px;text-align:right">${catBadge(a.category)}</span>
              <span style="flex:0 0 100px;text-align:right;font-size:0.8rem;color:var(--text-muted)">${a.timeframe}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    ${renderControls()}

    <div class="card-grid">
      <div class="card">
        <div class="card-title">Всего кризисов</div>
        <div class="card-value warning">${crisisCount}</div>
        <div class="card-sub">с 1900 по ${CURRENT_YEAR} год</div>
      </div>
      <div class="card">
        <div class="card-title">Критических</div>
        <div class="card-value negative">${criticalCount}</div>
        <div class="card-sub">наивысший уровень угрозы</div>
      </div>
      <div class="card">
        <div class="card-title">Индикаторов</div>
        <div class="card-value" style="color:var(--accent-blue)">${indicators.length}</div>
        <div class="card-sub">макроэкономических показателей</div>
      </div>
      <div class="card">
        <div class="card-title">Сигналов тревоги</div>
        <div class="card-value" style="color:${probColor(forecast.overallProbability)}">${forecast.signals.filter(s => s.score >= 15).length}</div>
        <div class="card-sub">из ${forecast.signals.length} индикаторов</div>
      </div>
    </div>

    <div class="chart-container">
      <div class="chart-title">📈 Инфляция: официальный ИПЦ и реальная оценка</div>
      <div id="chart-cpi" class="chart-box tall"></div>
    </div>

    <div class="chart-container">
      <div class="chart-title">🛢 Нефть Urals и ВВП России</div>
      <div id="chart-oil-gdp" class="chart-box tall"></div>
    </div>

    <div class="card-grid">
      <div class="card">
        <div class="card-title">Безработица (${CURRENT_YEAR})</div>
        <div class="card-value positive">2.7%</div>
        <div class="card-sub">низкий уровень</div>
      </div>
      <div class="card">
        <div class="card-title">Курс USD/RUB (${CURRENT_YEAR})</div>
        <div class="card-value negative">~98</div>
        <div class="card-sub">ослабление рубля</div>
      </div>
      <div class="card">
        <div class="card-title">Госдолг к ВВП</div>
        <div class="card-value warning">25%</div>
        <div class="card-sub">умеренный рост</div>
      </div>
      <div class="card">
        <div class="card-title">ЗВР (${CURRENT_YEAR})</div>
        <div class="card-value positive">$625 млрд</div>
        <div class="card-sub">частично заморожены</div>
      </div>
    </div>

    <div class="chart-container">
      <div class="chart-title">📊 Доходность ОФЗ (10 лет) — % годовых</div>
      <div id="chart-ofz" class="chart-box tall"></div>
    </div>
  `;

  renderCharts();

  document.querySelectorAll('input[name="period"]').forEach(el => {
    el.addEventListener('change', () => {
      const val = (document.querySelector('input[name="period"]:checked') as HTMLInputElement)?.value;
      const fromInput = document.getElementById('period-from') as HTMLInputElement;
      const toInput = document.getElementById('period-to') as HTMLInputElement;
      const disabled = val !== 'range';
      fromInput.disabled = disabled;
      toInput.disabled = disabled;
      if (val === 'year') {
        fromInput.value = String(CURRENT_YEAR);
        toInput.value = String(CURRENT_YEAR);
      } else if (val === 'range') {
        fromInput.value = '1998';
        toInput.value = String(CURRENT_YEAR);
      }
    });
  });

  document.getElementById('apply-period')!.addEventListener('click', renderCharts);

  document.getElementById('refresh-data-btn')?.addEventListener('click', refreshData);
}
