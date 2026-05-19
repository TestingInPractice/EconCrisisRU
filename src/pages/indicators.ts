import { dataService } from '../services/data-service';
import { initChart, timeSeriesOption, indicatorColor } from '../components/chart';
import { SEED_INDICATORS } from '../data/seed/indicators';

export async function renderIndicators(container: HTMLElement): Promise<void> {
  try {
    const metaList = await dataService.getAllIndicators();
    const indicators = metaList.length > 0 ? metaList : SEED_INDICATORS;

    container.innerHTML = `
      <h1 class="page-title">📈 Макроэкономические индикаторы</h1>
      <p class="page-subtitle">Выберите показатель для просмотра динамики</p>
    `;

    let selectedId = 'CPI';

    const listDiv = document.createElement('div');
    listDiv.style.display = 'flex';
    listDiv.style.gap = '24px';
    listDiv.style.flexWrap = 'wrap';

    const sidebar = document.createElement('div');
    sidebar.className = 'panel';
    sidebar.style.flex = '0 0 300px';
    sidebar.style.maxHeight = '80vh';
    sidebar.style.overflowY = 'auto';

    const sidebarHeader = document.createElement('div');
    sidebarHeader.className = 'panel-header';
    sidebarHeader.textContent = `Показатели (${indicators.length})`;
    sidebar.appendChild(sidebarHeader);

    const sidebarBody = document.createElement('div');
    sidebarBody.className = 'panel-body';
    sidebarBody.style.padding = '0';
    sidebarBody.id = 'indicator-list';

    const itemEls: Map<string, HTMLElement> = new Map();
    for (const m of indicators) {
      const item = document.createElement('div');
      item.className = 'indicator-item';
      item.dataset.id = m.id;
      item.innerHTML = `
        <div>
          <div class="indicator-name">${m.name}</div>
          <div class="indicator-unit">${m.unit}</div>
        </div>
        <span class="indicator-category">${m.category}</span>
      `;
      if (m.id === selectedId) item.style.background = 'var(--bg-hover)';
      sidebarBody.appendChild(item);
      itemEls.set(m.id, item);
    }
    sidebar.appendChild(sidebarBody);
    listDiv.appendChild(sidebar);

    const detailDiv = document.createElement('div');
    detailDiv.style.flex = '1';
    detailDiv.style.minWidth = '400px';
    detailDiv.innerHTML = `
      <div class="chart-container">
        <div class="chart-title" id="detail-title">${indicators.find(i => i.id === selectedId)?.name || ''}</div>
        <div id="chart-detail" class="chart-box tall"></div>
      </div>
      <div class="panel">
        <div class="panel-header">Описание</div>
        <div class="panel-body" id="detail-desc" style="color:var(--text-secondary); font-size:0.9rem">
          ${indicators.find(i => i.id === selectedId)?.description || ''}
        </div>
      </div>
      <div class="panel">
        <div class="panel-header">Источник данных</div>
        <div class="panel-body" id="detail-source" style="color:var(--text-secondary); font-size:0.9rem">
          ${indicators.find(i => i.id === selectedId)?.source || ''}
        </div>
      </div>
    `;
    listDiv.appendChild(detailDiv);
    container.appendChild(listDiv);

    async function loadDetail(id: string): Promise<void> {
      const meta = indicators.find(i => i.id === id);
      if (!meta) return;

      document.getElementById('detail-title')!.textContent = meta.name;
      document.getElementById('detail-desc')!.textContent = meta.description;
      document.getElementById('detail-source')!.textContent = meta.source;

      const chartContainer = document.getElementById('chart-detail')!;
      chartContainer.innerHTML = '';
      try {
        const records = await dataService.getIndicator(id);
        if (records.length > 0) {
          initChart(chartContainer, timeSeriesOption(records, meta.unit, indicatorColor(meta.category)));
        } else {
          chartContainer.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted)">Нет данных</div>';
        }
      } catch (e) {
        chartContainer.innerHTML = `<div style="text-align:center;padding:40px;color:var(--accent)">Ошибка: ${e instanceof Error ? e.message : String(e)}</div>`;
      }

      for (const [id2, el] of itemEls) {
        el.style.background = id2 === id ? 'var(--bg-hover)' : '';
      }
    }

    await loadDetail(selectedId);

    sidebarBody.addEventListener('click', (e) => {
      const item = (e.target as HTMLElement).closest('.indicator-item') as HTMLElement;
      if (item) {
        selectedId = item.dataset.id || selectedId;
        loadDetail(selectedId);
      }
    });
  } catch (err) {
    container.innerHTML = `
      <div class="page-title">❌ Ошибка</div>
      <div class="panel" style="border-color:var(--accent)">
        <div class="panel-body" style="color:var(--accent)">
          <p>${err instanceof Error ? err.message : String(err)}</p>
          <p style="margin-top:12px;font-size:0.85rem;color:var(--text-muted)">Перезагрузите с очисткой кеша: Cmd+Shift+R</p>
        </div>
      </div>
    `;
  }
}
