"use strict";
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
  }, 350);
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
    if(C.key===key && (now - C.t) < 700){ C.t = now; return; }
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
  const slide = curSlide();
  const maxZ = slide.blocks.reduce((m,b)=>Math.max(m,b.zIndex||0), 0);
  return {
    id: uid('block'), type,
    x: Math.round((x!=null?x:STAGE_W/2 - def.w/2)),
    y: Math.round((y!=null?y:STAGE_H/2 - def.h/2)),
    width: def.w, height: def.h, zIndex: maxZ+1, rotation:0,
    content: JSON.parse(JSON.stringify(def.content)),
    style: JSON.parse(JSON.stringify(def.style))
  };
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
  snapshot();
  KK.project.slides.push(newSlide());
  KK.state.current = KK.project.slides.length-1;
  KK.state.selected = [];
  scheduleSave(); renderAll();
  showToast('Слайд добавлен','success');
}
function duplicateSlide(i){
  snapshot();
  const copy = JSON.parse(JSON.stringify(KK.project.slides[i]));
  copy.id = uid('slide');
  copy.blocks.forEach(b=>b.id=uid('block'));
  KK.project.slides.splice(i+1,0,copy);
  KK.state.current = i+1; KK.state.selected = [];
  scheduleSave(); renderAll();
  showToast('Слайд продублирован','success');
}
function deleteSlide(i){
  if(KK.project.slides.length<=1){ showToast('Нельзя удалить последний слайд','error'); return; }
  snapshot();
  KK.project.slides.splice(i,1);
  if(KK.state.current>=KK.project.slides.length) KK.state.current=KK.project.slides.length-1;
  KK.state.selected=[];
  scheduleSave(); renderAll();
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
  snapshot();
  const [s]=KK.project.slides.splice(from,1);
  KK.project.slides.splice(to,0,s);
  KK.state.current=to;
  scheduleSave(); renderAll();
}

// блоки
function addBlockAt(type,x,y){
  snapshot();
  const b = newBlock(type,x,y);
  curSlide().blocks.push(b);
  KK.state.selected=[b.id];
  scheduleSave(); renderAll();
}
function deleteSelected(){
  if(!KK.state.selected.length) return;
  snapshot();
  curSlide().blocks = curSlide().blocks.filter(b=>!KK.state.selected.includes(b.id));
  KK.state.selected=[];
  scheduleSave(); renderAll();
}
function duplicateBlock(id){
  const b = getBlock(id); if(!b) return;
  snapshot();
  const c = JSON.parse(JSON.stringify(b));
  c.id=uid('block'); c.x+=20; c.y+=20;
  c.zIndex = curSlide().blocks.reduce((m,x)=>Math.max(m,x.zIndex||0),0)+1;
  curSlide().blocks.push(c);
  KK.state.selected=[c.id];
  scheduleSave(); renderAll();
}
function changeZ(id,dir){
  const b=getBlock(id); if(!b) return;
  snapshot();
  const zs = curSlide().blocks.map(x=>x.zIndex||0);
  if(dir>0) b.zIndex = Math.max(...zs)+1;
  else b.zIndex = Math.min(...zs)-1;
  scheduleSave(); renderAll();
}


function pasteClipboard(){
  if(!KK.state.clipboard||!KK.state.clipboard.length) return;
  snapshot();
  const ids=[];
  const maxZ=curSlide().blocks.reduce((m,b)=>Math.max(m,b.zIndex||0),0);
  KK.state.clipboard.forEach((src,i)=>{
    const c=JSON.parse(JSON.stringify(src));
    c.id=uid('block'); c.x+=20; c.y+=20; c.zIndex=maxZ+1+i;
    curSlide().blocks.push(c); ids.push(c.id);
  });
  KK.state.selected=ids;
  scheduleSave(); renderStage(); renderProps();
  showToast('📌 Вставлено: '+ids.length);
}
