import type { IndicatorRecord } from '../models/indicator';
import { dataService } from './data-service';
import type {
  IndicatorSignal,
  ModelResult,
  GovernmentAction,
  CrisisForecast,
} from '../models/crisis-forecast';

interface ThresholdConfig {
  indicatorId: string;
  warnAbove?: number;
  warnBelow?: number;
  critAbove?: number;
  critBelow?: number;
}

const THRESHOLDS: ThresholdConfig[] = [
  { indicatorId: 'CPI', warnAbove: 8, critAbove: 15 },
  { indicatorId: 'CPI_ALT', warnAbove: 8, critAbove: 15 },
  { indicatorId: 'UNEMPL', warnBelow: 3, critBelow: 2, warnAbove: 8, critAbove: 12 },
  { indicatorId: 'USDRUB', warnAbove: 80, critAbove: 120 },
  { indicatorId: 'GOV_DEBT', warnAbove: 20, critAbove: 40 },
  { indicatorId: 'BUDGET_DEF', warnBelow: -3, critBelow: -6 },
  { indicatorId: 'RESERVES', warnBelow: 300, critBelow: 150 },
  { indicatorId: 'OIL_PRICE', warnBelow: 55, critBelow: 40 },
  { indicatorId: 'OFZ_YIELD', warnAbove: 12, critAbove: 18 },
  { indicatorId: 'M2', warnAbove: 25, critAbove: 40 },
  { indicatorId: 'IND_PROD', warnBelow: -3, critBelow: -8 },
];

const INDICATOR_NAMES: Record<string, string> = {
  CPI: 'Инфляция (офиц.)',
  CPI_ALT: 'Реальная инфляция',
  UNEMPL: 'Безработица',
  USDRUB: 'Курс USD/RUB',
  GOV_DEBT: 'Госдолг к ВВП',
  BUDGET_DEF: 'Дефицит бюджета',
  RESERVES: 'ЗВР',
  OIL_PRICE: 'Нефть Urals',
  OFZ_YIELD: 'Доходность ОФЗ',
  M2: 'Денежная масса М2',
  IND_PROD: 'Промпроизводство',
};

const MODEL_WEIGHTS = {
  logit: 0.30,
  warningScore: 0.25,
  esIndex: 0.25,
  weibull: 0.20,
};

function getLatestValue(records: IndicatorRecord[]): number | null {
  if (records.length === 0) return null;
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0].value;
}

function scoreDeviation(value: number, threshold: ThresholdConfig): number {
  const isAbove = (threshold.warnAbove !== undefined) ? value > threshold.warnAbove : false;
  const isBelow = (threshold.warnBelow !== undefined) ? value < threshold.warnBelow : false;

  if (!isAbove && !isBelow) return 0;

  let severity = 0;
  if (threshold.critAbove !== undefined && value > threshold.critAbove) {
    severity = Math.min(100, ((value - threshold.critAbove) / threshold.critAbove) * 100 + 70);
  } else if (threshold.critBelow !== undefined && value < threshold.critBelow) {
    severity = Math.min(100, ((threshold.critBelow - value) / threshold.critBelow) * 100 + 70);
  } else if (threshold.warnAbove !== undefined && value > threshold.warnAbove) {
    severity = Math.min(69, ((value - threshold.warnAbove) / threshold.warnAbove) * 50 + 20);
  } else if (threshold.warnBelow !== undefined && value < threshold.warnBelow) {
    severity = Math.min(69, ((threshold.warnBelow - value) / threshold.warnBelow) * 50 + 20);
  }

  return Math.round(severity);
}

function severityLabel(score: number): 'critical' | 'high' | 'medium' | 'low' {
  if (score >= 70) return 'critical';
  if (score >= 40) return 'high';
  if (score >= 15) return 'medium';
  return 'low';
}

function computeLogitModel(signals: IndicatorSignal[]): number {
  const weights: Record<string, number> = {
    CPI: 0.20, USDRUB: 0.15, RESERVES: 0.15, OIL_PRICE: 0.15,
    OFZ_YIELD: 0.12, BUDGET_DEF: 0.10, GOV_DEBT: 0.08, IND_PROD: 0.05,
  };
  let logitSum = -2.5;
  for (const s of signals) {
    const w = weights[s.indicatorId] || 0.05;
    logitSum += w * (s.score / 20);
  }
  const prob = 1 / (1 + Math.exp(-logitSum));
  return Math.round(prob * 100);
}

