# Stage 01 — Data Layer

**Дата**: 2026-05-15
**Статус**: Plan

## Objective

Реализовать слой данных PWA-приложения: модель данных (TypeScript interfaces/типы), локальное хранилище (IndexedDB через wrapper), и подготовить seed-набор макроэкономических показателей России с 1900 года.

## Scope

- Определение TypeScript-интерфейсов: `Indicator`, `CrisisEvent`, `DataSource`, `Forecast`, `UserSettings`
- Реализация `DataService` — абстракции доступа к IndexedDB (get, set, query, import, export)
- Реализация `SeedData` — встроенный набор данных (минимум 12 показателей, 11 кризисных событий)
- Инициализация проекта: package.json, tsconfig, базовый scaffolding

## Out of Scope

- Визуализация (Stage 02)
- Прогностические модели (Stage 03)
- PWA service worker (Stage 04)
- UI-компоненты и маршрутизация

## Acceptance Criteria

| AC | Описание | Проверка |
|----|----------|----------|
| AC-01 | TypeScript-интерфейсы определены и экспортируются из `src/models/` | `tsc --noEmit` без ошибок |
| AC-02 | `DataService` реализует методы `getIndicator`, `getAllIndicators`, `getCrisisEvents`, `importData`, `exportData` | Модульные тесты (vitest) |
| AC-03 | Seed-данные загружаются в IndexedDB при первом запуске | Интеграционный тест: `getAllIndicators().length >= 12` |
| AC-04 | Экспорт данных в форматах CSV и JSON | Юнит-тест: вызов `exportData` возвращает Blob с корректным содержимым |
| AC-05 | Импорт данных из CSV и JSON | Юнит-тест: `importData` добавляет записи, дубли не перезаписываются без флага |
| AC-06 | Проект компилируется (`tsc`) и собирается (`vite build`) | CI-проверка |

## Impacted Modules

- `src/models/` — TypeScript-типы и интерфейсы
- `src/services/data-service.ts` — реализация DataService
- `src/services/db.ts` — IndexedDB connection + schema migration
- `src/data/seed/` — seed data (.ts файлы с константами)
- `package.json`, `tsconfig.json`, `vite.config.ts` — конфигурация проекта

## Dependencies

- Node.js 18+
- npm/yarn
- Vite + TypeScript
- idb-keyval (IndexedDB wrapper) или аналог
- vitest (тестирование)

## Risks

| Риск | Вероятность | Влияние | Митигация |
|------|-------------|---------|-----------|
| Большой объём seed-данных > 50 МБ | Низкая | Среднее | Данные грузятся лениво (chunked import) |
| IndexedDB квоты в Safari | Средняя | Высокое | Проверка `navigator.storage.estimate()` + fallback |
| Изменение схемы данных в будущих этапах | Высокая | Среднее | Versioned schema migration в db.ts |
