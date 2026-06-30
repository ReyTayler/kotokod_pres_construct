(function(){
"use strict";
var KK = (window.KK = window.KK || {});
/* ============================================================
   4. УПРАВЛЕНИЕ СОСТОЯНИЕМ (CRUD + история)
   ============================================================ */
function loadState(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){ KK.project = JSON.parse(raw); return true; }
  }catch(e){ console.warn('Не удалось загрузить:', e); }
  return false;
}

// сохранение с индикатором (debounce)
function scheduleSave(){
  const el = document.getElementById('saveState');
  el.classList.add('saving');
  document.getElementById('saveLabel').textContent = 'Сохранение…';
  clearTimeout(KK.state.saveTimer);
  KK.state.saveTimer = setTimeout(()=>{
    try{
      KK.project.modified = nowISO();
      localStorage.setItem(STORE_KEY, JSON.stringify(KK.project));
    }catch(e){ showToast('Ошибка сохранения (нет места?)','error'); }
    el.classList.remove('saving');
    document.getElementById('saveLabel').textContent = 'Сохранено';
  }, SAVE_DEBOUNCE);
}
function saveNow(){ scheduleSave(); showToast('Урок сохранён','success'); }

// снимок в историю (вызывать ПЕРЕД изменением).
// key — необязательный идентификатор «серии» однотипных правок (набор текста,
// тяга слайдера, нудж стрелками): повторные снимки с тем же key в пределах окна
// не плодят новых записей → одна осмысленная отмена на всю серию.
function snapshot(key){
  const C = KK.state._coalesce;
  if(key){
    const now = Date.now();
    if(C.key===key && (now - C.t) < COALESCE_MS){ C.t = now; return; }
    C.key = key; C.t = now;
  } else {
    C.key = null;  // обычное действие завершает любую серию
  }
  try{
    KK.state.undoStack.push(JSON.stringify(KK.project));
    if(KK.state.undoStack.length > HISTORY_LIMIT) KK.state.undoStack.shift();
    KK.state.redoStack.length = 0;
    updateHistoryButtons();
  }catch(e){}
}
function undo(){
  if(!KK.state.undoStack.length) return;
  KK.state.redoStack.push(JSON.stringify(KK.project));
  KK.project = JSON.parse(KK.state.undoStack.pop());
  fixSelectionAfterRestore();
  scheduleSave(); renderAll(); updateHistoryButtons();
}
function redo(){
  if(!KK.state.redoStack.length) return;
  KK.state.undoStack.push(JSON.stringify(KK.project));
  KK.project = JSON.parse(KK.state.redoStack.pop());
  fixSelectionAfterRestore();
  scheduleSave(); renderAll(); updateHistoryButtons();
}
function fixSelectionAfterRestore(){
  if(KK.state.current >= KK.project.slides.length) KK.state.current = KK.project.slides.length-1;
  if(KK.state.current < 0) KK.state.current = 0;
  KK.state.selected = [];
}
function updateHistoryButtons(){
  document.getElementById('undoBtn').disabled = !KK.state.undoStack.length;
  document.getElementById('redoBtn').disabled = !KK.state.redoStack.length;
}

// фабрики
function newBlock(type, x, y){
  const def = KK.BLOCKS[type];
  return synthBlock(type, {
    x: Math.round(x!=null?x:STAGE_W/2 - def.w/2),
    y: Math.round(y!=null?y:STAGE_H/2 - def.h/2),
    zIndex: topZ(curSlide())+1
  });
}
function newSlide(){
  return {
    id: uid('slide'), order: KK.project.slides.length,
    background:{ type:'gradient', value:GRADIENTS[5], image:null, opacity:1 },
    transition:'fade', notes:'', blocks:[]
  };
}

function curSlide(){ return KK.project.slides[KK.state.current]; }
function getBlock(id){ return curSlide().blocks.find(b=>b.id===id); }

// слайды
function addSlide(){
  commit({
    affects: ['all'],
    mutate: function(){
      KK.project.slides.push(newSlide());
      KK.state.current = KK.project.slides.length-1;
      KK.state.selected = [];
    }
  });
  showToast('Слайд добавлен','success');
}
function duplicateSlide(i){
  commit({
    affects: ['all'],
    mutate: function(){
      const copy = JSON.parse(JSON.stringify(KK.project.slides[i]));
      copy.id = uid('slide');
      copy.blocks.forEach(b=>b.id=uid('block'));
      KK.project.slides.splice(i+1,0,copy);
      KK.state.current = i+1; KK.state.selected = [];
    }
  });
  showToast('Слайд продублирован','success');
}
function deleteSlide(i){
  if(KK.project.slides.length<=1){ showToast('Нельзя удалить последний слайд','error'); return; }
  commit({
    affects: ['all'],
    mutate: function(){
      KK.project.slides.splice(i,1);
      if(KK.state.current>=KK.project.slides.length) KK.state.current=KK.project.slides.length-1;
      KK.state.selected=[];
    }
  });
  showToast('Слайд удалён');
}
function gotoSlide(i){
  i = clamp(i,0,KK.project.slides.length-1);
  if(i===KK.state.current) return;
  KK.state.current=i; KK.state.selected=[];
  renderAll();
}
function moveSlide(from,to){
  if(to<0||to>=KK.project.slides.length||from===to) return;
  commit({
    affects: ['all'],
    mutate: function(){
      const [s]=KK.project.slides.splice(from,1);
      KK.project.slides.splice(to,0,s);
      KK.state.current=to;
    }
  });
}

