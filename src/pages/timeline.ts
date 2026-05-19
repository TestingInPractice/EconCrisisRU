import { dataService } from '../services/data-service';
import { SEED_CRISES } from '../data/seed/crises';
import { severityLabel, typeLabel } from '../utils/format';

export async function renderTimeline(container: HTMLElement): Promise<void> {
  const crisisList = (await dataService.getCrisisEvents()).length > 0
    ? await dataService.getCrisisEvents() : SEED_CRISES;

  const minYear = 1895;
  const maxYear = 2030;
  const totalWidth = maxYear - minYear;

  container.innerHTML = `
    <h1 class="page-title">⏳ Хронология экономических кризисов России</h1>
    <p class="page-subtitle">${crisisList.length} кризисов с 1900 по 2026 год</p>

    <div class="timeline-bar">
      ${Array.from({ length: 14 }, (_, i) => {
        const year = 1900 + i * 10;
        const left = ((year - minYear) / totalWidth) * 100;
        return `<span class="timeline-year" style="left:${left}%">${year}</span>`;
      }).join('')}
      ${crisisList.map(c => {
        const left = ((c.yearStart - minYear) / totalWidth) * 100;
        const width = Math.max(((c.yearEnd - c.yearStart) / totalWidth) * 100, 1);
        const color = c.severity === 'critical' ? '#e74c3c' : c.severity === 'high' ? '#f39c12' : c.severity === 'medium' ? '#3498db' : '#2ecc71';
        return `
          <div class="timeline-event" style="left:${left}%;width:${width}%;background:${color}" data-id="${c.id}"></div>
          <div class="timeline-label" style="left:${left}%">${c.name}</div>
        `;
      }).join('')}
    </div>

    <div id="crisis-detail" class="card-grid">
      ${crisisList.map(c => `
        <div class="card crisis-card" data-id="${c.id}" style="cursor:pointer">
          <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px">
            <div class="card-title" style="font-size:0.9rem;text-transform:none;letter-spacing:0">
              ${c.name}
            </div>
            <span class="crisis-badge ${c.severity}">${severityLabel(c.severity)}</span>
          </div>
          <div style="margin-bottom:8px">
            <span class="crisis-type">${typeLabel(c.type)}</span>
            <span style="color:var(--text-muted);font-size:0.8rem;margin-left:8px">${c.yearStart}–${c.yearEnd}</span>
          </div>
          <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:8px">${c.description}</p>
          ${c.causes.length > 0 ? `
            <div style="font-size:0.8rem;color:var(--text-muted)">
              <strong>Причины:</strong> ${c.causes.join(', ')}
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>

    <div class="panel" id="crisis-detailed-view" style="display:none">
      <div class="panel-header" id="crisis-detailed-title"></div>
      <div class="panel-body" id="crisis-detailed-body"></div>
    </div>
  `;

  container.querySelectorAll('.crisis-card').forEach(el => {
    el.addEventListener('click', async () => {
      const id = el.getAttribute('data-id');
      const c = crisisList.find(x => x.id === id);
      if (!c) return;

      const panel = document.getElementById('crisis-detailed-view')!;
      panel.style.display = 'block';

      document.getElementById('crisis-detailed-title')!.textContent = c.name;
      document.getElementById('crisis-detailed-body')!.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div>
            <strong style="color:var(--text-muted)">Тип:</strong>
            <div>${typeLabel(c.type)}</div>
          </div>
          <div>
            <strong style="color:var(--text-muted)">Период:</strong>
            <div>${c.yearStart}–${c.yearEnd}</div>
          </div>
          <div>
            <strong style="color:var(--text-muted)">Серьёзность:</strong>
            <div><span class="crisis-badge ${c.severity}">${severityLabel(c.severity)}</span></div>
          </div>
          <div>
            <strong style="color:var(--text-muted)">Связанные индикаторы:</strong>
            <div style="font-size:0.85rem">${c.indicators.join(', ')}</div>
          </div>
        </div>
        <div style="margin-top:16px">
          <strong style="color:var(--text-muted)">Описание:</strong>
          <p style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px">${c.description}</p>
        </div>
        <div style="margin-top:16px">
          <strong style="color:var(--text-muted)">Причины:</strong>
          <ul style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;padding-left:20px">
            ${c.causes.map(cause => `<li>${cause}</li>`).join('')}
          </ul>
        </div>
        <div style="margin-top:16px">
          <strong style="color:var(--text-muted)">Последствия:</strong>
          <ul style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;padding-left:20px">
            ${c.consequences.map(con => `<li>${con}</li>`).join('')}
          </ul>
        </div>
      `;

      panel.scrollIntoView({ behavior: 'smooth' });
    });
  });
}
