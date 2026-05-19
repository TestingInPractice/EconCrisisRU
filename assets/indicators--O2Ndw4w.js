import{d as g,a as f}from"./index-Bh56Hh-9.js";import{a as u,t as x,i as C}from"./chart-BQQYWKUs.js";async function I(v){try{const n=await g.getAllIndicators(),s=n.length>0?n:f;v.innerHTML=`
      <h1 class="page-title">📈 Макроэкономические индикаторы</h1>
      <p class="page-subtitle">Выберите показатель для просмотра динамики</p>
    `;let a="CPI";const l=document.createElement("div");l.style.display="flex",l.style.gap="24px",l.style.flexWrap="wrap";const d=document.createElement("div");d.className="panel",d.style.flex="0 0 300px",d.style.maxHeight="80vh",d.style.overflowY="auto";const p=document.createElement("div");p.className="panel-header",p.textContent=`Показатели (${s.length})`,d.appendChild(p);const c=document.createElement("div");c.className="panel-body",c.style.padding="0",c.id="indicator-list";const m=new Map;for(const e of s){const t=document.createElement("div");t.className="indicator-item",t.dataset.id=e.id,t.innerHTML=`
        <div>
          <div class="indicator-name">${e.name}</div>
          <div class="indicator-unit">${e.unit}</div>
        </div>
        <span class="indicator-category">${e.category}</span>
      `,e.id===a&&(t.style.background="var(--bg-hover)"),c.appendChild(t),m.set(e.id,t)}d.appendChild(c),l.appendChild(d);const r=document.createElement("div");r.style.flex="1",r.style.minWidth="400px",r.innerHTML=`
      <div class="chart-container">
        <div class="chart-title" id="detail-title">${s.find(e=>e.id===a)?.name||""}</div>
        <div id="chart-detail" class="chart-box tall"></div>
      </div>
      <div class="panel">
        <div class="panel-header">Описание</div>
        <div class="panel-body" id="detail-desc" style="color:var(--text-secondary); font-size:0.9rem">
          ${s.find(e=>e.id===a)?.description||""}
        </div>
      </div>
      <div class="panel">
        <div class="panel-header">Источник данных</div>
        <div class="panel-body" id="detail-source" style="color:var(--text-secondary); font-size:0.9rem">
          ${s.find(e=>e.id===a)?.source||""}
        </div>
      </div>
    `,l.appendChild(r),v.appendChild(l);async function y(e){const t=s.find(i=>i.id===e);if(!t)return;document.getElementById("detail-title").textContent=t.name,document.getElementById("detail-desc").textContent=t.description,document.getElementById("detail-source").textContent=t.source;const o=document.getElementById("chart-detail");o.innerHTML="";try{const i=await g.getIndicator(e);i.length>0?u(o,x(i,t.unit,C(t.category))):o.innerHTML='<div style="text-align:center;padding:40px;color:var(--text-muted)">Нет данных</div>'}catch(i){o.innerHTML=`<div style="text-align:center;padding:40px;color:var(--accent)">Ошибка: ${i instanceof Error?i.message:String(i)}</div>`}for(const[i,h]of m)h.style.background=i===e?"var(--bg-hover)":""}await y(a),c.addEventListener("click",e=>{const t=e.target.closest(".indicator-item");t&&(a=t.dataset.id||a,y(a))})}catch(n){v.innerHTML=`
      <div class="page-title">❌ Ошибка</div>
      <div class="panel" style="border-color:var(--accent)">
        <div class="panel-body" style="color:var(--accent)">
          <p>${n instanceof Error?n.message:String(n)}</p>
          <p style="margin-top:12px;font-size:0.85rem;color:var(--text-muted)">Перезагрузите с очисткой кеша: Cmd+Shift+R</p>
        </div>
      </div>
    `}}export{I as renderIndicators};
