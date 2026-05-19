# AGENTS.md — Определения агентов и правила оркестрации

## Архитектура агентов

Проект использует иерархию агентов OpenCode для stage-based delivery:

```
Пользователь (запрос)
    │
    ▼
Главный агент (оркестратор) ←── ты
    │
    ├── system-analyst (subagent, temp=0.2, steps=15)
    │     Назначение: требования, specs, ADR, BPMN, use cases
    │     Доступ: запись в docs/specs/, docs/adr/, docs/stages/, docs/reports/, docs/runbooks/, AGENTS.md
    │     Запрет: bash
    │
    ├── frontend-dev (subagent, temp=0.3, steps=20)
    │     Назначение: PWA, React/Next.js, визуализация, service worker
    │     Доступ: запись в src/, public/
    │
    ├── data-scientist (subagent, temp=0.4, steps=20)
    │     Назначение: модели прогнозирования, сбор данных, предикторы
    │     Доступ: запись в src/models/, data/
    │
    └── qa-engineer (subagent, temp=0.1, steps=10)
          Назначение: тесты, верификация требований, проверка acceptance criteria
          Доступ: запись в tests/, docs/reports/
```

## Правила оркестрации

### 1. Specs-First
Любое изменение контракта, архитектуры или сценария сначала фиксируется в документации (docs/). Только после утверждения specs начинается реализация.

### 2. Stage-Based Delivery
Каждый этап следует циклу:
1. **Plan** — system-analyst пишет stage definition в docs/stages/
2. **Build** — frontend-dev + data-scientist реализуют
3. **Verify** — qa-engineer проверяет acceptance criteria
4. **Report** — system-analyst пишет stage report в docs/reports/

### 3. Вертикальные срезы (Vertical Slices)
Предпочитать сквозные сценарии (данные → модель → UI) послойной разработке.

### 4. Трассируемость
Каждое требование FR-NNN прослеживается до use case и теста. Матрица трассировки в docs/specs/.

### 5. ADR на архитектурные решения
Любое изменение архитектуры, стека или контракта → ADR в docs/adr/.

## Этапы проекта

| Этап | Название | Scope | Зависимости |
|------|----------|-------|-------------|
| 0 | Specs & Setup | ТЗ, ADR, AGENTS.md, структура проекта | — |
| 1 | Data Layer | Сбор данных, модель данных, storage (IndexedDB) | Этап 0 |
| 2 | Visualization Engine | Графики, шкала времени, сравнение показателей | Этап 1 |
| 3 | Crisis Index & Forecasting | Композитный индекс, прогностическая модель | Этапы 1, 2 |
| 4 | PWA & Offline | Service worker, install prompt, offline mode | Этапы 1, 2, 3 |
| 5 | UI/UX Polish | Адаптивность, WCAG 2.1 AA, тесты | Этапы 1–4 |
| 6 | Verification & Report | Интеграционное тестирование, финальный отчёт | Этапы 0–5 |

## Деплой

- **Репозиторий:** `https://github.com/TestingInPractice/EconCrisisRU`
- **GitHub Pages:** `https://testinginpractice.github.io/EconCrisisRU/`
- **Ветка Pages:** `gh-pages` (содержит собранный `dist/`)
- **Токен:** сохранён в `.git/config` локально
- **Команда деплоя:** `npm run deploy` (собирает и пушит в `gh-pages`)
- **Vite base:** `/EconCrisisRU/`
- **PWA scope:** `/EconCrisisRU/`
- **Роутинг:** hash-based (`#/...`) — не требует 404.html

## Определения агентов (для добавления в .opencode/agents/)

### system-analyst
```yaml
description: >
  Системный аналитик: сбор требований, написание ТЗ, спецификаций API,
  моделирование бизнес-процессов (BPMN), user stories, use cases, ADR.
  Работает с docs/specs, docs/adr, docs/stages. Следует specs-first подходу
  и stage-based delivery из datatalks.ru/opencode.
mode: subagent
temperature: 0.2
steps: 15
permission:
  read: { "*": allow }
  glob: { "*": allow }
  grep: { "*": allow }
  write:
    "docs/specs/*": allow
    "docs/adr/*": allow
    "docs/stages/*": allow
    "docs/reports/*": allow
    "docs/runbooks/*": allow
    "AGENTS.md": allow
  edit:
    "docs/specs/*": allow
    "docs/adr/*": allow
    "docs/stages/*": allow
    "docs/reports/*": allow
    "docs/runbooks/*": allow
    "AGENTS.md": allow
  bash: { "*": deny }
```

### frontend-dev
```yaml
description: >
  Frontend-разработчик PWA: React/Next.js, TypeScript, Tailwind CSS,
  Chart.js/D3.js для визуализации, IndexedDB для локального хранения,
  Service Worker для offline. Реализует интерфейс по specs из docs/specs/.
mode: subagent
temperature: 0.3
steps: 20
```

### data-scientist
```yaml
description: >
  Data Science-инженер: сбор макроэкономических данных России,
  реализация моделей прогнозирования кризисов (ECB, Fed, композитный индекс),
  расчёт предикторов, работа с временными рядами.
mode: subagent
temperature: 0.4
steps: 20
```

### qa-engineer
```yaml
description: >
  QA-инженер: написание и запуск тестов, верификация acceptance criteria
  из docs/specs/, проверка accessibility (WCAG 2.1 AA), отчёты о тестировании.
mode: subagent
temperature: 0.1
steps: 10
```

## Принципы коммуникации

1. Главный агент (оркестратор) никогда не делегирует всю задачу — он координирует subagent'ов и собирает результаты
2. Subagent'ы не общаются друг с другом напрямую — только через оркестратора
3. Каждый subagent получает конкретный, изолированный набор инструкций
4. Результаты работы subagent'ов проверяются оркестратором перед интеграцией
5. При конфликте требований приоритет: ТЗ > ADR > мнение subagent'а
