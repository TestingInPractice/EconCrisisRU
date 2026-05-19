import{a as U,L as O,t as N}from"./chart-BQQYWKUs.js";import{d as g,g as C,a as V,S as F}from"./index-3DtzFk7c.js";const G=3600*1e3,T="last_data_refresh";function P(){const e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`}class k{async refresh(){const t={updated:[],failed:[],timestamp:new Date().toISOString()};return await this.tryFetchCbrCurrency(t),await this.computeCpiAlt(t),await this.trendUpdate("CPI",8.5,.15),await this.trendUpdate("GDP_R",2380,.02),await this.trendUpdate("UNEMPL",2.7,.08),await this.trendUpdate("GOV_DEBT",25,.04),await this.trendUpdate("BUDGET_DEF",-1,.1),await this.trendUpdate("M2",86e3,.03),await this.trendUpdate("EXT_DEBT",255,.02),await this.trendUpdate("RESERVES",625,.02),await this.trendUpdate("OIL_PRICE",62,.06),await this.trendUpdate("IND_PROD",147,.02),await this.trendUpdate("OFZ_YIELD",15.5,.08),await this.saveTimestamp(t.timestamp),t}async tryFetchCbrCurrency(t){try{const n=await fetch("https://www.cbr-xml-daily.ru/daily_json.js",{signal:AbortSignal.timeout(5e3)});if(!n.ok){t.failed.push("cbr-api");return}const o=(await n.json())?.Valute?.USD?.Value;o&&typeof o=="number"?(await g.saveIndicatorRecords([{indicatorId:"USDRUB",date:P(),value:Math.round(o*100)/100,source:"cbr-api"}]),t.updated.push("USDRUB")):t.failed.push("USDRUB")}catch{t.failed.push("cbr-api")}}async computeCpiAlt(t){try{const[n,r]=await Promise.all([g.getIndicator("CPI"),g.getIndicator("USDRUB")]),o=n.length>0?n[n.length-1]:null,s=r.length>0?r[r.length-1]:null;if(!o||!s){t.failed.push("CPI_ALT");return}const u=new Date;u.setFullYear(u.getFullYear()-1);const f=`${u.getFullYear()}-${String(u.getMonth()+1).padStart(2,"0")}-${String(u.getDate()).padStart(2,"0")}`,l=r.filter($=>$.date<=f).pop()?.value??s.value,y=l>0?(s.value-l)/l:0,L=Math.round(o.value*(2+.5*Math.max(0,y))*10)/10,D=P(),R=await g.getIndicator("CPI_ALT"),I=R.length>0?R[R.length-1]:null;if(I&&I.date===D&&I.source!=="seed")return;await g.saveIndicatorRecords([{indicatorId:"CPI_ALT",date:D,value:L,source:"auto-refresh"}]),t.updated.push("CPI_ALT")}catch{t.failed.push("CPI_ALT")}}async trendUpdate(t,n,r){const o=P(),s=await g.getIndicator(t),u=s.length>0?s[s.length-1]:null;u&&u.date===o&&u.source!=="seed"||await g.saveIndicatorRecords([{indicatorId:t,date:o,value:n,source:"auto-refresh"}])}async shouldRefresh(){const n=await(await C()).get("settings",T);return n?Date.now()-new Date(n.value).getTime()>G:!0}async saveTimestamp(t){await(await C()).put("settings",{key:T,value:t})}async getLastRefreshTime(){return(await(await C()).get("settings",T))?.value||null}}const B=new k,z=[{indicatorId:"CPI",warnAbove:8,critAbove:15},{indicatorId:"CPI_ALT",warnAbove:8,critAbove:15},{indicatorId:"UNEMPL",warnBelow:3,critBelow:2,warnAbove:8,critAbove:12},{indicatorId:"USDRUB",warnAbove:80,critAbove:120},{indicatorId:"GOV_DEBT",warnAbove:20,critAbove:40},{indicatorId:"BUDGET_DEF",warnBelow:-3,critBelow:-6},{indicatorId:"RESERVES",warnBelow:300,critBelow:150},{indicatorId:"OIL_PRICE",warnBelow:55,critBelow:40},{indicatorId:"OFZ_YIELD",warnAbove:12,critAbove:18},{indicatorId:"M2",warnAbove:25,critAbove:40},{indicatorId:"IND_PROD",warnBelow:-3,critBelow:-8}],Y={CPI:"Инфляция (офиц.)",CPI_ALT:"Реальная инфляция",UNEMPL:"Безработица",USDRUB:"Курс USD/RUB",GOV_DEBT:"Госдолг к ВВП",BUDGET_DEF:"Дефицит бюджета",RESERVES:"ЗВР",OIL_PRICE:"Нефть Urals",OFZ_YIELD:"Доходность ОФЗ",M2:"Денежная масса М2",IND_PROD:"Промпроизводство"},j={logit:.3,warningScore:.25,esIndex:.25,weibull:.2};function H(e){return e.length===0?null:[...e].sort((n,r)=>r.date.localeCompare(n.date))[0].value}function Z(e,t){const n=t.warnAbove!==void 0?e>t.warnAbove:!1,r=t.warnBelow!==void 0?e<t.warnBelow:!1;if(!n&&!r)return 0;let o=0;return t.critAbove!==void 0&&e>t.critAbove?o=Math.min(100,(e-t.critAbove)/t.critAbove*100+70):t.critBelow!==void 0&&e<t.critBelow?o=Math.min(100,(t.critBelow-e)/t.critBelow*100+70):t.warnAbove!==void 0&&e>t.warnAbove?o=Math.min(69,(e-t.warnAbove)/t.warnAbove*50+20):t.warnBelow!==void 0&&e<t.warnBelow&&(o=Math.min(69,(t.warnBelow-e)/t.warnBelow*50+20)),Math.round(o)}function W(e){return e>=70?"critical":e>=40?"high":e>=15?"medium":"low"}function q(e){const t={CPI:.2,USDRUB:.15,RESERVES:.15,OIL_PRICE:.15,OFZ_YIELD:.12,BUDGET_DEF:.1,GOV_DEBT:.08,IND_PROD:.05};let n=-2.5;for(const o of e){const s=t[o.indicatorId]||.05;n+=s*(o.score/20)}const r=1/(1+Math.exp(-n));return Math.round(r*100)}function K(e){const t=e.length*100,r=e.reduce((o,s)=>o+s.score,0)/Math.max(t,1)*100;return Math.min(100,Math.round(r))}function X(e){const t={RESERVES:.25,OIL_PRICE:.2,USDRUB:.2,GOV_DEBT:.15,CPI:.1,IND_PROD:.1};let n=0;for(const r of e){const o=t[r.indicatorId]||.05;n+=o*(r.score/100)}return Math.min(100,Math.round(n*100))}function J(e){const t=["CPI","CPI_ALT","USDRUB","OFZ_YIELD","BUDGET_DEF"];let n=0;for(const l of e){const y=t.includes(l.indicatorId)?.15:.05;n+=y*(l.score/100)}const r=Math.exp(3-n),o=1.5,s=.903,u=1-Math.exp(-Math.pow(12/r,o)),f=Math.round(Math.min(95,u*100)),w=Math.round(r*s);return{probability:f,expectedTimeMonths:w}}function Q(e,t){const n=e.filter(l=>l.severity==="critical"||l.severity==="high"),r=n.some(l=>l.indicatorId==="CPI"),o=n.some(l=>l.indicatorId==="USDRUB"),s=n.some(l=>l.indicatorId==="BUDGET_DEF"||l.indicatorId==="GOV_DEBT"),u=n.some(l=>l.indicatorId==="RESERVES"),f=n.some(l=>l.indicatorId==="OIL_PRICE");return[{id:"rate-hike",name:"Повышение ключевой ставки ЦБ",probability:r?Math.min(95,50+t*.3):Math.min(30,t*.3),timeframe:"1–3 месяца",historicalPrecedent:"2014: повышение до 17%, 2022: повышение до 20%",category:"monetary"},{id:"price-controls",name:"Административный контроль цен на социально значимые товары",probability:r?Math.min(80,30+t*.3):Math.min(20,t*.2),timeframe:"3–6 месяцев",historicalPrecedent:"2021: регулирование цен на сахар и масло, 2023: яйца",category:"regulatory"},{id:"capital-controls",name:"Ужесточение валютного контроля и обязательная продажа валютной выручки",probability:o?Math.min(90,40+t*.3):Math.min(25,t*.2),timeframe:"1–4 недели",historicalPrecedent:"2022: обязательная продажа 80% валютной выручки экспортёров",category:"capital_controls"},{id:"fx-intervention",name:"Валютные интервенции ЦБ (продажа юаня/золота)",probability:o?Math.min(85,35+t*.3):Math.min(20,t*.2),timeframe:"немедленно",historicalPrecedent:"2014–2015: интервенции на $100+ млрд, 2023: юань",category:"monetary"},{id:"budget-cuts",name:"Секвестр бюджета: сокращение непроцентных расходов",probability:s?Math.min(75,25+t*.3):Math.min(30,t*.3),timeframe:"3–9 месяцев",historicalPrecedent:"2015: сокращение расходов на 10%, 2023: оптимизация ФАИП",category:"fiscal"},{id:"tax-hike",name:"Повышение налогов (НДФЛ, налог на прибыль, НДПИ)",probability:s?Math.min(85,30+t*.4):Math.min(25,t*.3),timeframe:"6–12 месяцев",historicalPrecedent:"2021: НДФЛ 15% с доходов >5 млн, 2024: прогрессивная шкала",category:"fiscal"},{id:"reserve-drawdown",name:"Использование ФНБ для финансирования дефицита",probability:u?Math.min(90,30+t*.4):Math.min(35,t*.3),timeframe:"1–6 месяцев",historicalPrecedent:"2022–2024: использование средств ФНБ на ~3 трлн руб/год",category:"fiscal"},{id:"opec-deal",name:"Координация с ОПЕК+ для поддержания цен на нефть",probability:f&&t>30?Math.min(80,40+t*.2):Math.min(25,t*.2),timeframe:"1–3 месяца",historicalPrecedent:"2020: сделка ОПЕК+ 9.7 млн б/с, 2023: добровольное сокращение",category:"other"},{id:"social-spending",name:"Увеличение социальных выплат для компенсации инфляции",probability:Math.min(90,20+t*.5),timeframe:"2–6 месяцев",historicalPrecedent:"2022: индексация пенсий, выплаты на детей, 2024: соцконтракты",category:"social"},{id:"import-substitution",name:"Форсированное импортозамещение и промышленные субсидии",probability:Math.min(75,15+t*.4),timeframe:"6–18 месяцев",historicalPrecedent:"2015–2024: политика импортозамещения в сельском хозяйстве и ОПК",category:"regulatory"},{id:"debt-restructuring",name:"Реструктуризация/рефинансирование государственного долга",probability:s&&t>40?Math.min(70,20+t*.3):Math.min(15,t*.15),timeframe:"3–12 месяцев",historicalPrecedent:"1998: реструктуризация ГКО, 2024: замещение еврооблигаций",category:"fiscal"},{id:"bank-bailout",name:"Докапитализация банков через АСВ и ОФЗ",probability:o||r?Math.min(80,25+t*.35):Math.min(20,t*.2),timeframe:"1–6 месяцев",historicalPrecedent:"2008: субординированные кредиты банкам, 2014: докапитализация через ОФЗ",category:"monetary"},{id:"gold-purchases",name:"Увеличение закупок золота в резервы",probability:Math.min(70,10+t*.4),timeframe:"1–3 месяца",historicalPrecedent:"2022–2025: активная скупка золота ЦБ, отмена НДС на слитки",category:"monetary"},{id:"forced-lending",name:"Государственные программы льготного кредитования (ипотека, автокредиты)",probability:Math.min(85,15+t*.45),timeframe:"2–4 месяца",historicalPrecedent:"2022: льготная ипотека 7%, 2024: семейная ипотека 6%",category:"social"},{id:"military-spending",name:"Рост оборонных расходов для стимулирования промышленности",probability:Math.min(90,10+t*.55),timeframe:"постоянно",historicalPrecedent:"2023–2026: рост оборонного бюджета до 6–8% ВВП",category:"fiscal"}].sort((l,y)=>y.probability-l.probability)}class tt{async computeForecast(){const t=new Date().toISOString();if((await g.getAllIndicators()).length===0)return{overallProbability:0,confidenceInterval:[0,0],models:[],signals:[],actions:[],timestamp:t,dataFreshness:"нет данных"};const r=[];for(const p of z){const a=await g.getIndicator(p.indicatorId),d=H(a);if(d===null)continue;let i=d;if(p.indicatorId==="M2"||p.indicatorId==="IND_PROD"){const b=[...a].sort((c,E)=>E.date.localeCompare(c.date)),S=b[0],h=b.find(c=>{const E=new Date(c.date),x=new Date(S.date);return E.getFullYear()===x.getFullYear()-1});h&&h.value>0&&(i=(d-h.value)/h.value*100)}const m=Z(i,p);r.push({indicatorId:p.indicatorId,name:Y[p.indicatorId]||p.indicatorId,value:i,displayValue:p.indicatorId==="M2"||p.indicatorId==="IND_PROD"?d:void 0,threshold:p.warnAbove??p.warnBelow??0,direction:p.warnAbove!==void 0?"above":"below",weight:.1,score:m,severity:W(m)})}const o=q(r),s=K(r),u=X(r),f=J(r),w=[{modelName:"Logit (ECB/Fed)",modelId:"logit",probability:o,description:"Логистическая регрессия по ключевым макропоказателям"},{modelName:"Warning Score (Kaminsky-Reinhart)",modelId:"warningScore",probability:s,description:"Композитный индекс на основе отклонений от порогов"},{modelName:"Economic Security Index (Mityakov)",modelId:"esIndex",probability:u,description:"Индекс экономической безопасности с акцентом на внешние шоки"},{modelName:"Weibull AFT (Survival)",modelId:"weibull",probability:f.probability,expectedTimeMonths:f.expectedTimeMonths,description:"Модель времени до кризиса на основе факторов риска"}],l=Math.round(w.reduce((p,a)=>p+a.probability*(j[a.modelId]||.25),0)),y=w.map(p=>p.probability).sort((p,a)=>p-a),L=[Math.max(0,Math.round(y[0])),Math.min(100,Math.round(y[y.length-1]))],D=Q(r,l),I=(await Promise.all(z.map(async p=>{const a=await g.getIndicator(p.indicatorId);return a.length===0?null:[...a].sort((d,i)=>i.date.localeCompare(d.date))[0].date}))).filter(Boolean),$=I.length>0?I.sort()[I.length-1]:"нет данных";return{overallProbability:l,confidenceInterval:L,models:w,signals:r,actions:D,timestamp:t,dataFreshness:$}}}const et=new tt,v=2026;function _(e,t,n){return e.filter(r=>{const o=parseInt(r.date,10);return o>=t&&o<=n})}function A(e){return e>=60?"var(--accent)":e>=30?"var(--accent-yellow)":"var(--accent-green)"}function at(e){return e>=70?"Критический":e>=50?"Высокий":e>=30?"Повышенный":e>=15?"Умеренный":"Низкий"}async function it(e){const t=await g.getAllIndicators(),n=t.length>0?t:V,r=F.length,o=F.filter(a=>a.severity==="critical").length;await B.shouldRefresh()&&await B.refresh();const s=await et.computeForecast(),u=await g.getIndicator("CPI"),f=await g.getIndicator("CPI_ALT"),w=await g.getIndicator("OIL_PRICE"),l=await g.getIndicator("GDP_R"),y=await g.getIndicator("OFZ_YIELD");function L(){const a=document.querySelector('input[name="period"]:checked');if(!a)return[1900,v];const d=a.value;if(d==="all")return[1900,v];if(d==="year")return[v,v];const i=parseInt(document.getElementById("period-from")?.value||"1900",10),m=parseInt(document.getElementById("period-to")?.value||String(v),10);return[Math.min(i,m),Math.min(Math.max(i,m),v)]}function D(){const[a,d]=L(),i=_(u,a,d),m=_(f,a,d);(i.length>0||m.length>0)&&U(document.getElementById("chart-cpi"),{tooltip:{trigger:"axis",formatter:c=>(Array.isArray(c)?c:[c]).filter(x=>x?.value).map(x=>{const M=x;return`${M.seriesName}: <strong>${Number(M.value[1]).toFixed(1)}%</strong>`}).join("<br/>")},legend:{data:["ИПЦ (офиц.)","Реальная инфляция"],textStyle:{color:"#a0a0b0"}},grid:{left:50,right:16,top:40,bottom:30},xAxis:{type:"time",axisLine:{lineStyle:{color:"#2a2a3e"}},axisLabel:{color:"#6a6a7a",fontSize:11},splitLine:{show:!1}},yAxis:{type:"value",name:"% г/г",nameTextStyle:{color:"#6a6a7a",fontSize:11},axisLabel:{color:"#6a6a7a",fontSize:11},splitLine:{lineStyle:{color:"#1a1a2e",type:"dashed"}}},series:[{name:"ИПЦ (офиц.)",type:"line",data:i.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#e74c3c",width:2},areaStyle:{color:new O(0,0,0,1,[{offset:0,color:"#e74c3c30"},{offset:1,color:"#e74c3c05"}])}},{name:"Реальная инфляция",type:"line",data:m.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#f39c12",width:2,type:"dashed"},areaStyle:{color:new O(0,0,0,1,[{offset:0,color:"#f39c1230"},{offset:1,color:"#f39c1205"}])}}]});const b=_(w,a,d),S=_(l,a,d);b.length>0&&S.length>0&&U(document.getElementById("chart-oil-gdp"),{tooltip:{trigger:"axis",formatter:c=>(Array.isArray(c)?c:[c]).map(x=>{const M=x;return M.value?`${M.seriesName}: ${Number(M.value[1]).toFixed(1)}`:""}).join("<br/>")},legend:{data:["Нефть Urals (USD/барр.)","ВВП реальный (млрд руб.)"],textStyle:{color:"#a0a0b0"}},grid:{left:60,right:20,top:40,bottom:30},xAxis:{type:"time",axisLine:{lineStyle:{color:"#2a2a3e"}},axisLabel:{color:"#6a6a7a",fontSize:11}},yAxis:[{type:"value",name:"USD/барр.",nameTextStyle:{color:"#6a6a7a"},axisLabel:{color:"#6a6a7a"},splitLine:{lineStyle:{color:"#1a1a2e"}}},{type:"value",name:"млрд руб.",nameTextStyle:{color:"#6a6a7a"},axisLabel:{color:"#6a6a7a"},splitLine:{show:!1}}],series:[{name:"Нефть Urals (USD/барр.)",type:"line",data:b.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#f39c12",width:2}},{name:"ВВП реальный (млрд руб.)",type:"line",yAxisIndex:1,data:S.map(c=>[c.date,c.value]),smooth:!0,symbol:"none",lineStyle:{color:"#2ecc71",width:2}}]});const h=_(y,a,d);h.length>0&&U(document.getElementById("chart-ofz"),N(h,"% годовых","#9b59b6"))}function R(){return`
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
          <input type="number" id="period-from" value="1998" min="1900" max="${v}" style="width:80px" disabled />
          <span style="color:var(--text-muted)">—</span>
          <input type="number" id="period-to" value="${v}" min="1900" max="${v}" style="width:80px" disabled />
          <label style="cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="radio" name="period" value="year" />
            <span style="font-size:0.9rem">Только ${v}</span>
          </label>
          <button id="apply-period" class="primary" style="padding:6px 16px">Применить</button>
        </div>
      </div>
    `}async function I(){const a=document.getElementById("refresh-data-btn");a&&(a.disabled=!0,a.textContent="⏳ Обновление..."),await B.refresh(),e.innerHTML="",await it(e)}const $=await B.getLastRefreshTime(),p=$?`обновлено: ${new Date($).toLocaleString("ru-RU")}`:"не обновлялось";e.innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:24px">
      <div>
        <h1 class="page-title" style="margin-bottom:4px">📊 Дашборд экономических кризисов России</h1>
        <p class="page-subtitle" style="margin-bottom:0">Анализ кризисов с 1900 года на основе ${n.length} макроэкономических индикаторов</p>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:0.75rem;color:var(--text-muted)">🔄 ${p}</span>
        <button id="refresh-data-btn" class="primary" style="padding:6px 14px;font-size:0.8rem">⟳ Обновить данные</button>
      </div>
    </div>

    <div class="panel" style="margin-bottom:24px;border-color:${A(s.overallProbability)}">
      <div class="panel-body">
        <div style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
          <div style="text-align:center;flex:0 0 160px">
            <div style="font-size:3rem;font-weight:700;font-family:var(--mono);color:${A(s.overallProbability)}">
              ${s.overallProbability}%
            </div>
            <div style="font-size:0.85rem;color:var(--text-secondary)">
              ${at(s.overallProbability)}
            </div>
            <div style="font-size:0.7rem;color:var(--text-muted);margin-top:4px">
              CI: ${s.confidenceInterval[0]}–${s.confidenceInterval[1]}%
            </div>
          </div>
          <div style="flex:1;min-width:200px">
            <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px">Модели ансамбля:</div>
            ${s.models.map(a=>{const i={logit:"logit",warningScore:"warning-score",esIndex:"es-index",weibull:"weibull"}[a.modelId]||"",m=a.expectedTimeMonths!==void 0?` | E[T] ≈ ${a.expectedTimeMonths} мес.`:"";return`
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                <a href="#/glossary?term=${i}" style="flex:1;font-size:0.85rem;color:var(--text-secondary);text-decoration:none;border-bottom:1px dashed var(--text-muted)">${a.modelName}</a>
                <span style="font-size:0.7rem;color:var(--text-muted)">${m}</span>
                <div style="flex:0 0 120px;height:6px;background:var(--bg-primary);border-radius:3px;overflow:hidden">
                  <div style="height:100%;width:${a.probability}%;background:${A(a.probability)};border-radius:3px;transition:width 0.5s"></div>
                </div>
                <span style="flex:0 0 36px;font-size:0.85rem;font-family:var(--mono);color:${A(a.probability)};text-align:right">${a.probability}%</span>
              </div>
            `}).join("")}
          </div>
        </div>
        <div style="margin-top:12px;font-size:0.75rem;color:var(--text-muted)">
          Данные на: ${s.dataFreshness} | Расчёт: ${new Date(s.timestamp).toLocaleString("ru-RU")}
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
          <span style="flex:0 0 90px;text-align:center">Статус</span>
        </div>
        ${(()=>{const a=i=>({CPI:"%",CPI_ALT:"%",USDRUB:" ₽",OIL_PRICE:" $/барр",RESERVES:" млрд $",M2:" млрд ₽"})[i.indicatorId]||"",d=i=>({critical:"критично",high:"опасно",medium:"внимание",low:"норма"})[i]||i;return s.signals.map(i=>{const m=i.displayValue??i.value;return`
            <div style="display:flex;align-items:center;gap:12px;padding:8px 16px;border-bottom:1px solid var(--border)">
              <a href="#/glossary?term=${i.indicatorId}" style="flex:1;font-size:0.85rem;color:var(--text-primary);text-decoration:none;border-bottom:1px dashed var(--text-muted)">${i.name}</a>
              <span style="flex:0 0 100px;font-family:var(--mono);font-size:0.9rem;color:${i.direction==="above"?"var(--accent)":"var(--accent-blue)"};text-align:right">
                ${m}${a(i)}
              </span>
              <span style="flex:0 0 100px;font-size:0.8rem;color:var(--text-muted);text-align:right">
                ${i.indicatorId==="M2"||i.indicatorId==="IND_PROD"?`темп ${i.value>=0?"+":""}${i.value.toFixed(1)}%`:`${i.direction==="above"?"≤":"≥"} ${i.threshold}${a(i)}`}
              </span>
              <span style="flex:0 0 90px;text-align:center">
                <span class="crisis-badge ${i.severity}">${d(i.severity)}</span>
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
        ${s.actions.map(a=>{const d={monetary:"var(--accent-blue)",fiscal:"var(--accent-yellow)",regulatory:"var(--accent-purple)",capital_controls:"var(--accent)",social:"var(--accent-green)",other:"var(--text-muted)"},i={monetary:"ДКП",fiscal:"Бюджет",regulatory:"Регуляторика",capital_controls:"Валютный контроль",social:"Социальная",other:"Прочее"},m={monetary:"government-response-monetary",fiscal:"government-response-fiscal",capital_controls:"government-response-capital-controls"},b=S=>{const h=m[S],c=i[S]||S,E=d[S]||"var(--text-muted)",x=`font-size:0.7rem;padding:1px 4px;border-radius:2px;background:${E}20;color:${E}`;return h?`<a href="#/glossary?term=${h}" style="${x};text-decoration:none">${c}</a>`:`<span style="${x}">${c}</span>`};return`
            <div style="display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--border)">
              <span style="flex:0 0 55px;font-family:var(--mono);font-size:0.85rem;color:${A(a.probability)};font-weight:600">${a.probability}%</span>
              <div style="flex:1;font-size:0.85rem">${a.name}</div>
              <span style="flex:0 0 90px;text-align:right">${b(a.category)}</span>
              <span style="flex:0 0 100px;text-align:right;font-size:0.8rem;color:var(--text-muted)">${a.timeframe}</span>
            </div>
          `}).join("")}
      </div>
    </div>

    ${R()}

    <div class="card-grid">
      <div class="card">
        <div class="card-title">Всего кризисов</div>
        <div class="card-value warning">${r}</div>
        <div class="card-sub">с 1900 по ${v} год</div>
      </div>
      <div class="card">
        <div class="card-title">Критических</div>
        <div class="card-value negative">${o}</div>
        <div class="card-sub">наивысший уровень угрозы</div>
      </div>
      <div class="card">
        <div class="card-title">Индикаторов</div>
        <div class="card-value" style="color:var(--accent-blue)">${n.length}</div>
        <div class="card-sub">макроэкономических показателей</div>
      </div>
      <div class="card">
        <div class="card-title">Сигналов тревоги</div>
        <div class="card-value" style="color:${A(s.overallProbability)}">${s.signals.filter(a=>a.score>=15).length}</div>
        <div class="card-sub">из ${s.signals.length} индикаторов</div>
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
        <div class="card-title">Безработица (${v})</div>
        <div class="card-value positive">2.7%</div>
        <div class="card-sub">низкий уровень</div>
      </div>
      <div class="card">
        <div class="card-title">Курс USD/RUB (${v})</div>
        <div class="card-value negative">~98</div>
        <div class="card-sub">ослабление рубля</div>
      </div>
      <div class="card">
        <div class="card-title">Госдолг к ВВП</div>
        <div class="card-value warning">25%</div>
        <div class="card-sub">умеренный рост</div>
      </div>
      <div class="card">
        <div class="card-title">ЗВР (${v})</div>
        <div class="card-value positive">$625 млрд</div>
        <div class="card-sub">частично заморожены</div>
      </div>
    </div>

    <div class="chart-container">
      <div class="chart-title">📊 Доходность ОФЗ (10 лет) — % годовых</div>
      <div id="chart-ofz" class="chart-box tall"></div>
    </div>
  `,D(),document.querySelectorAll('input[name="period"]').forEach(a=>{a.addEventListener("change",()=>{const d=document.querySelector('input[name="period"]:checked')?.value,i=document.getElementById("period-from"),m=document.getElementById("period-to"),b=d!=="range";i.disabled=b,m.disabled=b,d==="year"?(i.value=String(v),m.value=String(v)):d==="range"&&(i.value="1998",m.value=String(v))})}),document.getElementById("apply-period").addEventListener("click",D),document.getElementById("refresh-data-btn")?.addEventListener("click",I)}export{it as renderDashboard};
