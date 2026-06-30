(function(){
"use strict";
var KK = (window.KK = window.KK || {});
/* ============================================================
   КОТОКОД · kk-tools.js
   Продакшн-инструменты редактора для школы:
   • выравнивание и распределение блоков;
   • менеджер уроков (несколько именованных уроков в localStorage);
   • поиск по библиотеке компонентов.
   ЗАГРУЖАЕТСЯ ПОСЛЕ kk-crud.js (snapshot/curSlide/getBlock/scheduleSave).
   ============================================================ */

/* ---------- Выравнивание и распределение ---------- */
// mode: left|hcenter|right|top|vcenter|bottom
// один блок → выравнивание по слайду; несколько → по габаритам выделения
function alignBlocks(mode){
  const blocks = KK.state.selected.map(getBlock).filter(Boolean);
  if(!blocks.length){ showToast('Выберите блок','error'); return; }
  commit({
    affects: ['stage','props'],
    mutate: function(){
      if(blocks.length === 1){
        const b = blocks[0];
        if(mode==='left')         b.x = 0;
        else if(mode==='right')   b.x = STAGE_W - b.width;
        else if(mode==='hcenter') b.x = Math.round(STAGE_W/2 - b.width/2);
        else if(mode==='top')     b.y = 0;
        else if(mode==='bottom')  b.y = STAGE_H - b.height;
        else if(mode==='vcenter') b.y = Math.round(STAGE_H/2 - b.height/2);
      } else {
        const minX = Math.min(...blocks.map(b=>b.x));
        const maxX = Math.max(...blocks.map(b=>b.x + b.width));
        const minY = Math.min(...blocks.map(b=>b.y));
        const maxY = Math.max(...blocks.map(b=>b.y + b.height));
        const cx = (minX+maxX)/2, cy = (minY+maxY)/2;
        blocks.forEach(b=>{
          if(mode==='left')         b.x = Math.round(minX);
          else if(mode==='right')   b.x = Math.round(maxX - b.width);
          else if(mode==='hcenter') b.x = Math.round(cx - b.width/2);
          else if(mode==='top')     b.y = Math.round(minY);
          else if(mode==='bottom')  b.y = Math.round(maxY - b.height);
          else if(mode==='vcenter') b.y = Math.round(cy - b.height/2);
        });
      }
    }
  });
}

// axis: 'h' | 'v' — равные промежутки между блоками (крайние на месте)
function distributeBlocks(axis){
  const blocks = KK.state.selected.map(getBlock).filter(Boolean);
  if(blocks.length < 3){ showToast('Нужно выбрать ≥3 блоков','error'); return; }
  commit({
    affects: ['stage','props'],
    mutate: function(){
      if(axis === 'h'){
        blocks.sort((a,b)=>a.x - b.x);
        const left = blocks[0].x;
        const last = blocks[blocks.length-1];
        const right = last.x + last.width;
        const totalW = blocks.reduce((s,b)=>s + b.width, 0);
        const gap = (right - left - totalW) / (blocks.length - 1);
        let x = left;
        blocks.forEach(b=>{ b.x = Math.round(x); x += b.width + gap; });
      } else {
        blocks.sort((a,b)=>a.y - b.y);
        const top = blocks[0].y;
        const last = blocks[blocks.length-1];
        const bottom = last.y + last.height;
        const totalH = blocks.reduce((s,b)=>s + b.height, 0);
        const gap = (bottom - top - totalH) / (blocks.length - 1);
        let y = top;
        blocks.forEach(b=>{ b.y = Math.round(y); y += b.height + gap; });
      }
    }
  });
}

// дублировать все выбранные блоки (со смещением)
function duplicateSelected(){
  const blocks = KK.state.selected.map(getBlock).filter(Boolean);
  if(!blocks.length) return;
  commit({
    affects: ['stage','props'],
    mutate: function(){
      let maxZ = topZ(curSlide());
      const ids = [];
      blocks.forEach(src=>{
        const c = JSON.parse(JSON.stringify(src));
        c.id = uid('block'); c.x += NUDGE_OFFSET; c.y += NUDGE_OFFSET; c.zIndex = ++maxZ;
        curSlide().blocks.push(c); ids.push(c.id);
      });
      KK.state.selected = ids;
    }
  });
}

// HTML-секция выравнивания для панели свойств (count = число выбранных)
function alignSection(count){
  const ab = (m,ic,t)=>`<button class="align-btn" onclick="alignBlocks('${m}')" title="${t}">${icon(ic,16)}</button>`;
  const db = (a,ic,t)=>`<button class="align-btn" onclick="distributeBlocks('${a}')" title="${t}"${count<3?' disabled':''}>${icon(ic,16)}</button>`;
  const scope = count>1 ? 'по выделению' : 'по слайду';
  return `<div class="section"><div class="section__title">${icon('align-center')}Выравнивание <span class="sec-hint">${scope}</span></div>
    <div class="align-row">
      ${ab('left','align-left','Слева')}${ab('hcenter','align-center','По центру (гор.)')}${ab('right','align-right','Справа')}
      ${ab('top','align-top','Сверху')}${ab('vcenter','align-middle','По центру (верт.)')}${ab('bottom','align-bottom','Снизу')}
    </div>
    <div class="align-row" style="margin-top:7px">
      ${db('h','distribute-h','Распределить по горизонтали')}${db('v','distribute-v','Распределить по вертикали')}
    </div>
  </div>`;
}

/* ---------- Менеджер уроков (несколько уроков) ---------- */
const LESSONS_KEY = 'kotokod_lessons_v1';   // индекс уроков (метаданные)
const LESSON_PREFIX = 'kotokod_lesson_';    // данные каждого урока

function getLessonsIndex(){ try{ return JSON.parse(localStorage.getItem(LESSONS_KEY)) || []; }catch(e){ return []; } }
function setLessonsIndex(idx){ try{ localStorage.setItem(LESSONS_KEY, JSON.stringify(idx)); }catch(e){ showToast('Нет места в хранилище','error'); } }

function fmtDate(iso){
  try{ const d = new Date(iso);
    return d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
  }catch(e){ return ''; }
}

// сохранить текущий проект как новый именованный урок
function saveLessonAs(){
  const name = prompt('Название урока:', KK.project.name || 'Мой урок');
  if(name == null) return;
  const id = uid('lesson');
  KK.project.name = (name || 'Без названия').trim();
  KK.project.modified = nowISO();
  try{
    localStorage.setItem(LESSON_PREFIX + id, JSON.stringify(KK.project));
    const idx = getLessonsIndex();
    idx.unshift({ id, name: KK.project.name, modified: KK.project.modified, slides: KK.project.slides.length });
    setLessonsIndex(idx);
    scheduleSave();
    const pn = document.getElementById('projName'); if(pn) pn.value = KK.project.name;
    showToast('Урок сохранён в «Мои уроки»','success');
    if(document.getElementById('lessonsModal').classList.contains('show')) renderLessons();
  }catch(e){ showToast('Нет места в хранилище','error'); }
}

// перезаписать существующий урок текущим состоянием
function updateLesson(id, ev){
  if(ev) ev.stopPropagation();
  KK.project.modified = nowISO();
  try{
    localStorage.setItem(LESSON_PREFIX + id, JSON.stringify(KK.project));
    const idx = getLessonsIndex().map(l=> l.id===id ? Object.assign(l,{ name:KK.project.name, modified:KK.project.modified, slides:KK.project.slides.length }) : l);
    setLessonsIndex(idx);
    renderLessons();
    showToast('Урок обновлён','success');
  }catch(e){ showToast('Нет места в хранилище','error'); }
}

function openLesson(id){
  const raw = localStorage.getItem(LESSON_PREFIX + id);
  if(!raw){ showToast('Урок не найден','error'); return; }
  if(!confirm('Открыть этот урок? Текущий останется в автосохранении и в «Моих уроках», если был туда сохранён.')) return;
  try{
    snapshot();
    KK.project = JSON.parse(raw);
    KK.state.current = 0; KK.state.selected = [];
    scheduleSave(); renderAll();
    const pn = document.getElementById('projName'); if(pn) pn.value = KK.project.name || '';
    closeModal('lessonsModal');
    showToast('Урок открыт','success');
  }catch(e){ showToast('Ошибка открытия урока','error'); }
}

function deleteLesson(id, ev){
  if(ev) ev.stopPropagation();
  if(!confirm('Удалить урок из «Моих уроков»? Действие необратимо.')) return;
  localStorage.removeItem(LESSON_PREFIX + id);
  setLessonsIndex(getLessonsIndex().filter(l=>l.id !== id));
  renderLessons();
  showToast('Урок удалён');
}

function renderLessons(){
  const idx = getLessonsIndex();
  const grid = document.getElementById('lessonsGrid');
  const head = `<div class="tpl-card lesson-new" onclick="saveLessonAs()">
      <div class="ic">${icon('plus',30)}</div><h4>Сохранить текущий…</h4><p>Добавить открытый урок в «Мои уроки»</p></div>`;
  const cards = idx.length ? idx.map(l=>`<div class="tpl-card lesson-card" onclick="openLesson('${l.id}')" title="Открыть «${esc(l.name)}»">
      <div class="lesson-card__top">
        <span class="lesson-badge">${icon('layers',12)} ${l.slides}</span>
        <span class="lesson-tools">
          <button class="lesson-mini" onclick="updateLesson('${l.id}',event)" title="Перезаписать текущим">${icon('save',13)}</button>
          <button class="lesson-mini del" onclick="deleteLesson('${l.id}',event)" title="Удалить">${icon('trash',13)}</button>
        </span>
      </div>
      <h4>${esc(l.name)}</h4><p>${esc(fmtDate(l.modified))}</p></div>`).join('')
    : `<div class="lessons-empty">${icon('book',34)}<div>Пока нет сохранённых уроков.<br>Нажми «Сохранить текущий…», чтобы начать свою библиотеку уроков.</div></div>`;
  grid.innerHTML = head + cards;
}

function openLessons(){
  renderLessons();
  document.getElementById('lessonsModal').classList.add('show');
}

/* ---------- Поиск по библиотеке компонентов ---------- */
function filterLibrary(q){
  const term = (q||'').trim().toLowerCase();
  document.querySelectorAll('#libBody .lib-card').forEach(card=>{
    const hay = (card.getAttribute('data-search') || '').toLowerCase();
    card.style.display = (!term || hay.indexOf(term) !== -1) ? '' : 'none';
  });
  // скрыть пустые секции
  document.querySelectorAll('#libBody .lib-sec').forEach(sec=>{
    const any = Array.prototype.some.call(sec.querySelectorAll('.lib-card'), c=>c.style.display !== 'none');
    sec.style.display = any ? '' : 'none';
  });
}

// --- Экспорт в window ---
// Приватные (только внутри файла): LESSONS_KEY, LESSON_PREFIX,
//   getLessonsIndex, setLessonsIndex, fmtDate, renderLessons
window.alignBlocks = alignBlocks;
window.distributeBlocks = distributeBlocks;
window.duplicateSelected = duplicateSelected;
window.alignSection = alignSection;
window.saveLessonAs = saveLessonAs;
window.updateLesson = updateLesson;
window.openLesson = openLesson;
window.deleteLesson = deleteLesson;
window.openLessons = openLessons;
window.filterLibrary = filterLibrary;
})();
