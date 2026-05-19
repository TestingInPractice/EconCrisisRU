import { GLOSSARY } from '../data/glossary';

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderGlossary(container: HTMLElement): void {
  const hash = window.location.hash;
  const termId = hash.includes('?') ? new URLSearchParams(hash.split('?')[1]).get('term') : null;

  container.innerHTML = `
    <h1 class="page-title">📖 Глоссарий терминов</h1>
    <p class="page-subtitle">Формулы моделей, расчёты и источники всех терминов</p>

    <div class="glossary-search">
      <input id="glossary-search-input" type="text" placeholder="Поиск по терминам..." />
    </div>

    <div class="glossary-list">
      ${GLOSSARY.map(entry => `
        <div class="glossary-entry" id="glossary-${entry.id}">
          <h2 class="glossary-term">${escapeHtml(entry.name)}</h2>
          <p class="glossary-desc">${escapeHtml(entry.description)}</p>
          ${entry.formula ? `
            <div class="glossary-formula">
              <div class="glossary-formula-title">Формула расчета:</div>
              <pre class="glossary-formula-code">${escapeHtml(entry.formula)}</pre>
            </div>
          ` : ''}
          ${entry.references && entry.references.length > 0 ? `
            <div class="glossary-refs">
              <div class="glossary-refs-title">Источники:</div>
              ${entry.references.map(ref => `
                <a class="glossary-ref" href="${ref.url}" target="_blank" rel="noopener noreferrer">
                  ${escapeHtml(ref.title)}
                </a>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>
  `;

  const searchInput = document.getElementById('glossary-search-input') as HTMLInputElement;
  const entries = container.querySelectorAll('.glossary-entry');

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase();
    entries.forEach(el => {
      const text = el.textContent?.toLowerCase() || '';
      (el as HTMLElement).style.display = text.includes(q) ? '' : 'none';
    });
  });

  if (termId) {
    const target = document.getElementById(`glossary-${termId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.classList.add('glossary-highlight');
      setTimeout(() => target.classList.remove('glossary-highlight'), 2000);
    }
  }
}
