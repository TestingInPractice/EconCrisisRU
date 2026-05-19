export function formatNumber(n: number, decimals = 1): string {
  if (Math.abs(n) >= 1e12) return (n / 1e12).toFixed(decimals) + ' трлн';
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(decimals) + ' млрд';
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(decimals) + ' млн';
  if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(decimals) + ' тыс';
  return n.toFixed(decimals);
}

export function formatPercent(n: number): string {
  const sign = n >= 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
}

export function formatYear(year: number): string {
  return year.toString();
}

export function formatDate(date: string): string {
  const d = new Date(date);
  return d.toLocaleDateString('ru-RU', { year: 'numeric', month: 'short' });
}

export function severityLabel(s: string): string {
  const map: Record<string, string> = {
    critical: 'Критический',
    high: 'Высокий',
    medium: 'Средний',
    low: 'Низкий',
  };
  return map[s] || s;
}

export function typeLabel(t: string): string {
  const map: Record<string, string> = {
    default: 'Дефолт',
    hyperinflation: 'Гиперинфляция',
    recession: 'Рецессия',
    currency: 'Валютный кризис',
    structural: 'Структурный кризис',
    agricultural: 'Сельскохозяйственный',
  };
  return map[t] || t;
}
