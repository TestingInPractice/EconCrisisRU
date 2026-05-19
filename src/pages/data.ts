import { dataService } from '../services/data-service';

export async function renderData(container: HTMLElement): Promise<void> {
  const indicators = await dataService.getAllIndicators();

  let totalRecords = 0;
  for (const ind of indicators) {
    const records = await dataService.getIndicator(ind.id);
    totalRecords += records.length;
  }

  container.innerHTML = `
    <h1 class="page-title">💾 Управление данными</h1>
    <p class="page-subtitle">Импорт, экспорт и управление данными индикаторов</p>

    <div class="card-grid">
      <div class="card">
        <div class="card-title">Индикаторов</div>
        <div class="card-value" style="color:var(--accent-blue)">${indicators.length}</div>
        <div class="card-sub">в локальной базе</div>
      </div>
      <div class="card">
        <div class="card-title">Измерений</div>
        <div class="card-value" style="color:var(--accent-green)">${totalRecords}</div>
        <div class="card-sub">точек данных</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">📥 Импорт данных</div>
      <div class="panel-body">
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:16px">
          Поддерживаются форматы CSV (разделитель ;) и JSON. 
          Формат CSV: <code style="background:var(--bg-primary);padding:2px 6px;border-radius:3px">indicator_id;date;value;source</code>
        </p>
        <div class="data-zone" id="drop-zone">
          <div style="font-size:2rem;margin-bottom:8px">📄</div>
          <div>Перетащите файл сюда или <strong>нажмите для выбора</strong></div>
          <div style="font-size:0.8rem;margin-top:8px">CSV или JSON</div>
          <input type="file" id="file-input" accept=".csv,.json" style="display:none" />
        </div>
        <div id="import-result" style="margin-top:16px"></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">📤 Экспорт данных</div>
      <div class="panel-body">
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:12px">
          Выберите индикаторы для экспорта:
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
          ${indicators.map(ind => `
            <label style="display:flex;align-items:center;gap:4px;font-size:0.85rem;cursor:pointer">
              <input type="checkbox" class="export-check" value="${ind.id}" checked />
              ${ind.name}
            </label>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px">
          <button class="primary" id="export-json">Экспорт JSON</button>
          <button id="export-csv">Экспорт CSV</button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">🗄️ Управление хранилищем</div>
      <div class="panel-body">
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:12px">
          Очистка всех данных и сброс к seed-данным.
        </p>
        <button id="reset-data" style="background:#c0392b;color:#fff">Сбросить все данные</button>
      </div>
    </div>
  `;

  const dropZone = document.getElementById('drop-zone')!;
  const fileInput = document.getElementById('file-input') as HTMLInputElement;

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const file = e.dataTransfer?.files[0];
    if (file) handleImport(file);
  });
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) handleImport(file);
  });

  async function handleImport(file: File): Promise<void> {
    const resultEl = document.getElementById('import-result')!;
    resultEl.innerHTML = '<div style="color:var(--text-secondary)">Импорт...</div>';
    const result = await dataService.importData(file);
    if (result.success) {
      resultEl.innerHTML = `<div style="color:var(--accent-green)">✅ Импортировано: ${result.imported}, пропущено: ${result.skipped}</div>`;
      setTimeout(() => window.location.reload(), 1500);
    } else {
      resultEl.innerHTML = `<div style="color:var(--accent)">❌ Ошибка: ${result.errors.join('; ')}</div>`;
    }
  }

  document.getElementById('export-json')?.addEventListener('click', async () => {
    const checked = Array.from(document.querySelectorAll('.export-check:checked')).map(el => (el as HTMLInputElement).value);
    if (checked.length === 0) return;
    const blob = await dataService.exportData(checked, 'json');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'econ-data.json'; a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('export-csv')?.addEventListener('click', async () => {
    const checked = Array.from(document.querySelectorAll('.export-check:checked')).map(el => (el as HTMLInputElement).value);
    if (checked.length === 0) return;
    const blob = await dataService.exportData(checked, 'csv');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'econ-data.csv'; a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('reset-data')?.addEventListener('click', async () => {
    if (!confirm('Очистить все данные и загрузить seed-данные?')) return;
    const { clearAll } = await import('../services/db');
    await clearAll();
    const { loadSeedData } = await import('../data/seed');
    await loadSeedData();
    window.location.reload();
  });
}
