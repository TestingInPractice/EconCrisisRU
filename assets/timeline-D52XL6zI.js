import{d as o,S as p}from"./index-Bh56Hh-9.js";function c(i){return{critical:"Критический",high:"Высокий",medium:"Средний",low:"Низкий"}[i]||i}function v(i){return{default:"Дефолт",hyperinflation:"Гиперинфляция",recession:"Рецессия",currency:"Валютный кризис",structural:"Структурный кризис",agricultural:"Сельскохозяйственный"}[i]||i}async function g(i){const s=(await o.getCrisisEvents()).length>0?await o.getCrisisEvents():p,d=1895,l=2030-d;i.innerHTML=`
    <h1 class="page-title">⏳ Хронология экономических кризисов России</h1>
    <p class="page-subtitle">${s.length} кризисов с 1900 по 2026 год</p>

    <div class="timeline-bar">
      ${Array.from({length:14},(t,r)=>{const e=1900+r*10;return`<span class="timeline-year" style="left:${(e-d)/l*100}%">${e}</span>`}).join("")}
      ${s.map(t=>{const r=(t.yearStart-d)/l*100,e=Math.max((t.yearEnd-t.yearStart)/l*100,1),a=t.severity==="critical"?"#e74c3c":t.severity==="high"?"#f39c12":t.severity==="medium"?"#3498db":"#2ecc71";return`
          <div class="timeline-event" style="left:${r}%;width:${e}%;background:${a}" data-id="${t.id}"></div>
          <div class="timeline-label" style="left:${r}%">${t.name}</div>
        `}).join("")}
    </div>

    <div id="crisis-detail" class="card-grid">
      ${s.map(t=>`
        <div class="card crisis-card" data-id="${t.id}" style="cursor:pointer">
          <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px">
            <div class="card-title" style="font-size:0.9rem;text-transform:none;letter-spacing:0">
              ${t.name}
            </div>
            <span class="crisis-badge ${t.severity}">${c(t.severity)}</span>
          </div>
          <div style="margin-bottom:8px">
            <span class="crisis-type">${v(t.type)}</span>
            <span style="color:var(--text-muted);font-size:0.8rem;margin-left:8px">${t.yearStart}–${t.yearEnd}</span>
          </div>
          <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:8px">${t.description}</p>
          ${t.causes.length>0?`
            <div style="font-size:0.8rem;color:var(--text-muted)">
              <strong>Причины:</strong> ${t.causes.join(", ")}
            </div>
          `:""}
        </div>
      `).join("")}
    </div>

    <div class="panel" id="crisis-detailed-view" style="display:none">
      <div class="panel-header" id="crisis-detailed-title"></div>
      <div class="panel-body" id="crisis-detailed-body"></div>
    </div>
  `,i.querySelectorAll(".crisis-card").forEach(t=>{t.addEventListener("click",async()=>{const r=t.getAttribute("data-id"),e=s.find(n=>n.id===r);if(!e)return;const a=document.getElementById("crisis-detailed-view");a.style.display="block",document.getElementById("crisis-detailed-title").textContent=e.name,document.getElementById("crisis-detailed-body").innerHTML=`
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div>
            <strong style="color:var(--text-muted)">Тип:</strong>
            <div>${v(e.type)}</div>
          </div>
          <div>
            <strong style="color:var(--text-muted)">Период:</strong>
            <div>${e.yearStart}–${e.yearEnd}</div>
          </div>
          <div>
            <strong style="color:var(--text-muted)">Серьёзность:</strong>
            <div><span class="crisis-badge ${e.severity}">${c(e.severity)}</span></div>
          </div>
          <div>
            <strong style="color:var(--text-muted)">Связанные индикаторы:</strong>
            <div style="font-size:0.85rem">${e.indicators.join(", ")}</div>
          </div>
        </div>
        <div style="margin-top:16px">
          <strong style="color:var(--text-muted)">Описание:</strong>
          <p style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px">${e.description}</p>
        </div>
        <div style="margin-top:16px">
          <strong style="color:var(--text-muted)">Причины:</strong>
          <ul style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;padding-left:20px">
            ${e.causes.map(n=>`<li>${n}</li>`).join("")}
          </ul>
        </div>
        <div style="margin-top:16px">
          <strong style="color:var(--text-muted)">Последствия:</strong>
          <ul style="color:var(--text-secondary);font-size:0.9rem;margin-top:4px;padding-left:20px">
            ${e.consequences.map(n=>`<li>${n}</li>`).join("")}
          </ul>
        </div>
      `,a.scrollIntoView({behavior:"smooth"})})})}export{g as renderTimeline};
