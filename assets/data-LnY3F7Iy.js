const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-3DtzFk7c.js","assets/index-WlDD0IU8.css"])))=>i.map(i=>d[i]);
import{d as i,_ as v}from"./index-3DtzFk7c.js";async function u(p){const o=await i.getAllIndicators();let s=0;for(const e of o){const t=await i.getIndicator(e.id);s+=t.length}p.innerHTML=`
    <h1 class="page-title">💾 Управление данными</h1>
    <p class="page-subtitle">Импорт, экспорт и управление данными индикаторов</p>

    <div class="card-grid">
      <div class="card">
        <div class="card-title">Индикаторов</div>
        <div class="card-value" style="color:var(--accent-blue)">${o.length}</div>
        <div class="card-sub">в локальной базе</div>
      </div>
      <div class="card">
        <div class="card-title">Измерений</div>
        <div class="card-value" style="color:var(--accent-green)">${s}</div>
        <div class="card-sub">точек данных</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">📥 Импорт данных</div>
      <div class="panel-body">
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:16px">
          Поддерживаются форматы CSV (разделитель ;) и JSON. 
          Формат CSV: <code style="background:var(--bg-primary);padding:2px 6px;border-radius:3px">indicator_id;date;value;source</code>
        </p>
        <div class="data-zone" id="drop-zone">
          <div style="font-size:2rem;margin-bottom:8px">📄</div>
          <div>Перетащите файл сюда или <strong>нажмите для выбора</strong></div>
          <div style="font-size:0.8rem;margin-top:8px">CSV или JSON</div>
          <input type="file" id="file-input" accept=".csv,.json" style="display:none" />
        </div>
        <div id="import-result" style="margin-top:16px"></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">📤 Экспорт данных</div>
      <div class="panel-body">
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:12px">
          Выберите индикаторы для экспорта:
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
          ${o.map(e=>`
            <label style="display:flex;align-items:center;gap:4px;font-size:0.85rem;cursor:pointer">
              <input type="checkbox" class="export-check" value="${e.id}" checked />
              ${e.name}
            </label>
          `).join("")}
        </div>
        <div style="display:flex;gap:8px">
          <button class="primary" id="export-json">Экспорт JSON</button>
          <button id="export-csv">Экспорт CSV</button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header">🗄️ Управление хранилищем</div>
      <div class="panel-body">
        <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:12px">
          Очистка всех данных и сброс к seed-данным.
        </p>
        <button id="reset-data" style="background:#c0392b;color:#fff">Сбросить все данные</button>
      </div>
    </div>
  `;const r=document.getElementById("drop-zone"),c=document.getElementById("file-input");r.addEventListener("click",()=>c.click()),r.addEventListener("dragover",e=>{e.preventDefault(),r.classList.add("dragover")}),r.addEventListener("dragleave",()=>r.classList.remove("dragover")),r.addEventListener("drop",e=>{e.preventDefault(),r.classList.remove("dragover");const t=e.dataTransfer?.files[0];t&&l(t)}),c.addEventListener("change",()=>{const e=c.files?.[0];e&&l(e)});async function l(e){const t=document.getElementById("import-result");t.innerHTML='<div style="color:var(--text-secondary)">Импорт...</div>';const a=await i.importData(e);a.success?(t.innerHTML=`<div style="color:var(--accent-green)">✅ Импортировано: ${a.imported}, пропущено: ${a.skipped}</div>`,setTimeout(()=>window.location.reload(),1500)):t.innerHTML=`<div style="color:var(--accent)">❌ Ошибка: ${a.errors.join("; ")}</div>`}document.getElementById("export-json")?.addEventListener("click",async()=>{const e=Array.from(document.querySelectorAll(".export-check:checked")).map(n=>n.value);if(e.length===0)return;const t=await i.exportData(e,"json"),a=URL.createObjectURL(t),d=document.createElement("a");d.href=a,d.download="econ-data.json",d.click(),URL.revokeObjectURL(a)}),document.getElementById("export-csv")?.addEventListener("click",async()=>{const e=Array.from(document.querySelectorAll(".export-check:checked")).map(n=>n.value);if(e.length===0)return;const t=await i.exportData(e,"csv"),a=URL.createObjectURL(t),d=document.createElement("a");d.href=a,d.download="econ-data.csv",d.click(),URL.revokeObjectURL(a)}),document.getElementById("reset-data")?.addEventListener("click",async()=>{if(!confirm("Очистить все данные и загрузить seed-данные?"))return;const{clearAll:e}=await v(async()=>{const{clearAll:a}=await import("./index-3DtzFk7c.js").then(d=>d.b);return{clearAll:a}},__vite__mapDeps([0,1]));await e();const{loadSeedData:t}=await v(async()=>{const{loadSeedData:a}=await import("./index-3DtzFk7c.js").then(d=>d.i);return{loadSeedData:a}},__vite__mapDeps([0,1]));await t(),window.location.reload()})}export{u as renderData};
