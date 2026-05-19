export function createHeader(): string {
  return `
    <div class="sidebar">
      <div class="sidebar-logo">
        <span>⚠️</span>
        <div>
          EconCrisisRU
          <small>Анализ кризисов России</small>
        </div>
      </div>
      <a class="nav-link active" href="#/">
        <span>📊</span> Дашборд
      </a>
      <a class="nav-link" href="#/indicators">
        <span>📈</span> Индикаторы
      </a>
      <a class="nav-link" href="#/timeline">
        <span>⏳</span> Хронология кризисов
      </a>
      <a class="nav-link" href="#/data">
        <span>💾</span> Данные
      </a>
      <a class="nav-link" href="#/glossary">
        <span>📖</span> Глоссарий
      </a>
      <a class="nav-link" href="#/settings">
        <span>⚙️</span> Настройки
      </a>
    </div>
    <div id="page-content" class="main-content"></div>
  `;
}
