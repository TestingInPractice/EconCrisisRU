import { initDb } from './services/db';
import { loadSeedData } from './data/seed';
import { Router } from './utils/router';
import { createHeader } from './components/header';
import './styles/global.css';

async function bootstrap(): Promise<void> {
  await initDb();
  await loadSeedData();

  const app = document.getElementById('app')!;
  app.innerHTML = createHeader();

  const pageContent = document.getElementById('page-content')!;
  const router = new Router(pageContent);

  router.on('/', async () => {
    const { renderDashboard } = await import('./pages/dashboard');
    await renderDashboard(pageContent);
  });

  router.on('/indicators', async () => {
    const { renderIndicators } = await import('./pages/indicators');
    await renderIndicators(pageContent);
  });

  router.on('/timeline', async () => {
    const { renderTimeline } = await import('./pages/timeline');
    await renderTimeline(pageContent);
  });

  router.on('/data', async () => {
    const { renderData } = await import('./pages/data');
    await renderData(pageContent);
  });

  router.on('/settings', async () => {
    const { renderSettings } = await import('./pages/settings');
    renderSettings(pageContent);
  });

  router.on('/glossary', async () => {
    const { renderGlossary } = await import('./pages/glossary');
    renderGlossary(pageContent);
  });

  router.resolve();
}

bootstrap().catch(console.error);