// блоки
function addBlockAt(type,x,y){
  commit({
    affects: ['all'],
    mutate: function(){
      const b = newBlock(type,x,y);
      curSlide().blocks.push(b);
      KK.state.selected=[b.id];
    }
  });
}
function deleteSelected(){
  if(!KK.state.selected.length) return;
  commit({
    affects: ['all'],
    mutate: function(){
      curSlide().blocks = curSlide().blocks.filter(b=>!KK.state.selected.includes(b.id));
      KK.state.selected=[];
    }
  });
}
function duplicateBlock(id){
  const b = getBlock(id); if(!b) return;
  commit({
    affects: ['all'],
    mutate: function(){
      const c = JSON.parse(JSON.stringify(b));
      c.id=uid('block'); c.x+=NUDGE_OFFSET; c.y+=NUDGE_OFFSET;
      c.zIndex = topZ(curSlide())+1;
      curSlide().blocks.push(c);
      KK.state.selected=[c.id];
    }
  });
}
function changeZ(id,dir){
  const b=getBlock(id); if(!b) return;
  commit({
    affects: ['all'],
    mutate: function(){
      if(dir>0) b.zIndex = topZ(curSlide())+1;
      else b.zIndex = Math.min(...curSlide().blocks.map(x=>x.zIndex||0))-1;
    }
  });
}


function pasteClipboard(){
  if(!KK.state.clipboard||!KK.state.clipboard.length) return;
  commit({
    affects: ['stage','props'],
    mutate: function(){
      const ids=[];
      const maxZ=topZ(curSlide());
      KK.state.clipboard.forEach((src,i)=>{
        const c=JSON.parse(JSON.stringify(src));
        c.id=uid('block'); c.x+=NUDGE_OFFSET; c.y+=NUDGE_OFFSET; c.zIndex=maxZ+1+i;
        curSlide().blocks.push(c); ids.push(c.id);
      });
      KK.state.selected=ids;
    }
  });
  showToast('📌 Вставлено: '+KK.state.selected.length);
}

/* ============================================================
   DISPATCH-ХЕЛПЕРЫ (батч-рендер + единая транзакция)
   ============================================================ */

// синхронный рендер заявленных областей
function renderRegions(set){
  if(!set || !set.size) return;
  if(set.has('all')){ renderAll(); return; }
  if(set.has('stage'))  renderStage();
  if(set.has('slides')) renderSlidesList();
  if(set.has('props'))  renderProps();
}

// батч-рендер через requestAnimationFrame (коалесинг быстрых правок в один кадр)
function scheduleRender(regions){
  if(!KK._renderQueue) KK._renderQueue = new Set();
  (regions||[]).forEach(function(r){ KK._renderQueue.add(r); });
  if(KK._rafId) return;
  KK._rafId = requestAnimationFrame(function(){
    var q = KK._renderQueue; KK._renderQueue = null; KK._rafId = 0;
    renderRegions(q);
  });
}
KK.scheduleRender = scheduleRender;

// единая «транзакция»: снимок истории → мутация → автосохранение → СИНХРОННЫЙ рендер областей.
// affects — массив из 'stage'|'slides'|'props'|'all'. history — ключ коалесинга снимка (необяз.).
function commit(opts){
  snapshot(opts && opts.history);
  if(opts && opts.mutate) opts.mutate(KK.project);
  scheduleSave();
  renderRegions(new Set((opts && opts.affects) || ['stage','slides','props']));
}
KK.store = { commit: commit, scheduleRender: scheduleRender, renderRegions: renderRegions };

// --- Экспорт в window ---
// Приватные (только внутри файла): fixSelectionAfterRestore, renderRegions, scheduleRender
window.loadState = loadState;
window.scheduleSave = scheduleSave;
window.saveNow = saveNow;
window.snapshot = snapshot;
window.undo = undo;
window.redo = redo;
window.updateHistoryButtons = updateHistoryButtons;
window.newBlock = newBlock;
window.newSlide = newSlide;
window.curSlide = curSlide;
window.getBlock = getBlock;
window.addSlide = addSlide;
window.duplicateSlide = duplicateSlide;
window.deleteSlide = deleteSlide;
window.gotoSlide = gotoSlide;
window.moveSlide = moveSlide;
window.addBlockAt = addBlockAt;
window.deleteSelected = deleteSelected;
window.duplicateBlock = duplicateBlock;
window.changeZ = changeZ;
window.pasteClipboard = pasteClipboard;
window.commit = commit;
})();
