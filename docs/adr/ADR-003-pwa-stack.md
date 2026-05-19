# ADR 003 — PWA Technology Stack

## Status
Accepted

## Context
Необходимо выбрать стек для реализации PWA: сборщик, фреймворк, библиотека визуализации, инструмент тестирования. Требования: TypeScript, PWA (Service Worker + manifest), возможность работы с большими временными рядами.

## Decision
- **Сборщик**: Vite 6 — быстрая сборка, встроенная поддержка PWA через vite-plugin-pwa
- **Язык**: TypeScript 5 — строгая типизация для моделей данных
- **Хранилище**: idb (Jake Archibald) — минималистичный wrapper над IndexedDB с Promise API
- **Тестирование**: Vitest — совместим с Vite, быстрый, in-source тесты
- **PWA**: vite-plugin-pwa + Workbox — generateSW, precache статики
- **Визуализация**: Chart.js (Stage 2) — лёгкая, интерактивная, canvas-based
- **ML**: TensorFlow.js (Stage 3) — выполнение моделей в браузере

## Consequences
### Positive
- Vite + TypeScript — современный, быстрый инструментарий
- idb — минимальная обёртка (1.5 KB), полный контроль над IndexedDB
- vite-plugin-pwa — автоматическая генерация service worker
- Vitest — без дополнительной конфигурации поверх Vite

### Negative
- Chart.js менее выразительна, чем D3.js, для сложных визуализаций
- TensorFlow.js имеет ограничения по производительности на мобильных устройствах

## Alternatives Considered
- Webpack: отклонено — медленная сборка, сложная конфигурация
- Next.js: избыточен для no-backend PWA
- Dexie.js: более тяжёлый (12 KB), чем idb (1.5 KB)
- D3.js: отложен на Stage 5 при необходимости кастомных визуализаций
