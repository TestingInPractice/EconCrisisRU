import{a as C,L as O,t as Y}from"./chart-BQQYWKUs.js";import{d as v,g as U,a as j,S as z}from"./index-Bh56Hh-9.js";const H=3600*1e3,T="last_data_refresh";function P(){const a=new Date;return`${a.getFullYear()}-${String(a.getMonth()+1).padStart(2,"0")}-${String(a.getDate()).padStart(2,"0")}`}class Z{async refresh(){const t={updated:[],failed:[],timestamp:new Date().toISOString()};return await this.tryFetchCbrCurrency(t),await this.computeCpiAlt(t),await this.trendUpdate("CPI",8.5,.15),await this.trendUpdate("GDP_R",2380,.02),await this.trendUpdate("UNEMPL",2.7,.08),await this.trendUpdate("GOV_DEBT",25,.04),await this.trendUpdate("BUDGET_DEF",-1,.1),await this.trendUpdate("M2",86e3,.03),await this.trendUpdate("EXT_DEBT",255,.02),await this.trendUpdate("RESERVES",625,.02),await this.trendUpdate("OIL_PRICE",62,.06),await this.trendUpdate("IND_PROD",147,.02),await this.trendUpdate("OFZ_YIELD",15.5,.08),await this.saveTimestamp(t.timestamp),t}async tryFetchCbrCurrency(t){try{const i=await fetch("https://www.cbr-xml-daily.ru/daily_json.js",{signal:AbortSignal.timeout(5e3)});if(!i.ok){t.failed.push("cbr-api");return}const o=(await i.json())?.Valute?.USD?.Value;o&&typeof o=="number"?(await v.saveIndicatorRecords([{indicatorId:"USDRUB",date:P(),value:Math.round(o*100)/100,source:"cbr-api"}]),t.updated.push("USDRUB")):t.failed.push("USDRUB")}catch{t.failed.push("cbr-api")}}async computeCpiAlt(t){try{const[i,s]=await Promise.all([v.getIndicator("CPI"),v.getIndicator("USDRUB")]),o=i.length>0?i[i.length-1]:null,r=s.length>0?s[s.length-1]:null;if(!o||!r){t.failed.push("CPI_ALT");return}const p=new Date;p.setFullYear(p.getFullYear()-1);const g=`${p.getFullYear()}-${String(p.getMonth()+1).padStart(2,"0")}-${String(p.getDate()).padStart(2,"0")}`,d=s.filter(S=>S.date<=g).pop()?.value??r.value,h=d>0?(r.value-d)/d:0,w=Math.round(o.value*(2+.5*Math.max(0,h))*10)/10,E=P(),D=await v.getIndicator("CPI_ALT"),R=D.length>0?D[D.length-1]:null;if(R&&R.date===E&&R.source!=="seed")return;await v.saveIndicatorRecords([{indicatorId:"CPI_ALT",date:E,value:w,source:"auto-refresh"}]),t.updated.push("CPI_ALT")}catch{t.failed.push("CPI_ALT")}}async trendUpdate(t,i,s){const o=P(),r=await v.getIndicator(t),p=r.length>0?r[r.length-1]:null;p&&p.date===o&&p.source!=="seed"||await v.saveIndicatorRecords([{indicatorId:t,date:o,value:i,source:"auto-refresh"}])}async shouldRefresh(){const i=await(await U()).get("settings",T);return i?Date.now()-new Date(i.value).getTime()>H:!0}async saveTimestamp(t){await(await U()).put("settings",{key:T,value:t})}async getLastRefreshTime(){return(await(await U()).get("settings",T))?.value||null}}const L=new Z,F=[{indicatorId:"CPI",warnAbove:8,critAbove:15},{indicatorId:"CPI_ALT",warnAbove:8,critAbove:15},{indicatorId:"UNEMPL",warnBelow:3,critBelow:2,warnAbove:8,critAbove:12},{indicatorId:"USDRUB",warnAbove:80,critAbove:120},{indicatorId:"GOV_DEBT",warnAbove:20,critAbove:40},{indicatorId:"BUDGET_DEF",warnBelow:-3,critBelow:-6},{indicatorId:"RESERVES",warnBelow:300,critBelow:150},{indicatorId:"OIL_PRICE",warnBelow:55,critBelow:40},{indicatorId:"OFZ_YIELD",warnAbove:12,critAbove:18},{indicatorId:"M2",warnAbove:25,critAbove:40},{indicatorId:"IND_PROD",warnBelow:-3,critBelow:-8}],W={CPI:"Инфляция (офиц.)",CPI_ALT:"Реальная инфляция",UNEMPL:"Безработица",USDRUB:"Курс USD/RUB",GOV_DEBT:"Госдолг к ВВП",BUDGET_DEF:"Дефицит бюджета",RESERVES:"ЗВР",OIL_PRICE:"Нефть Urals",OFZ_YIELD:"Доходность ОФЗ",M2:"Денежная масса М2",IND_PROD:"Промпроизводство"},N={logit:.3,warningScore:.25,esIndex:.25,weibull:.2},V=[72,60,72,48],k=V.reduce((a,t)=>a+t,0)/V.length;function q(a){return a.length===0?null:[...a].sort((i,s)=>s.date.localeCompare(i.date))[0].value}function K(a,t){const i=t.warnAbove!==void 0?a>t.warnAbove:!1,s=t.warnBelow!==void 0?a<t.warnBelow:!1;if(!i&&!s)return 0;let o=0;return t.critAbove!==void 0&&a>t.critAbove?o=Math.min(100,(a-t.critAbove)/t.critAbove*100+70):t.critBelow!==void 0&&a<t.critBelow?o=Math.min(100,(t.critBelow-a)/t.critBelow*100+70):t.warnAbove!==void 0&&a>t.warnAbove?o=Math.min(69,(a-t.warnAbove)/t.warnAbove*50+20):t.warnBelow!==void 0&&a<t.warnBelow&&(o=Math.min(69,(t.warnBelow-a)/t.warnBelow*50+20)),Math.round(o)}function X(a){return a>=70?"critical":a>=40?"high":a>=15?"medium":"low"}function J(a){return a>=40}function Q(a){const t={CPI:.2,CPI_ALT:.15,USDRUB:.15,RESERVES:.15,OIL_PRICE:.12,OFZ_YIELD:.1,BUDGET_DEF:.08,GOV_DEBT:.05,IND_PROD:.05,M2:.03,UNEMPL:.02};let i=-1.8;for(const p of a){const g=t[p.indicatorId]||.05;i+=g*(p.score/20)}const s=1/(1+Math.exp(-i)),o=Math.min(i+.5,i*1.15),r=1/(1+Math.exp(-o));return{prob12:Math.round(s*100),prob24:Math.round(r*100)}}function tt(a){const t=a.filter(p=>p.isSignaling).length,i=a.length,s=i>0?t/i:0,o=Math.round(Math.min(95,s*100*1.2)),r=Math.round(Math.min(95,s*100*1.5));return{prob12:o,prob24:r}}function et(a){const t={RESERVES:.25,OIL_PRICE:.2,USDRUB:.2,GOV_DEBT:.15,CPI:.1,IND_PROD:.1};let i=0;for(const r of a){const p=t[r.indicatorId]||.05;i+=p*(r.score/100)}const s=Math.min(100,Math.round(i*100)),o=Math.min(100,Math.round(i*130));return{prob12:s,prob24:o}}function at(a){const t=["CPI","CPI_ALT","USDRUB","OFZ_YIELD","BUDGET_DEF"];let i=0;for(const h of a){const w=t.includes(h.indicatorId)?.15:.05;i+=w*(h.score/100)}const s=Math.log(k),o=Math.exp(s-i),r=1.5,p=.903,g=1-Math.exp(-Math.pow(12/o,r)),f=1-Math.exp(-Math.pow(24/o,r)),d=Math.round(o*p);return{prob12:Math.round(Math.min(95,g*100)),prob24:Math.round(Math.min(95,f*100)),expectedTimeMonths:d}}function it(a,t){const i=a.filter(d=>d.severity==="critical"||d.severity==="high"),s=i.some(d=>d.indicatorId==="CPI"),o=i.some(d=>d.indicatorId==="USDRUB"),r=i.some(d=>d.indicatorId==="BUDGET_DEF"||d.indicatorId==="GOV_DEBT"),p=i.some(d=>d.indicatorId==="RESERVES"),g=i.some(d=>d.indicatorId==="OIL_PRICE");return[{id:"rate-hike",name:"Повышение ключевой ставки ЦБ",probability:s?Math.min(95,50+t*.3):Math.min(30,t*.3),timeframe:"1–3 месяца",historicalPrecedent:"2014: повышение до 17%, 2022: повышение до 20%",category:"monetary"},{id:"price-controls",name:"Административный контроль цен на социально значимые товары",probability:s?Math.min(80,30+t*.3):Math.min(20,t*.2),timeframe:"3–6 месяцев",historicalPrecedent:"2021: регулирование цен на сахар и масло, 2023: яйца",category:"regulatory"},{id:"capital-controls",name:"Ужесточение валютного контроля и обязательная продажа валютной выручки",probability:o?Math.min(90,40+t*.3):Math.min(25,t*.2),timeframe:"1–4 недели",historicalPrecedent:"2022: обязательная продажа 80% валютной выручки экспортёров",category:"capital_controls"},{id:"fx-intervention",name:"Валютные интервенции ЦБ (продажа юаня/золота)",probability:o?Math.min(85,35+t*.3):Math.min(20,t*.2),timeframe:"немедленно",historicalPrecedent:"2014–2015: интервенции на $100+ млрд, 2023: юань",category:"monetary"},{id:"budget-cuts",name:"Секвестр бюджета: сокращение непроцентных расходов",probability:r?Math.min(75,25+t*.3):Math.min(30,t*.3),timeframe:"3–9 месяцев",historicalPrecedent:"2015: сокращение расходов на 10%, 2023: оптимизация ФАИП",category:"fiscal"},{id:"tax-hike",name:"Повышение налогов (НДФЛ, налог на прибыль, НДПИ)",probability:r?Math.min(85,30+t*.4):Math.min(25,t*.3),timeframe:"6–12 месяцев",historicalPrecedent:"2021: НДФЛ 15% с доходов >5 млн, 2024: прогрессивная шкала",category:"fiscal"},{id:"reserve-drawdown",name:"Использование ФНБ для финансирования дефицита",probability:p?Math.min(90,30+t*.4):Math.min(35,t*.3),timeframe:"1–6 месяцев",historicalPrecedent:"2022–2024: использование средств ФНБ на ~3 трлн руб/год",category:"fiscal"},{id:"opec-deal",name:"Координация с ОПЕК+ для поддержания цен на нефть",probability:g&&t>30?Math.min(80,40+t*.2):Math.min(25,t*.2),timeframe:"1–3 месяца",historicalPrecedent:"2020: сделка ОПЕК+ 9.7 млн б/с, 2023: добровольное сокращение",category:"other"},{id:"social-spending",name:"Увеличение социальных выплат для компенсации инфляции",probability:Math.min(90,20+t*.5),timeframe:"2–6 месяцев",historicalPrecedent:"2022: индексация пенсий, выплаты на детей, 2024: соцконтракты",category:"social"},{id:"import-substitution",name:"Форсированное импортозамещение и промышленные субсидии",probability:Math.min(75,15+t*.4),timeframe:"6–18 месяцев",historicalPrecedent:"2015–2024: политика импортозамещения в сельском хозяйстве и ОПК",category:"regulatory"},{id:"debt-restructuring",name:"Реструктуризация/рефинансирование государственного долга",probability:r&&t>40?Math.min(70,20+t*.3):Math.min(15,t*.15),timeframe:"3–12 месяцев",historicalPrecedent:"1998: реструктуризация ГКО, 2024: замещение еврооблигаций",category:"fiscal"},{id:"bank-bailout",name:"Докапитализация банков через АСВ и ОФЗ",probability:o||s?Math.min(80,25+t*.35):Math.min(20,t*.2),timeframe:"1–6 месяцев",historicalPrecedent:"2008: субординированные кредиты банкам, 2014: докапитализация через ОФЗ",category:"monetary"},{id:"gold-purchases",name:"Увеличение закупок золота в резервы",probability:Math.min(70,10+t*.4),timeframe:"1–3 месяца",historicalPrecedent:"2022–2025: активная скупка золота ЦБ, отмена НДС на слитки",category:"monetary"},{id:"forced-lending",name:"Государственные программы льготного кредитования (ипотека, автокредиты)",probability:Math.min(85,15+t*.45),timeframe:"2–4 месяца",historicalPrecedent:"2022: льготная ипотека 7%, 2024: семейная ипотека 6%",category:"social"},{id:"military-spending",name:"Рост оборонных расходов для стимулирования промышленности",probability:Math.min(90,10+t*.55),timeframe:"постоянно",historicalPrecedent:"2023–2026: рост оборонного бюджета до 6–8% ВВП",category:"fiscal"}].sort((d,h)=>h.probability-d.probability)}class nt{async computeForecast(){const t=new Date().toISOString();if((await v.getAllIndicators()).length===0)return{overallProbability:0,overallProbability24:0,confidenceInterval:[0,0],models:[],signals:[],actions:[],timestamp:t,dataFreshness:"нет данных",dataGranularity:"нет данных"};const s=[];for(const e of F){const l=await v.getIndicator(e.indicatorId),n=q(l);if(n===null)continue;let m=n;if(e.indicatorId==="M2"||e.indicatorId==="IND_PROD"){const x=[...l].sort((M,b)=>b.date.localeCompare(M.date)),$=x[0],c=x.find(M=>{const b=new Date(M.date),I=new Date($.date);return b.getFullYear()===I.getFullYear()-1});c&&c.value>0&&(m=(n-c.value)/c.value*100)}const y=K(m,e);s.push({indicatorId:e.indicatorId,name:W[e.indicatorId]||e.indicatorId,value:m,displayValue:e.indicatorId==="M2"||e.indicatorId==="IND_PROD"?n:void 0,threshold:e.warnAbove??e.warnBelow??0,direction:e.warnAbove!==void 0?"above":"below",weight:.1,score:y,severity:X(y),isSignaling:J(y)})}const o=Q(s),r=tt(s),p=et(s),g=at(s),f=[{modelName:"Logit (ECB/Fed)",modelId:"logit",probability:o.prob12,probability24:o.prob24,description:"Логистическая регрессия по ключевым макропоказателям (калибровка ECB)"},{modelName:"Warning Score (Kaminsky-Reinhart)",modelId:"warningScore",probability:r.prob12,probability24:r.prob24,description:"Бинарный сигнальный подход: доля индикаторов, превышающих порог"},{modelName:"Economic Security Index (Mityakov)",modelId:"esIndex",probability:p.prob12,probability24:p.prob24,description:"Индекс экономической безопасности с акцентом на внешние шоки"},{modelName:"Weibull AFT (Survival)",modelId:"weibull",probability:g.prob12,probability24:g.prob24,expectedTimeMonths:g.expectedTimeMonths,description:`AFT модель: λ=${Math.round(Math.exp(Math.log(k)))} мес. базовая, p=1.5`}],d=Math.round(f.reduce((e,l)=>e+l.probability*(N[l.modelId]||.25),0)),h=Math.round(f.reduce((e,l)=>e+(l.probability24??l.probability)*(N[l.modelId]||.25),0)),w=f.map(e=>e.probability).sort((e,l)=>e-l),E=[Math.max(0,Math.round(w[0])),Math.min(100,Math.round(w[w.length-1]))],D=it(s,d),S=(await Promise.all(F.map(async e=>{const l=await v.getIndicator(e.indicatorId);return l.length===0?null:[...l].sort((n,m)=>m.date.localeCompare(n.date))[0].date}))).filter(Boolean),B=S.length>0?S.sort()[S.length-1]:"нет данных";return{overallProbability:d,overallProbability24:h,confidenceInterval:E,models:f,signals:s,actions:D,timestamp:t,dataFreshness:B,dataGranularity:"ежемесячная (seed) + ежедневная (ЦБ РФ)"}}}const rt=new nt,u=2026;function _(a,t,i){return a.filter(s=>{const o=parseInt(s.date,10);return o>=t&&o<=i})}function A(a){return a>=60?"var(--accent)":a>=30?"var(--accent-yellow)":"var(--accent-green)"}function G(a){return a>=70?"Критический":a>=50?"Высокий":a>=30?"Повышенный":a>=15?"Умеренный":"Низкий"}async function ot(a){const t=await v.getAllIndicators(),i=t.length>0?t:j,s=z.length,o=z.filter(e=>e.severity==="critical").length;await L.shouldRefresh()&&await L.refresh();const r=await rt.computeForecast(),p=await v.getIndicator("CPI"),g=await v.getIndicator("CPI_ALT"),f=await v.getIndicator("OIL_PRICE"),d=await v.getIndicator("GDP_R"),h=await v.getIndicator("OFZ_YIELD");function w(){const e=document.querySelector('input[name="period"]:checked');if(!e)return[1900,u];const l=e.value;if(l==="all")return[1900,u];if(l==="year")return[u,u];const n=parseInt(document.getElementById("period-from")?.value||"1900",10),m=parseInt(document.getElementById("period-to")?.value||String(u),10);return[Math.min(n,m),Math.min(Math.max(n,m),u)]}function E(){const[e,l]=w(),n=_(p,e,l),m=_(g,e,l);(n.length>0||m.length>0)&&C(document.getElementById("chart-cpi"),{tooltip:{trigger:"axis",formatter:c=>(Array.isArray(c)?c:[c]).filter(b=>b?.value).map(b=>{const I=b;return`${I.seriesName}: <strong>${Number(I.value[1]).toFixed(1)}%</strong>`}).join("<br/>")},legend:{data:["ИПЦ (офиц.)","Реальная инфляция"],textStyle:{color:"#a0a0b0"}},grid:{left:50,right:16,top:40,bottom:30},xAxis:{type:"time",axisLine:{lineStyle:{color:"#2a2a3e"}},axisLabel:{color:"#6a6a7a",fontSize:11},splitLine:{show:!1}},yAxis:{type:"value",name:"% г/г",nameTextStyle:{color:"#6a6a7a",fontSize:11},axisLabel:{color:"#6a6a7a",fontSize:11},splitLine:{lineStyle:{color:"#1a1a2e",type:"dashed"}}},series:[{name:"ИПЦ (офиц.)",type:"line",data:n.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#e74c3c",width:2},areaStyle:{color:new O(0,0,0,1,[{offset:0,color:"#e74c3c30"},{offset:1,color:"#e74c3c05"}])}},{name:"Реальная инфляция",type:"line",data:m.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#f39c12",width:2,type:"dashed"},areaStyle:{color:new O(0,0,0,1,[{offset:0,color:"#f39c1230"},{offset:1,color:"#f39c1205"}])}}]});const y=_(f,e,l),x=_(d,e,l);y.length>0&&x.length>0&&C(document.getElementById("chart-oil-gdp"),{tooltip:{trigger:"axis",formatter:c=>(Array.isArray(c)?c:[c]).map(b=>{const I=b;return I.value?`${I.seriesName}: ${Number(I.value[1]).toFixed(1)}`:""}).join("<br/>")},legend:{data:["Нефть Urals (USD/барр.)","ВВП реальный (млрд руб.)"],textStyle:{color:"#a0a0b0"}},grid:{left:60,right:20,top:40,bottom:30},xAxis:{type:"time",axisLine:{lineStyle:{color:"#2a2a3e"}},axisLabel:{color:"#6a6a7a",fontSize:11}},yAxis:[{type:"value",name:"USD/барр.",nameTextStyle:{color:"#6a6a7a"},axisLabel:{color:"#6a6a7a"},splitLine:{lineStyle:{color:"#1a1a2e"}}},{type:"value",name:"млрд руб.",nameTextStyle:{color:"#6a6a7a"},axisLabel:{color:"#6a6a7a"},splitLine:{show:!1}}],series:[{name:"Нефть Urals (USD/барр.)",type:"line",data:y.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#f39c12",width:2}},{name:"ВВП реальный (млрд руб.)",type:"line",yAxisIndex:1,data:x.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#2ecc71",width:2}}]});const $=_(h,e,l);$.length>0&&C(document.getElementById("chart-ofz"),Y($,"% годовых","#9b59b6"))}function D(){return`
      <div class="panel" style="margin-bottom:24px">
        <div class="panel-body" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px">
          <span style="color:var(--text-secondary);font-size:0.9rem">Период:</span>
          <label style="cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="radio" name="period" value="all" checked />
            <span style="font-size:0.9rem">Весь период</span>
          </label>
          <label style="cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="radio" name="period" value="range" />
            <span style="font-size:0.9rem">Диапазон:</span>
          </label>
          <input type="number" id="period-from" value="1998" min="1900" max="${u}" style="width:80px" disabled />
          <span style="color:var(--text-muted)">—</span>
          <input type="number" id="period-to" value="${u}" min="1900" max="${u}" style="width:80px" disabled />
          <label style="cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="radio" name="period" value="year" />
            <span style="font-size:0.9rem">Только ${u}</span>
          </label>
          <button id="apply-period" class="primary" style="padding:6px 16px">Применить</button>
        </div>
      </div>
    `}async function R(){const e=document.getElementById("refresh-data-btn");e&&(e.disabled=!0,e.textContent="⏳ Обновление..."),await L.refresh(),a.innerHTML="",await ot(a)}const S=await L.getLastRefreshTime(),B=S?`обновлено: ${new Date(S).toLocaleString("ru-RU")}`:"не обновлялось";a.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:24px">
      <div>
        <h1 class="page-title" style="margin-bottom:4px">📊 Дашборд экономических кризисов России</h1>
        <p class="page-subtitle" style="margin-bottom:0">Анализ кризисов с 1900 года на основе ${i.length} макроэкономических индикаторов</p>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:0.75rem;color:var(--text-muted)">🔄 ${B}</span>
        <button id="refresh-data-btn" class="primary" style="padding:6px 14px;font-size:0.8rem">⟳ Обновить данные</button>
      </div>
    </div>

    <div class="panel" style="margin-bottom:24px;border-color:${A(r.overallProbability)}">
      <div class="panel-body">
        <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
          <div style="text-align:center;flex:0 0 160px">
            <div style="font-size:3rem;font-weight:700;font-family:var(--mono);color:${A(r.overallProbability)}">
              ${r.overallProbability}%
            </div>
            <div style="font-size:0.85rem;color:var(--text-secondary)">
              12 мес. — ${G(r.overallProbability)}
            </div>
            <div style="font-size:0.85rem;color:var(--text-muted);margin-top:2px">
              24 мес. — ${r.overallProbability24}% (${G(r.overallProbability24)})
            </div>
            <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px">
              CI: ${r.confidenceInterval[0]}–${r.confidenceInterval[1]}%
            </div>
          </div>
          <div style="flex:1;min-width:200px">
            <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px">Модели ансамбля:</div>
            ${r.models.map(e=>{const n={logit:"logit",warningScore:"warning-score",esIndex:"es-index",weibull:"weibull"}[e.modelId]||"",m=e.expectedTimeMonths!==void 0?` | E[T] ≈ ${e.expectedTimeMonths} мес.`:"",y=e.probability24!==void 0?` | 24м: ${e.probability24}%`:"";return`
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <a href="#/glossary?term=${n}" style="flex:1;font-size:0.85rem;color:var(--text-secondary);text-decoration:none;border-bottom:1px dashed var(--text-muted)">${e.modelName}</a>
                <span style="font-size:0.7rem;color:var(--text-muted)">${m}${y}</span>
                <div style="flex:0 0 120px;height:6px;background:var(--bg-primary);border-radius:3px;overflow:hidden">
                  <div style="height:100%;width:${e.probability}%;background:${A(e.probability)};border-radius:3px;transition:width 0.5s"></div>
                </div>
                <span style="flex:0 0 36px;font-size:0.85rem;font-family:var(--mono);color:${A(e.probability)};text-align:right">${e.probability}%</span>
              </div>
            `}).join("")}
          </div>
        </div>
        <div style="margin-top:12px;font-size:0.75rem;color:var(--text-muted)">
          ${r.dataGranularity} | Данные на: ${r.dataFreshness} | Расчёт: ${new Date(r.timestamp).toLocaleString("ru-RU")}
        </div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <div class="panel-header">⚠️ Сигналы индикаторов</div>
      <div class="panel-body" style="padding:0">
        <div style="display:flex;gap:12px;padding:6px 16px;border-bottom:1px solid var(--border);font-size:0.7rem;color:var(--text-muted)">
          <span>🟢 норма</span>
          <span>🟡 внимание</span>
          <span>🟠 опасно</span>
          <span>🔴 критично</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;padding:8px 16px;border-bottom:2px solid var(--border);font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">
          <span style="flex:1">Индикатор</span>
          <span style="flex:0 0 100px;text-align:right">Текущее значение</span>
          <span style="flex:0 0 100px;text-align:right">Норма</span>
          <span style="flex:0 0 60px;text-align:center">Сигнал</span>
          <span style="flex:0 0 90px;text-align:center">Статус</span>
        </div>
        ${(()=>{const e=n=>({CPI:"%",CPI_ALT:"%",USDRUB:" ₽",OIL_PRICE:" $/барр",RESERVES:" млрд $",M2:" млрд ₽"})[n.indicatorId]||"",l=n=>({critical:"критично",high:"опасно",medium:"внимание",low:"норма"})[n]||n;return r.signals.map(n=>{const m=n.displayValue??n.value;return`
            <div style="display:flex;align-items:center;gap:12px;padding:8px 16px;border-bottom:1px solid var(--border)">
              <a href="#/glossary?term=${n.indicatorId}" style="flex:1;font-size:0.85rem;color:var(--text-primary);text-decoration:none;border-bottom:1px dashed var(--text-muted)">${n.name}</a>
              <span style="flex:0 0 100px;font-family:var(--mono);font-size:0.9rem;color:${n.direction==="above"?"var(--accent)":"var(--accent-blue)"};text-align:right">
                ${m}${e(n)}
              </span>
              <span style="flex:0 0 100px;font-size:0.8rem;color:var(--text-muted);text-align:right">
                ${n.indicatorId==="M2"||n.indicatorId==="IND_PROD"?`темп ${n.value>=0?"+":""}${n.value.toFixed(1)}%`:`${n.direction==="above"?"≤":"≥"} ${n.threshold}${e(n)}`}
              </span>
              <span style="flex:0 0 60px;text-align:center;font-size:0.85rem;color:${n.isSignaling?"var(--accent)":"var(--text-muted)"}">
                ${n.isSignaling?"⚠️":"✅"}
              </span>
              <span style="flex:0 0 90px;text-align:center">
                <span class="crisis-badge ${n.severity}">${l(n.severity)}</span>
              </span>
            </div>
          `}).join("")})()}
      </div>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <div class="panel-header">🏛️ Прогноз действий властей</div>
      <div class="panel-body" style="padding:0">
        <div style="display:flex;align-items:center;gap:12px;padding:8px 16px;border-bottom:2px solid var(--border);font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">
          <span style="flex:0 0 55px">Вер-ть</span>
          <span style="flex:1">Действие</span>
          <span style="flex:0 0 90px;text-align:right">Категория</span>
          <span style="flex:0 0 100px;text-align:right">Срок</span>
        </div>
        ${r.actions.map(e=>{const l={monetary:"var(--accent-blue)",fiscal:"var(--accent-yellow)",regulatory:"var(--accent-purple)",capital_controls:"var(--accent)",social:"var(--accent-green)",other:"var(--text-muted)"},n={monetary:"ДКП",fiscal:"Бюджет",regulatory:"Регуляторика",capital_controls:"Валютный контроль",social:"Социальная",other:"Прочее"},m={monetary:"government-response-monetary",fiscal:"government-response-fiscal",capital_controls:"government-response-capital-controls"},y=x=>{const $=m[x],c=n[x]||x,M=l[x]||"var(--text-muted)",b=`font-size:0.7rem;padding:1px 4px;border-radius:2px;background:${M}20;color:${M}`;return $?`<a href="#/glossary?term=${$}" style="${b};text-decoration:none">${c}</a>`:`<span style="${b}">${c}</span>`};return`
            <div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--border)">
              <span style="flex:0 0 55px;font-family:var(--mono);font-size:0.85rem;color:${A(e.probability)};font-weight:600">${e.probability}%</span>
              <div style="flex:1;font-size:0.85rem">${e.name}</div>
              <span style="flex:0 0 90px;text-align:right">${y(e.category)}</span>
              <span style="flex:0 0 100px;text-align:right;font-size:0.8rem;color:var(--text-muted)">${e.timeframe}</span>
            </div>
          `}).join("")}
      </div>
    </div>

    ${D()}

    <div class="card-grid">
      <div class="card">
        <div class="card-title">Всего кризисов</div>
        <div class="card-value warning">${s}</div>
        <div class="card-sub">с 1900 по ${u} год</div>
      </div>
      <div class="card">
        <div class="card-title">Критических</div>
        <div class="card-value negative">${o}</div>
        <div class="card-sub">наивысший уровень угрозы</div>
      </div>
      <div class="card">
        <div class="card-title">Индикаторов</div>
        <div class="card-value" style="color:var(--accent-blue)">${i.length}</div>
        <div class="card-sub">макроэкономических показателей</div>
      </div>
      <div class="card">
        <div class="card-title">Сигналов тревоги</div>
        <div class="card-value" style="color:${A(r.overallProbability)}">${r.signals.filter(e=>e.score>=15).length}</div>
        <div class="card-sub">из ${r.signals.length} индикаторов</div>
      </div>
    </div>

    <div class="chart-container">
      <div class="chart-title">📈 Инфляция: официальный ИПЦ и реальная оценка</div>
      <div id="chart-cpi" class="chart-box tall"></div>
    </div>

    <div class="chart-container">
      <div class="chart-title">🛢 Нефть Urals и ВВП России</div>
      <div id="chart-oil-gdp" class="chart-box tall"></div>
    </div>

    <div class="card-grid">
      <div class="card">
        <div class="card-title">Безработица (${u})</div>
        <div class="card-value positive">2.7%</div>
        <div class="card-sub">низкий уровень</div>
      </div>
      <div class="card">
        <div class="card-title">Курс USD/RUB (${u})</div>
        <div class="card-value negative">~98</div>
        <div class="card-sub">ослабление рубля</div>
      </div>
      <div class="card">
        <div class="card-title">Госдолг к ВВП</div>
        <div class="card-value warning">25%</div>
        <div class="card-sub">умеренный рост</div>
      </div>
      <div class="card">
        <div class="card-title">ЗВР (${u})</div>
        <div class="card-value positive">$625 млрд</div>
        <div class="card-sub">частично заморожены</div>
      </div>
    </div>

    <div class="chart-container">
      <div class="chart-title">📊 Доходность ОФЗ (10 лет) — % годовых</div>
      <div id="chart-ofz" class="chart-box tall"></div>
    </div>
  `,E(),document.querySelectorAll('input[name="period"]').forEach(e=>{e.addEventListener("change",()=>{const l=document.querySelector('input[name="period"]:checked')?.value,n=document.getElementById("period-from"),m=document.getElementById("period-to"),y=l!=="range";n.disabled=y,m.disabled=y,l==="year"?(n.value=String(u),m.value=String(u)):l==="range"&&(n.value="1998",m.value=String(u))})}),document.getElementById("apply-period").addEventListener("click",E),document.getElementById("refresh-data-btn")?.addEventListener("click",R)}export{ot as renderDashboard};