function computeWarningScore(signals: IndicatorSignal[]): number {
  const maxScore = signals.length * 100;
  const totalScore = signals.reduce((sum, s) => sum + s.score, 0);
  const raw = (totalScore / Math.max(maxScore, 1)) * 100;
  return Math.min(100, Math.round(raw));
}

function computeESIndex(signals: IndicatorSignal[]): number {
  const strategic: Record<string, number> = {
    RESERVES: 0.25, OIL_PRICE: 0.20, USDRUB: 0.20,
    GOV_DEBT: 0.15, CPI: 0.10, IND_PROD: 0.10,
  };
  let idx = 0;
  for (const s of signals) {
    const w = strategic[s.indicatorId] || 0.05;
    idx += w * (s.score / 100);
  }
  return Math.min(100, Math.round(idx * 100));
}

function computeWeibullModel(signals: IndicatorSignal[]): { probability: number; expectedTimeMonths: number } {
  const accelerators = ['CPI', 'CPI_ALT', 'USDRUB', 'OFZ_YIELD', 'BUDGET_DEF'];
  let riskSum = 0;
  for (const s of signals) {
    const beta = accelerators.includes(s.indicatorId) ? 0.15 : 0.05;
    riskSum += beta * (s.score / 100);
  }
  const lambda = Math.exp(3 - riskSum);
  const p = 1.5;
  const gamma = 0.903;
  const prob12 = 1 - Math.exp(-Math.pow(12 / lambda, p));
  const probability = Math.round(Math.min(95, prob12 * 100));
  const expectedTimeMonths = Math.round(lambda * gamma);
  return { probability, expectedTimeMonths };
}

