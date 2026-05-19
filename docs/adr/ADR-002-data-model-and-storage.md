# ADR 002 — Data Model and IndexedDB Schema

## Status
Accepted

## Context
Необходимо хранить макроэкономические временные ряды (Indicator → IndicatorRecord), исторические кризисные события (CrisisEvent), метаданные источников (DataSource) и настройки пользователя (UserSettings). Требуется поддержка фильтрации по ID показателя, дате, типу кризиса.

## Decision
Пять object stores в IndexedDB:
- `indicators` — метаданные показателей (keyPath: id)
- `records` — временные ряды (keyPath: autoIncrement, индексы: indicatorId, date, indicatorDate)
- `crises` — кризисные события (keyPath: id)
- `sources` — источники данных (keyPath: id)
- `settings` — настройки (keyPath: key)

Схема версионируется через `DB_VERSION`. При изменении схемы — upgrade callback с миграцией.

## Consequences
### Positive
- Нормализованная структура без дублирования
- Быстрые запросы по индексам (indicatorId + date)
- Простая миграция при изменении схемы

### Negative
- Нет SQL-джойнов (нужна ручная агрегация в DataService)
- IndexedDB имеет ограничения по размеру в Safari (обычно ~50 МБ)

## Alternatives Considered
- SQLite через OpfsSqlite: отклонено — требует OPFS, не поддержан во всех браузерах
- localStorage: отклонено — ограничение 5-10 МБ, нет индексов
- Dexie.js: отложено — idb достаточно для текущего объёма данных
