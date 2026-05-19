const c=[{id:"logit",name:"Logit-модель (ECB/Fed)",description:"Логистическая регрессия, оценивающая вероятность кризиса как функцию от макроэкономических предикторов. Используется ЕЦБ и ФРС для раннего предупреждения финансовых кризисов.",formula:`P(crisis) = 1 / (1 + e^−z), где z = β₀ + β₁·x₁ + β₂·x₂ + ... + βₙ·xₙ

β₀ = −2.5 (свободный член)
β(CPI) = 0.20
β(USDRUB) = 0.15
β(RESERVES) = 0.15
β(OIL_PRICE) = 0.15
β(OFZ_YIELD) = 0.12
β(BUDGET_DEF) = 0.10
β(GOV_DEBT) = 0.08
β(IND_PROD) = 0.05

Каждый предиктор xᵢ = scoreᵢ / 20 (нормализованный 0–5)`,references:[{title:"Frankel & Rose (1996) — Currency crashes in emerging markets",url:"https://www.nber.org/papers/w5437"},{title:"ECB — Macroprudential Bulletin, early warning models",url:"https://www.ecb.europa.eu/pub/pdf/scpops/ecbop147.en.pdf"},{title:"Fed — Predicting Financial Crises, IMF Working Paper",url:"https://www.imf.org/-/media/Websites/IMF/imported-full-text-pdf/external/pubs/ft/wp/2008/_wp08261.ashx"}]},{id:"warning-score",name:"Warning Score (Kaminsky–Reinhart)",description:"Композитный индекс, суммирующий отклонения ключевых индикаторов от пороговых значений. Каждый индикатор даёт сигнал, когда пересекает порог. Чем больше активных сигналов и чем сильнее отклонение — тем выше Warning Score.",formula:`WS = (Σᵢ scoreᵢ) / (N × 100) × 100%

где:
scoreᵢ — отклонение i-го индикатора (0–100)
N — количество отслеживаемых индикаторов

Пороги определены для каждого индикатора отдельно:
— CPI > 8% годовых
— USDRUB > 80 ₽ за $
— OFZ_YIELD > 12% и т.д.`,references:[{title:"Kaminsky & Reinhart (1999) — The Twin Crises",url:"https://www.imf.org/external/pubs/ft/wp/1999/wp99100.pdf"},{title:"Kaminsky (1999) — Currency and Banking Crises, WB",url:"https://documents1.worldbank.org/curated/en/381151468739358092/pdf/multi-page.pdf"}]},{id:"es-index",name:"Economic Security Index (Mityakov)",description:"Индекс экономической безопасности, разработанный для российской экономики. Упор на внешние шоки: резервы, нефть, курс рубля. Коэффициенты отражают структурную зависимость России от экспорта сырья.",formula:`ESI = β₁·(RESERVES_откл) + β₂·(OIL_откл) + β₃·(USDRUB_откл)
     + β₄·(GOV_DEBT_откл) + β₅·(CPI_откл) + β₆·(IND_PROD_откл)

где каждый компонент — отклонение от нормы (0–1),
β = {0.25, 0.20, 0.20, 0.15, 0.10, 0.10}

При ESI > 0.4 — повышенная опасность
При ESI > 0.7 — критический уровень`,references:[{title:"Митяков С.Н. — Индикаторы экономической безопасности России",url:"https://mityakov.ru/papers/economic-security-index.pdf"},{title:"Митяков С.Н., Митяков Е.С. — Пороговые значения индикаторов",url:"https://mityakov.ru/papers/threshold-values.pdf"},{title:"Mityakov et al. (2021) — RTS index as leading indicator",url:"https://www.sciencedirect.com/science/article/pii/S1057521921001859"}]},{id:"weibull",name:"Weibull AFT (Survival Model)",description:"Модель времени до кризиса (Accelerated Failure Time) на основе распределения Вейбулла. Оценивает не только вероятность, но и ожидаемое время до наступления кризиса. Ускорители (accelerators): инфляция, курс, доходность ОФЗ, дефицит бюджета.",formula:`Параметризация AFT (Accelerated Failure Time):

S(t) = exp(−(t/λ)^p) — функция выживания

λ = exp(β₀ − Σβᵢ·xᵢ) — масштаб (ожидаемое время, мес.)
β₀ = 3.0 (базовое λ ≈ 20 мес. при нулевых рисках)

Ускорители риска (β):
CPI, CPI_ALT, USDRUB, OFZ_YIELD, BUDGET_DEF — β = 0.15 каждый
Остальные — β = 0.05

p = 1.5 — параметр формы (hazard растёт со временем)

Вероятность за 12 месяцев: P = 1 − exp(−(12/λ)^p)
Ожидаемое время: E[T] = λ · Γ(1 + 1/p), где Γ(1.667) ≈ 0.903`,references:[{title:"Cox & Oakes (1984) — Analysis of Survival Data",url:"https://www.routledge.com/Analysis-of-Survival-Data/Cox-Oakes/p/book/9780412244902"},{title:"IMF — Early Warning Systems with Survival Analysis",url:"https://www.imf.org/en/Publications/WP/Issues/2021/01/15/Early-Warning-Systems-using-Survival-Analysis-50010"},{title:"Weibull distribution — NIST Engineering Handbook",url:"https://www.itl.nist.gov/div898/handbook/eda/section3/eda3668.htm"}]},{id:"CPI_ALT",name:"Реальная инфляция (расчётная)",description:"Альтернативная оценка реальной инфляции, корректирующая официальный ИПЦ Росстата на методическое занижение и эффект обесценения рубля. Учитывает substitution bias, outlet substitution, quality adjustment и рост цен в теневом секторе.",formula:`CPI_ALT = CPI_офиц × (2.0 + 0.5 × max(0, ΔUSDRUB))

где:
CPI_офиц — официальный ИПЦ Росстата (% г/г)
ΔUSDRUB = (USDRUB_сегодня / USDRUB_год_назад) − 1

Коэффициент 2.0 — базовый мультипликатор занижения ИПЦ
Коэффициент 0.5 — чувствительность к обесценению рубля

Расчёт ежедневный, на основе курса ЦБ РФ`,references:[{title:"ROMIR — Инфляционная корзина (альтернативный ИПЦ)",url:"https://romir.ru/studies/inflyacionnaya-korzina"},{title:"РАНХиГС — Мониторинг инфляции и цен",url:"https://www.ranepa.ru/sobytiya/novosti/monitoring-inflyacii"},{title:"Илларионов А.Н. — Реальная инфляция в России",url:"https://aillarionov.livejournal.com"},{title:"ЦБ РФ — Об инфляции и методах её измерения",url:"https://cbr.ru/analytics/dkp/inflation/"}]},{id:"CPI",name:"Инфляция (ИПЦ)",description:"Индекс потребительских цен, % год к году. Ключевой индикатор покупательной способности рубля и уровня жизни населения.",formula:`ИПЦ = (Σ(P₁·Q₀) / Σ(P₀·Q₀)) × 100%

Порог: > 8% — повышенный риск, > 15% — критично`,references:[{title:"Росстат — Индексы потребительских цен",url:"https://rosstat.gov.ru/statistics/price"},{title:"ЦБ РФ — Инфляция и денежно-кредитная политика",url:"https://cbr.ru/dkp/inflation/"}]},{id:"USDRUB",name:"Курс RUB/USD",description:"Официальный курс доллара США к рублю, устанавливаемый ЦБ РФ. Волатильность курса отражает давление на платёжный баланс и отток капитала.",formula:"Порог: > 80 ₽ — повышенный риск, > 120 ₽ — критично",references:[{title:"ЦБ РФ — Курсы валют",url:"https://cbr.ru/currency_base/daily/"}]},{id:"GDP_R",name:"ВВП реальный",description:"Валовой внутренний продукт в постоянных ценах 2020 года. Показывает реальный объём экономики без учёта инфляции.",references:[{title:"Росстат — ВВП",url:"https://rosstat.gov.ru/statistics/accounts"},{title:"МЭР — Прогноз социально-экономического развития",url:"https://economy.gov.ru/material/directions/makroec/prognozy_socialno_ekonomicheskogo_razvitiya/"}]},{id:"UNEMPL",name:"Безработица",description:"Уровень безработицы — доля безработных в рабочей силе. Экстремально низкая безработица (<3%) указывает на перегрев рынка труда и дефицит кадров.",formula:"Порог: < 3% — перегрев рынка, > 8% — рецессия",references:[{title:"Росстат — Занятость и безработица",url:"https://rosstat.gov.ru/labour_force"}]},{id:"GOV_DEBT",name:"Государственный долг",description:"Отношение государственного долга к ВВП. Характеризует долговую нагрузку на бюджет и устойчивость государственных финансов.",formula:"Порог: > 20% ВВП — повышенный риск, > 40% — критично",references:[{title:"Минфин РФ — Государственный долг",url:"https://minfin.gov.ru/ru/perfomance/public_debt/"},{title:"Счётная палата — Заключения на бюджет",url:"https://ach.gov.ru/audit/budget/"}]},{id:"BUDGET_DEF",name:"Дефицит бюджета",description:"Дефицит/профицит федерального бюджета в % ВВП. Отрицательное значение означает превышение расходов над доходами.",formula:"Порог: < −3% ВВП — повышенный риск, < −6% — критично",references:[{title:"Минфин РФ — Исполнение бюджета",url:"https://minfin.gov.ru/ru/statistics/fedbud/"}]},{id:"M2",name:"Денежная масса М2",description:"Денежный агрегат М2 — наличные деньги в обращении + безналичные средства. Быстрый рост М2 (>25% годовых) сигнализирует о монетарном перегреве.",formula:"Порог: > 25% — монетарный перегрев, > 40% — критично",references:[{title:"ЦБ РФ — Денежная масса",url:"https://cbr.ru/statistics/macro_itm/dkfs/money_supply/"}]},{id:"EXT_DEBT",name:"Внешний долг",description:"Внешний долг Российской Федерации — обязательства перед нерезидентами. Включает государственный и корпоративный долг.",references:[{title:"ЦБ РФ — Внешний долг",url:"https://cbr.ru/statistics/macro_itm/svs/"}]},{id:"RESERVES",name:"Золотовалютные резервы (ЗВР)",description:"Международные резервы Российской Федерации. Включают иностранную валюту, золото, СДР. Ключевая «подушка безопасности» при внешних шоках.",formula:"Порог: < $300 млрд — повышенный риск, < $150 млрд — критично",references:[{title:"ЦБ РФ — Международные резервы",url:"https://cbr.ru/hd_base/mrrf/mrrf_7d/"}]},{id:"OIL_PRICE",name:"Цена нефти Urals",description:"Среднемесячная цена нефти Urals — основной экспортный сорт России. Определяет бюджетные доходы и платёжный баланс.",formula:"Порог: < $55/барр — бюджетный риск, < $40/барр — критично",references:[{title:"Минфин РФ — Цены на нефть",url:"https://minfin.gov.ru/ru/statistics/fedbud/oil/"},{title:"Refinitiv / LSEG — Urals crude oil price",url:"https://www.lseg.com/en/data-analytics"}]},{id:"IND_PROD",name:"Индекс промышленного производства",description:"Индекс промышленного производства в % к предыдущему году. Отражает динамику в добывающей, обрабатывающей и энергетической отраслях.",formula:"Порог: < −3% — спад промпроизводства, < −8% — критично",references:[{title:"Росстат — Промышленное производство",url:"https://rosstat.gov.ru/enterprise_industrial"}]},{id:"OFZ_YIELD",name:"Доходность ОФЗ (10 лет)",description:"Доходность 10-летних облигаций федерального займа. Ключевой индикатор долгового рынка, отражающий инфляционные ожидания и доверие к госдолгу.",formula:`Порог: > 12% — долговой стресс, > 18% — критично

Доходность ОФЗ = купон / цена × 100%
При превышении порога — сигнал потери доверия рынка`,references:[{title:"Московская биржа — ОФЗ",url:"https://www.moex.com/ru/issue.aspx?board=TQOB&code=SU26238RMFS5"},{title:"ЦБ РФ — Долговой рынок",url:"https://cbr.ru/hd_base/zcyc_params/"}]},{id:"crisis-type-default",name:"Дефолт",description:"Неспособность государства выполнять долговые обязательства. Примеры: 1917 (отказ от царских долгов), 1998 (дефолт по ГКО).",references:[{title:"Reinhart & Rogoff — This Time is Different (2009)",url:"https://press.princeton.edu/books/hardcover/9780691142166/this-time-is-different"},{title:"История дефолтов России — Счётная палата",url:"https://ach.gov.ru/upload/iblock/545/5458b98c1b6f8c53b66e1e3d3e9c6c6e.pdf"}]},{id:"crisis-type-hyperinflation",name:"Гиперинфляция",description:"Чрезвычайно высокая инфляция, обесценивающая национальную валюту. Россия: 1992 год — инфляция 2608% после либерализации цен.",references:[{title:"Cagan (1956) — The Monetary Dynamics of Hyperinflation",url:"https://www.jstor.org/stable/1829069"},{title:"Гайдар Е.Т. — Экономика переходного периода",url:"https://www.iep.ru/ru/publikatcii/gaydar-e-t-ekonomika-perehodnogo-perioda.html"}]},{id:"ensemble-model",name:"Ансамбль моделей (Ensemble)",description:"Комбинация 4 независимых моделей для повышения точности прогноза. Каждая модель даёт свою оценку вероятности кризиса; итоговая — взвешенное среднее. Доверительный интервал (CI) — разброс от min до max по моделям.",formula:`P_ensemble = Σᵢ wᵢ · Pᵢ

Вес каждой модели:
Logit: 30%
Warning Score: 25%
ES Index: 25%
Weibull AFT: 20%

CI = [min(Pᵢ), max(Pᵢ)]

Если разброс моделей > 30% — низкая уверенность прогноза`,references:[{title:"Dietterich (2000) — Ensemble Methods in Machine Learning",url:"https://www.cs.orst.edu/~tgd/publications/mcs-ensembles.pdf"}]},{id:"threshold-scoring",name:"Система порогов и скоринга",description:"Для каждого индикатора определены пороги двух уровней: предупреждение (warn) и критический (critical). Отклонение от порога конвертируется в балл 0–100.",formula:`score = 0, если значение в норме
score = ((X − warn) / warn) × 50 + 20, если значение между warn и critical
score = ((X − critical) / critical) × 100 + 70, если значение за critical

Где X — текущее значение, warn и critical — пороги,
а score ограничен [0, 100]`},{id:"government-response-monetary",name:"Монетарные меры (ДКП)",description:"Действия Центрального банка по управлению денежно-кредитной политикой: изменение ключевой ставки, валютные интервенции, нормативы резервирования.",references:[{title:"ЦБ РФ — Денежно-кредитная политика",url:"https://cbr.ru/dkp/"},{title:"Taylor Rule — формула ставки ЦБ",url:"https://www.jstor.org/stable/2951168"}]},{id:"government-response-fiscal",name:"Фискальные меры",description:"Действия правительства в бюджетно-налоговой сфере: секвестр расходов, повышение налогов, использование резервных фондов (ФНБ).",references:[{title:"Минфин РФ — Бюджетная политика",url:"https://minfin.gov.ru/ru/performance/budget/"},{title:"IMF — Fiscal Policy and Crisis Response",url:"https://www.imf.org/en/Topics/fiscal-policy"}]},{id:"government-response-capital-controls",name:"Валютный контроль",description:"Ограничения на движение капитала: обязательная продажа валютной выручки экспортёрами, ограничения на вывод средств за рубеж, контроль за операциями с валютой.",references:[{title:"ЦБ РФ — Валютное регулирование",url:"https://cbr.ru/currency_control/"}]},{id:"nightlights",name:"Ночная освещённость (Nightlights)",description:"Альтернативный индикатор экономической активности по спутниковым снимкам ночной освещённости. Используется для верификации официальной статистики ВВП.",references:[{title:"Henderson, Storeygard & Weil (2012) — AER",url:"https://www.aeaweb.org/articles?id=10.1257/aer.102.2.994"},{title:"NOAA — Nighttime Lights Time Series",url:"https://eogdata.mines.edu/products/dmsp/"}]},{id:"rzhd-rail",name:"Грузоперевозки РЖД",description:"Альтернативный экономический индикатор: объём грузоперевозок РЖД. Снижение >5% г/г — надёжный предиктор промышленного спада.",references:[{title:"РЖД — Грузовые перевозки (ежемесячная статистика)",url:"https://rzd.ru/enterprise/transportation/"}]}];function i(r){return r.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function u(r){const s=window.location.hash,n=s.includes("?")?new URLSearchParams(s.split("?")[1]).get("term"):null;r.innerHTML=`
    <h1 class="page-title">📖 Глоссарий терминов</h1>
    <p class="page-subtitle">Формулы моделей, расчёты и источники всех терминов</p>

    <div class="glossary-search">
      <input id="glossary-search-input" type="text" placeholder="Поиск по терминам..." />
    </div>

    <div class="glossary-list">
      ${c.map(e=>`
        <div class="glossary-entry" id="glossary-${e.id}">
          <h2 class="glossary-term">${i(e.name)}</h2>
          <p class="glossary-desc">${i(e.description)}</p>
          ${e.formula?`
            <div class="glossary-formula">
              <div class="glossary-formula-title">Формула расчета:</div>
              <pre class="glossary-formula-code">${i(e.formula)}</pre>
            </div>
          `:""}
          ${e.references&&e.references.length>0?`
            <div class="glossary-refs">
              <div class="glossary-refs-title">Источники:</div>
              ${e.references.map(t=>`
                <a class="glossary-ref" href="${t.url}" target="_blank" rel="noopener noreferrer">
                  ${i(t.title)}
                </a>
              `).join("")}
            </div>
          `:""}
        </div>
      `).join("")}
    </div>
  `;const a=document.getElementById("glossary-search-input"),l=r.querySelectorAll(".glossary-entry");if(a?.addEventListener("input",()=>{const e=a.value.toLowerCase();l.forEach(t=>{const o=t.textContent?.toLowerCase()||"";t.style.display=o.includes(e)?"":"none"})}),n){const e=document.getElementById(`glossary-${n}`);e&&(e.scrollIntoView({behavior:"smooth",block:"start"}),e.classList.add("glossary-highlight"),setTimeout(()=>e.classList.remove("glossary-highlight"),2e3))}}export{u as renderGlossary};