function matchGovernmentActions(signals: IndicatorSignal[], overallProb: number): GovernmentAction[] {
  const highSignals = signals.filter(s => s.severity === 'critical' || s.severity === 'high');
  const hasInflation = highSignals.some(s => s.indicatorId === 'CPI');
  const hasCurrency = highSignals.some(s => s.indicatorId === 'USDRUB');
  const hasFiscal = highSignals.some(s => s.indicatorId === 'BUDGET_DEF' || s.indicatorId === 'GOV_DEBT');
  const hasReserves = highSignals.some(s => s.indicatorId === 'RESERVES');
  const hasOilShock = highSignals.some(s => s.indicatorId === 'OIL_PRICE');

  const actions: GovernmentAction[] = [
    {
      id: 'rate-hike',
      name: 'Повышение ключевой ставки ЦБ',
      probability: hasInflation ? Math.min(95, 50 + overallProb * 0.3) : Math.min(30, overallProb * 0.3),
      timeframe: '1–3 месяца',
      historicalPrecedent: '2014: повышение до 17%, 2022: повышение до 20%',
      category: 'monetary',
    },
    {
      id: 'price-controls',
      name: 'Административный контроль цен на социально значимые товары',
      probability: hasInflation ? Math.min(80, 30 + overallProb * 0.3) : Math.min(20, overallProb * 0.2),
      timeframe: '3–6 месяцев',
      historicalPrecedent: '2021: регулирование цен на сахар и масло, 2023: яйца',
      category: 'regulatory',
    },
    {
      id: 'capital-controls',
      name: 'Ужесточение валютного контроля и обязательная продажа валютной выручки',
      probability: hasCurrency ? Math.min(90, 40 + overallProb * 0.3) : Math.min(25, overallProb * 0.2),
      timeframe: '1–4 недели',
      historicalPrecedent: '2022: обязательная продажа 80% валютной выручки экспортёров',
      category: 'capital_controls',
    },
    {
      id: 'fx-intervention',
      name: 'Валютные интервенции ЦБ (продажа юаня/золота)',
      probability: hasCurrency ? Math.min(85, 35 + overallProb * 0.3) : Math.min(20, overallProb * 0.2),
      timeframe: 'немедленно',
      historicalPrecedent: '2014–2015: интервенции на $100+ млрд, 2023: юань',
      category: 'monetary',
    },
    {
      id: 'budget-cuts',
      name: 'Секвестр бюджета: сокращение непроцентных расходов',
      probability: hasFiscal ? Math.min(75, 25 + overallProb * 0.3) : Math.min(30, overallProb * 0.3),
      timeframe: '3–9 месяцев',
      historicalPrecedent: '2015: сокращение расходов на 10%, 2023: оптимизация ФАИП',
      category: 'fiscal',
    },
    {
      id: 'tax-hike',
      name: 'Повышение налогов (НДФЛ, налог на прибыль, НДПИ)',
      probability: hasFiscal ? Math.min(85, 30 + overallProb * 0.4) : Math.min(25, overallProb * 0.3),
      timeframe: '6–12 месяцев',
      historicalPrecedent: '2021: НДФЛ 15% с доходов >5 млн, 2024: прогрессивная шкала',
      category: 'fiscal',
    },
    {
      id: 'reserve-drawdown',
      name: 'Использование ФНБ для финансирования дефицита',
      probability: hasReserves ? Math.min(90, 30 + overallProb * 0.4) : Math.min(35, overallProb * 0.3),
      timeframe: '1–6 месяцев',
      historicalPrecedent: '2022–2024: использование средств ФНБ на ~3 трлн руб/год',
      category: 'fiscal',
    },
    {
      id: 'opec-deal',
      name: 'Координация с ОПЕК+ для поддержания цен на нефть',
      probability: hasOilShock && overallProb > 30 ? Math.min(80, 40 + overallProb * 0.2) : Math.min(25, overallProb * 0.2),
      timeframe: '1–3 месяца',
      historicalPrecedent: '2020: сделка ОПЕК+ 9.7 млн б/с, 2023: добровольное сокращение',
      category: 'other',
    },
    {
      id: 'social-spending',
      name: 'Увеличение социальных выплат для компенсации инфляции',
      probability: Math.min(90, 20 + overallProb * 0.5),
      timeframe: '2–6 месяцев',
      historicalPrecedent: '2022: индексация пенсий, выплаты на детей, 2024: соцконтракты',
      category: 'social',
    },
    {
      id: 'import-substitution',
      name: 'Форсированное импортозамещение и промышленные субсидии',
      probability: Math.min(75, 15 + overallProb * 0.4),
      timeframe: '6–18 месяцев',
      historicalPrecedent: '2015–2024: политика импортозамещения в сельском хозяйстве и ОПК',
      category: 'regulatory',
    },
    {
      id: 'debt-restructuring',
      name: 'Реструктуризация/рефинансирование государственного долга',
      probability: hasFiscal && overallProb > 40 ? Math.min(70, 20 + overallProb * 0.3) : Math.min(15, overallProb * 0.15),
      timeframe: '3–12 месяцев',
      historicalPrecedent: '1998: реструктуризация ГКО, 2024: замещение еврооблигаций',
      category: 'fiscal',
    },
    {
      id: 'bank-bailout',
      name: 'Докапитализация банков через АСВ и ОФЗ',
      probability: (hasCurrency || hasInflation) ? Math.min(80, 25 + overallProb * 0.35) : Math.min(20, overallProb * 0.2),
      timeframe: '1–6 месяцев',
      historicalPrecedent: '2008: субординированные кредиты банкам, 2014: докапитализация через ОФЗ',
      category: 'monetary',
    },
    {
      id: 'gold-purchases',
      name: 'Увеличение закупок золота в резервы',
      probability: Math.min(70, 10 + overallProb * 0.4),
      timeframe: '1–3 месяца',
      historicalPrecedent: '2022–2025: активная скупка золота ЦБ, отмена НДС на слитки',
      category: 'monetary',
    },
    {
      id: 'forced-lending',
      name: 'Государственные программы льготного кредитования (ипотека, автокредиты)',
      probability: Math.min(85, 15 + overallProb * 0.45),
      timeframe: '2–4 месяца',
      historicalPrecedent: '2022: льготная ипотека 7%, 2024: семейная ипотека 6%',
      category: 'social',
    },
    {
      id: 'military-spending',
      name: 'Рост оборонных расходов для стимулирования промышленности',
      probability: Math.min(90, 10 + overallProb * 0.55),
      timeframe: 'постоянно',
      historicalPrecedent: '2023–2026: рост оборонного бюджета до 6–8% ВВП',
      category: 'fiscal',
    },
  ];

  return actions.sort((a, b) => b.probability - a.probability);
}

