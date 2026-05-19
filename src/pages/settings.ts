import { DEFAULT_SETTINGS } from '../models/user-settings';

export function renderSettings(container: HTMLElement): void {
  container.innerHTML = `
    <h1 class="page-title">⚙️ Настройки</h1>
    <p class="page-subtitle">Конфигурация приложения</p>

    <div class="panel">
      <div class="panel-header">Внешний вид</div>
      <div class="panel-body">
        <div style="display:flex;flex-direction:column;gap:16px">
          <label style="display:flex;align-items:center;justify-content:space-between">
            <span>Тёмная тема</span>
            <select id="theme-select">
              <option value="dark" selected>Тёмная</option>
              <option value="light">Светлая</option>
            </select>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between">
            <span>Период по умолчанию</span>
            <span style="color:var(--text-secondary);font-size:0.9rem">
              ${DEFAULT_SETTINGS.defaultPeriod[0]}–${DEFAULT_SETTINGS.defaultPeriod[1]}
            </span>
          </label>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">О приложении</div>
      <div class="panel-body" style="color:var(--text-secondary);font-size:0.9rem;line-height:1.7">
        <p><strong>EconCrisisRU</strong> — PWA для анализа экономических кризисов России с 1900 года.</p>
        <p>Версия: ${DEFAULT_SETTINGS.dataVersion}.0.0</p>
        <p>Данные: Росстат, ЦБ РФ, Минфин РФ, МЭР, исторические оценки</p>
        <p style="margin-top:12px;font-size:0.8rem;color:var(--text-muted)">
          Все данные хранятся локально в IndexedDB. Никакие данные не передаются на сервер.
        </p>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">Хранилище</div>
      <div class="panel-body">
        <div id="storage-info" style="color:var(--text-secondary);font-size:0.9rem">
          Расчёт использования хранилища...
        </div>
      </div>
    </div>
  `;

  if ('storage' in navigator && 'estimate' in navigator.storage) {
    navigator.storage.estimate().then(est => {
      const used = est.usage ? (est.usage / 1024 / 1024).toFixed(1) : '?';
      const quota = est.quota ? (est.quota / 1024 / 1024).toFixed(0) : '?';
      document.getElementById('storage-info')!.innerHTML = `
        <p>Использовано: <strong>${used} MB</strong></p>
        <p>Доступно: <strong>${quota} MB</strong></p>
      `;
    });
  }

  document.getElementById('theme-select')?.addEventListener('change', (e) => {
    const theme = (e.target as HTMLSelectElement).value;
    document.documentElement.setAttribute('data-theme', theme);
  });
}