export class ForecastService {
  async computeForecast(): Promise<CrisisForecast> {
    const now = new Date().toISOString();

    const allIndicators = await dataService.getAllIndicators();
    if (allIndicators.length === 0) {
      return {
        overallProbability: 0,
        confidenceInterval: [0, 0],
        models: [],
        signals: [],
        actions: [],
        timestamp: now,
        dataFreshness: 'нет данных',
      };
    }

    const signals: IndicatorSignal[] = [];
    for (const cfg of THRESHOLDS) {
      const records = await dataService.getIndicator(cfg.indicatorId);
      const value = getLatestValue(records);
      if (value === null) continue;

      let compareValue = value;
      if (cfg.indicatorId === 'M2' || cfg.indicatorId === 'IND_PROD') {
        const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
        const latest = sorted[0];
        const yearAgo = sorted.find(r => {
          const d = new Date(r.date);
          const dLatest = new Date(latest.date);
          return d.getFullYear() === dLatest.getFullYear() - 1;
        });
        if (yearAgo && yearAgo.value > 0) {
          compareValue = ((value - yearAgo.value) / yearAgo.value) * 100;
        }
      }

      const score = scoreDeviation(compareValue, cfg);
      signals.push({
        indicatorId: cfg.indicatorId,
        name: INDICATOR_NAMES[cfg.indicatorId] || cfg.indicatorId,
        value: compareValue,
        displayValue: cfg.indicatorId === 'M2' || cfg.indicatorId === 'IND_PROD' ? value : undefined,
        threshold: cfg.warnAbove ?? cfg.warnBelow ?? 0,
        direction: cfg.warnAbove !== undefined ? 'above' : 'below',
        weight: 0.1,
        score,
        severity: severityLabel(score),
      });
    }

    const logitProb = computeLogitModel(signals);
    const wsProb = computeWarningScore(signals);
    const esProb = computeESIndex(signals);
    const weibullResult = computeWeibullModel(signals);

    const models: ModelResult[] = [
      { modelName: 'Logit (ECB/Fed)', modelId: 'logit', probability: logitProb, description: 'Логистическая регрессия по ключевым макропоказателям' },
      { modelName: 'Warning Score (Kaminsky-Reinhart)', modelId: 'warningScore', probability: wsProb, description: 'Композитный индекс на основе отклонений от порогов' },
      { modelName: 'Economic Security Index (Mityakov)', modelId: 'esIndex', probability: esProb, description: 'Индекс экономической безопасности с акцентом на внешние шоки' },
      { modelName: 'Weibull AFT (Survival)', modelId: 'weibull', probability: weibullResult.probability, expectedTimeMonths: weibullResult.expectedTimeMonths, description: 'Модель времени до кризиса на основе факторов риска' },
    ];

    const overallProbability = Math.round(
      models.reduce((sum, m) => sum + m.probability * (MODEL_WEIGHTS[m.modelId as keyof typeof MODEL_WEIGHTS] || 0.25), 0)
    );

    const probs = models.map(m => m.probability).sort((a, b) => a - b);
    const ci: [number, number] = [
      Math.max(0, Math.round(probs[0])),
      Math.min(100, Math.round(probs[probs.length - 1])),
    ];

    const actions = matchGovernmentActions(signals, overallProbability);

    const latestDates = await Promise.all(
      THRESHOLDS.map(async (cfg) => {
        const records = await dataService.getIndicator(cfg.indicatorId);
        if (records.length === 0) return null;
        return [...records].sort((a, b) => b.date.localeCompare(a.date))[0].date;
      })
    );
    const validDates = latestDates.filter(Boolean) as string[];
    const dataFreshness = validDates.length > 0
      ? validDates.sort()[validDates.length - 1]
      : 'нет данных';

    return {
      overallProbability,
      confidenceInterval: ci,
      models,
      signals,
      actions,
      timestamp: now,
      dataFreshness,
    };
  }
}

export const forecastService = new ForecastService();
