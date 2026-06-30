(function(){
"use strict";
var KK = (window.KK = window.KK || {});
/* ============================================================
   6. DRAG & DROP / РЕСАЙЗ / ВЫДЕЛЕНИЕ (Pointer Events)
   ============================================================ */
// преобразование координат экрана → координаты сцены
function toStageCoords(clientX, clientY){
  const r = document.getElementById('stage').getBoundingClientRect();
  return { x:(clientX-r.left)/KK.state.zoom, y:(clientY-r.top)/KK.state.zoom };
}

// drop из палитры
function initCanvasDrop(){
  const stage = document.getElementById('stage');
  const scroll = document.getElementById('canvasScroll');
  ['dragenter','dragover'].forEach(ev=> scroll.addEventListener(ev, e=>{
    if(e.dataTransfer.types.includes('text/block-type')){ e.preventDefault(); e.dataTransfer.dropEffect='copy'; }
  }));
  scroll.addEventListener('drop', e=>{
    const type = e.dataTransfer.getData('text/block-type');
    if(!type) return;
    e.preventDefault();
    const p = toStageCoords(e.clientX, e.clientY);
    const def = KK.BLOCKS[type];
    addBlockAt(type, clamp(p.x-def.w/2,0,STAGE_W-def.w), clamp(p.y-def.h/2,0,STAGE_H-def.h));
  });
  // клик по пустому месту сцены — снять выделение (в режиме Moveable этим занимается Selecto)
  stage.addEventListener('pointerdown', e=>{
    if(KK.state.HAS_MOVEABLE) return;
    if(e.target===stage || e.target.classList.contains('grid')){
      if(KK.state.selected.length){ KK.state.selected=[]; renderStage(); renderProps(); }
    }
  });
}

// навешиваем обработчики на блоки (перемещение + ресайз + выбор)
function attachBlockEvents(){
  // Когда активен Moveable+Selecto — выбор/перетаскивание/ресайз делают они (см. setupInteractions).
  if(KK.state.HAS_MOVEABLE) return;
  document.querySelectorAll('.cblock').forEach(el=>{
    const id = el.dataset.id;
    // выбор + начало перетаскивания
    el.addEventListener('pointerdown', e=>{
      if(e.target.classList.contains('handle')) return; // ресайз обрабатывается отдельно
      e.stopPropagation();
      const multi = e.shiftKey || e.ctrlKey || e.metaKey;
      if(multi){
        if(KK.state.selected.includes(id)) KK.state.selected = KK.state.selected.filter(x=>x!==id);
        else KK.state.selected.push(id);
      }else if(!KK.state.selected.includes(id)){
        KK.state.selected=[id];
      }
      renderStage(); renderProps();
      if(KK.state.mode!=='select') return;
      startDrag(e, id);
    });
    // ресайз / поворот через ручки
    el.querySelectorAll('.handle').forEach(h=>{
      const isRot = h.classList.contains('rot');
      h.addEventListener('pointerdown', e=>{
        e.stopPropagation();
        KK.state.selected=[id]; renderStage(); renderProps();
        if(isRot) startRotate(e, id);
        else startResize(e, id, [...h.classList].find(c=>['nw','ne','sw','se'].includes(c)));
      });
    });
  });
}

// завершение жеста: либо фиксируем (save+рендер), либо откатываем лишний снимок истории
function endGesture(changed){
  if(changed){ scheduleSave(); renderProps(); renderSlidesList(); }
  else { KK.state.undoStack.pop(); updateHistoryButtons(); }
}

// перемещение (с поддержкой нескольких выбранных)
function startDrag(e, id){
  const start = { x:e.clientX, y:e.clientY };
  const ids = KK.state.selected.length ? KK.state.selected : [id];
  const origins = ids.map(i=>{ const b=getBlock(i); return {id:i, x:b.x, y:b.y}; });
  let moved=false, snapped=false;
  snapshot();
  const stage = document.getElementById('stage');

  function move(ev){
    const dx=(ev.clientX-start.x)/KK.state.zoom, dy=(ev.clientY-start.y)/KK.state.zoom;
    if(Math.abs(dx)>1||Math.abs(dy)>1) moved=true;
    clearGuides();
    origins.forEach((o,k)=>{
      const b=getBlock(o.id);
      let nx=o.x+dx, ny=o.y+dy;
      // снаппинг применяем только если один блок выбран (чтобы группа не «рвалась»)
      if(origins.length===1){
        const sn = computeSnap(b, nx, ny);
        nx=sn.x; ny=sn.y; if(sn.guides.length) snapped=true;
        drawGuides(sn.guides);
      }
      b.x=Math.round(clamp(nx,-b.width+20,STAGE_W-20));
      b.y=Math.round(clamp(ny,-b.height+20,STAGE_H-20));
      // обновляем DOM напрямую (производительно, без полного ререндера)
      const el=document.querySelector(`.cblock[data-id="${o.id}"]`);
      if(el){ el.style.left=b.x+'px'; el.style.top=b.y+'px'; }
    });
  }
  function up(){
    document.removeEventListener('pointermove',move);
    document.removeEventListener('pointerup',up);
    clearGuides();
    endGesture(moved);
  }
  document.addEventListener('pointermove',move);
  document.addEventListener('pointerup',up);
}

// ресайз (Shift — сохранение пропорций)
function startResize(e, id, corner){
  const b=getBlock(id);
  const start={x:e.clientX,y:e.clientY,w:b.width,h:b.height,bx:b.x,by:b.y};
  const ratio=start.w/start.h;
  let changed=false;
  snapshot();
  function move(ev){
    let dx=(ev.clientX-start.x)/KK.state.zoom, dy=(ev.clientY-start.y)/KK.state.zoom;
    let w=start.w, h=start.h, x=start.bx, y=start.by;
    const east=corner.includes('e'), west=corner.includes('w'), south=corner.includes('s'), north=corner.includes('n');
    if(east) w=start.w+dx;
    if(west){ w=start.w-dx; x=start.bx+dx; }
    if(south) h=start.h+dy;
    if(north){ h=start.h-dy; y=start.by+dy; }
    if(ev.shiftKey){ // пропорции
      if(Math.abs(dx)>Math.abs(dy)) h=w/ratio; else w=h*ratio;
      if(north) y=start.by+(start.h-h);
      if(west) x=start.bx+(start.w-w);
    }
    w=Math.max(MIN_SIZE,Math.round(w)); h=Math.max(MIN_SIZE,Math.round(h));
    b.width=w; b.height=h; b.x=Math.round(x); b.y=Math.round(y);
    changed=true;
    const el=document.querySelector(`.cblock[data-id="${id}"]`);
    if(el){ el.style.width=w+'px';el.style.height=h+'px';el.style.left=b.x+'px';el.style.top=b.y+'px'; }
  }
  function up(){
    document.removeEventListener('pointermove',move);
    document.removeEventListener('pointerup',up);
    endGesture(changed);
  }
  document.addEventListener('pointermove',move);
  document.addEventListener('pointerup',up);
}

// поворот блока перетаскиванием ручки (запасной режим, без Moveable).
// Угол считаем от центра блока к курсору; Shift — шаг 15°, иначе лёгкая привязка к прямым углам.
function startRotate(e, id){
  const b=getBlock(id); if(!b) return;
  const el=document.querySelector(`.cblock[data-id="${id}"]`); if(!el) return;
  const r=el.getBoundingClientRect();
  const cx=r.left+r.width/2, cy=r.top+r.height/2;   // центр = ось вращения (не меняется в ходе жеста)
  let changed=false;
  snapshot();
  function move(ev){
    let ang=Math.atan2(ev.clientY-cy, ev.clientX-cx)*180/Math.PI + 90;  // ручка сверху → 0°
    if(ev.shiftKey){ ang=Math.round(ang/15)*15; }
    else { const near=Math.round(ang/90)*90; if(Math.abs(ang-near)<4) ang=near; ang=Math.round(ang); }
    while(ang>180)ang-=360; while(ang<-180)ang+=360;
    b.rotation=ang; changed=true;
    el.style.transform='rotate('+ang+'deg)';
  }
  function up(){
    document.removeEventListener('pointermove',move);
    document.removeEventListener('pointerup',up);
    endGesture(changed);
  }
  document.addEventListener('pointermove',move);
  document.addEventListener('pointerup',up);
}

// вычисление снаппинга к сетке и к другим блокам
function computeSnap(b, nx, ny){
  const guides=[];
  // 1) другие блоки + центр/края сцены
  const vLines=[0,STAGE_W/2,STAGE_W], hLines=[0,STAGE_H/2,STAGE_H];
  curSlide().blocks.forEach(o=>{ if(o.id===b.id)return;
    vLines.push(o.x,o.x+o.width/2,o.x+o.width);
    hLines.push(o.y,o.y+o.height/2,o.y+o.height);
  });
  const myV=[{p:nx,off:0},{p:nx+b.width/2,off:b.width/2},{p:nx+b.width,off:b.width}];
  const myH=[{p:ny,off:0},{p:ny+b.height/2,off:b.height/2},{p:ny+b.height,off:b.height}];
  let bestVx=null,bestVd=SNAP, bestHy=null,bestHd=SNAP, lineV=null,lineH=null;
  myV.forEach(m=>vLines.forEach(L=>{ const d=Math.abs(m.p-L); if(d<bestVd){bestVd=d;bestVx=L-m.off;lineV=L;} }));
  myH.forEach(m=>hLines.forEach(L=>{ const d=Math.abs(m.p-L); if(d<bestHd){bestHd=d;bestHy=L-m.off;lineH=L;} }));
  if(bestVx!=null){ nx=bestVx; guides.push({type:'v',pos:lineV}); }
  else nx=Math.round(nx/GRID)*GRID;        // 2) иначе притягиваем к сетке
  if(bestHy!=null){ ny=bestHy; guides.push({type:'h',pos:lineH}); }
  else ny=Math.round(ny/GRID)*GRID;
  return { x:nx, y:ny, guides };
}
function drawGuides(guides){
  const stage=document.getElementById('stage');
  guides.forEach(g=>{
    const d=document.createElement('div');
    d.className='snap-line '+g.type;
    if(g.type==='v') d.style.left=g.pos+'px'; else d.style.top=g.pos+'px';
    stage.appendChild(d);
  });
}
function clearGuides(){ document.querySelectorAll('.snap-line').forEach(e=>e.remove()); }

/* DnD сортировка слайдов в списке */
function attachSlideDnD(){
  let from=null;
  document.querySelectorAll('.slide-card').forEach(card=>{
    card.addEventListener('dragstart', e=>{ from=+card.dataset.i; card.style.opacity='.4'; });
    card.addEventListener('dragend', ()=>{ card.style.opacity='1'; });
    card.addEventListener('dragover', e=>{ e.preventDefault(); card.classList.add('drag-over'); });
    card.addEventListener('dragleave', ()=> card.classList.remove('drag-over'));
    card.addEventListener('drop', e=>{ e.preventDefault(); card.classList.remove('drag-over');
      const to=+card.dataset.i; if(from!=null&&from!==to) moveSlide(from,to); from=null; });
  });
}


/* ============================================================
   10. ИНСТРУМЕНТЫ ХОЛСТА (зум, режимы, сетка)
   ============================================================ */
const CANVAS_MARGIN = 80;   // поля вокруг слайда, когда он крупнее видимой области
const ZOOM_MIN = 0.2, ZOOM_MAX = 3;

// Разместить слайд: размер подложки = max(область, слайд+поля); слайд всегда по центру подложки.
// Прокрутку НЕ трогаем (поэтому правки/ре-рендер не сдвигают вид).
function applyZoom(){
  const sc=document.getElementById('canvasScroll');
  const pad=document.getElementById('canvasPad');
  const w=document.getElementById('stageWrap');
  const stage=document.getElementById('stage');
  if(!sc||!pad||!w||!stage) return;
  const sw=STAGE_W*KK.state.zoom, sh=STAGE_H*KK.state.zoom;
  stage.style.transform='scale('+KK.state.zoom+')';
  w.style.width=sw+'px'; w.style.height=sh+'px';
  const padW=Math.max(sc.clientWidth,  sw+CANVAS_MARGIN*2);
  const padH=Math.max(sc.clientHeight, sh+CANVAS_MARGIN*2);
  pad.style.width=padW+'px'; pad.style.height=padH+'px';
  w.style.left=Math.round((padW-sw)/2)+'px';
  w.style.top =Math.round((padH-sh)/2)+'px';
  const zr=document.getElementById('zoomRange'); if(zr) zr.value=Math.round(KK.state.zoom*100);
  document.getElementById('zoomVal').textContent=Math.round(KK.state.zoom*100)+'%';
  if(KK.state.moveableInstance) KK.state.moveableInstance.updateRect();
}

// Прокрутить так, чтобы слайд был ровно по центру видимой области
function centerScroll(){
  const sc=document.getElementById('canvasScroll'), pad=document.getElementById('canvasPad');
  if(!sc||!pad) return;
  sc.scrollLeft=(pad.offsetWidth  - sc.clientWidth )/2;
  sc.scrollTop =(pad.offsetHeight - sc.clientHeight)/2;
}

// Зум к точке (clientX,clientY): точка под курсором остаётся на месте. Без координат — к центру области.
function zoomTo(newZoom, clientX, clientY){
  const sc=document.getElementById('canvasScroll'), pad=document.getElementById('canvasPad');
  if(!sc||!pad) return;
  const rect=sc.getBoundingClientRect();
  if(clientX==null){ clientX=rect.left+sc.clientWidth/2; clientY=rect.top+sc.clientHeight/2; }
  const offX=clientX-rect.left, offY=clientY-rect.top;
  const padX=sc.scrollLeft+offX, padY=sc.scrollTop+offY;
  const sLeft=(pad.offsetWidth - STAGE_W*KK.state.zoom)/2, sTop=(pad.offsetHeight - STAGE_H*KK.state.zoom)/2;
  const sx=(padX-sLeft)/KK.state.zoom, sy=(padY-sTop)/KK.state.zoom;     // координаты точки в единицах слайда
  KK.state.zoom=clamp(+newZoom,ZOOM_MIN,ZOOM_MAX); KK.state.zoomFit=false;
  applyZoom();
  const sLeft2=(pad.offsetWidth - STAGE_W*KK.state.zoom)/2, sTop2=(pad.offsetHeight - STAGE_H*KK.state.zoom)/2;
  sc.scrollLeft=(sLeft2 + sx*KK.state.zoom) - offX;
  sc.scrollTop =(sTop2 + sy*KK.state.zoom) - offY;
}

// Вписать слайд целиком и поставить по центру (как «По размеру страницы» в Google Slides)
function fitToWidth(){
  const sc=document.getElementById('canvasScroll'); if(!sc) return;
  const z=Math.min((sc.clientWidth-CANVAS_MARGIN*2)/STAGE_W, (sc.clientHeight-CANVAS_MARGIN*2)/STAGE_H);
  KK.state.zoom=clamp(z,ZOOM_MIN,ZOOM_MAX); KK.state.zoomFit=true;
  applyZoom(); centerScroll();
}

// Публичная точка для слайдера и кнопки
function setZoom(z){
  if(z==='fit'){ fitToWidth(); return; }
  zoomTo(z);   // слайдер зумит к центру области
}
function setMode(m){
  KK.state.mode=m;
  document.getElementById('toolSelect').classList.toggle('active',m==='select');
  document.getElementById('toolPan').classList.toggle('active',m==='pan');
  document.getElementById('canvasScroll').classList.toggle('pan-mode', m==='pan');
}
function toggleGrid(){
  KK.state.grid=!KK.state.grid;
  document.getElementById('toolGrid').classList.toggle('active',KK.state.grid);
  document.getElementById('stage').classList.toggle('grid',KK.state.grid);
  if(KK.state.moveableInstance) KK.state.moveableInstance.snapGridWidth = KK.state.grid?GRID:0;
}

// панорамирование доски: инструмент «✋ Холст», зажатый Пробел или средняя кнопка мыши
function initPan(){
  const scroll=document.getElementById('canvasScroll');
  let panning=false, sx=0, sy=0, sl=0, st0=0, pid=null;
  // capture-фаза: опережаем Selecto/Moveable, чтобы тащить доску, а не выделять/двигать блоки
  scroll.addEventListener('pointerdown', e=>{
    const allow = (KK.state.mode==='pan') || KK.state.spaceDown || e.button===1; // hand-режим / пробел / средняя кнопка
    if(!allow) return;
    panning=true; pid=e.pointerId; sx=e.clientX; sy=e.clientY; sl=scroll.scrollLeft; st0=scroll.scrollTop;
    try{ scroll.setPointerCapture(pid); }catch(_){}
    scroll.classList.add('grabbing');
    e.preventDefault(); e.stopPropagation();
  }, true);
  scroll.addEventListener('pointermove', e=>{ if(!panning) return; scroll.scrollLeft=sl-(e.clientX-sx); scroll.scrollTop=st0-(e.clientY-sy); });
  function end(){ if(!panning) return; panning=false; try{ scroll.releasePointerCapture(pid); }catch(_){}; scroll.classList.remove('grabbing'); }
  scroll.addEventListener('pointerup', end);
  scroll.addEventListener('pointercancel', end);
  // Пробел — временный режим «рука»
  document.addEventListener('keydown', e=>{
    if(e.code==='Space' && !isTyping() && !KK.state.spaceDown){ KK.state.spaceDown=true; scroll.classList.add('grabbable'); e.preventDefault(); }
  });
  document.addEventListener('keyup', e=>{
    if(e.code==='Space'){ KK.state.spaceDown=false; scroll.classList.remove('grabbable'); }
  });
}

// Ctrl + колёсико = зум к курсору; изменение размера окна/панелей — адаптивная перерисовка
function initCanvasZoom(){
  const scroll=document.getElementById('canvasScroll');
  scroll.addEventListener('wheel', e=>{
    if(!e.ctrlKey && !e.metaKey) return;     // обычное колёсико прокручивает; Ctrl — зумит
    e.preventDefault();
    const factor = e.deltaY<0 ? 1.12 : 1/1.12;
    zoomTo(KK.state.zoom*factor, e.clientX, e.clientY);
  }, {passive:false});
  let rt=null;
  window.addEventListener('resize', ()=>{
    clearTimeout(rt);
    rt=setTimeout(()=>{ if(KK.state.zoomFit) fitToWidth(); else applyZoom(); }, RESIZE_DEBOUNCE);
  });
}


/* ============================================================
   12. ИНТЕГРАЦИЯ ГОТОВЫХ БИБЛИОТЕК (Moveable + Selecto + PDF)
   ============================================================ */
// Создаётся один раз. Moveable рисует контролы и снап-направляющие,
// Selecto — рамку-выделение. Данные блоков (x/y/w/h) — единый источник правды.
function setupInteractions(){
  if(!KK.state.HAS_MOVEABLE) return;            // нет библиотеки → работает запасной код (attachBlockEvents)
  document.body.classList.add('use-moveable');
  const wrap  = document.getElementById('stageWrap');
  const stage = document.getElementById('stage');

  KK.state.moveableInstance = new Moveable(wrap, {
    target: [], draggable:true, resizable:true, rotatable:true, origin:false, keepRatio:false,
    snappable:true, snapThreshold:SNAP, isDisplaySnapDigit:true,
    snapGridWidth: KK.state.grid?GRID:0,
    snapDirections:{top:true,left:true,bottom:true,right:true,center:true,middle:true},
    elementSnapDirections:{top:true,left:true,bottom:true,right:true,center:true,middle:true},
    snapRotationThreshold:5, snapRotationDegrees:[0,45,90,135,180,225,270,315],
    throttleDrag:0, throttleResize:0, throttleRotate:0, rotationPosition:'top'
  });

  let gestureStarted=false;
  KK.state.moveableInstance.on('renderStart', ()=>{ if(!gestureStarted){ snapshot(); gestureStarted=true; } });
  // перетаскивание (абсолютное позиционирование через left/top)
  KK.state.moveableInstance.on('drag', e=>{ e.target.style.left=e.left+'px'; e.target.style.top=e.top+'px'; });
  KK.state.moveableInstance.on('dragGroup', e=> e.events.forEach(ev=>{ ev.target.style.left=ev.left+'px'; ev.target.style.top=ev.top+'px'; }));
  // ресайз (с учётом минимального размера)
  KK.state.moveableInstance.on('resize', e=>{
    const w=Math.max(MIN_SIZE,e.width), h=Math.max(MIN_SIZE,e.height);
    e.target.style.width=w+'px'; e.target.style.height=h+'px';
    e.target.style.left=e.drag.left+'px'; e.target.style.top=e.drag.top+'px';
  });
  KK.state.moveableInstance.on('resizeGroup', e=> e.events.forEach(ev=>{
    ev.target.style.width=Math.max(MIN_SIZE,ev.width)+'px'; ev.target.style.height=Math.max(MIN_SIZE,ev.height)+'px';
    ev.target.style.left=ev.drag.left+'px'; ev.target.style.top=ev.drag.top+'px';
  }));
  // поворот (вокруг центра блока; группа — каждый блок вокруг своего центра)
  KK.state.moveableInstance.on('rotate', e=>{ e.target.style.transform='rotate('+e.rotation+'deg)'; });
  KK.state.moveableInstance.on('rotateGroup', e=> e.events.forEach(ev=>{ ev.target.style.transform='rotate('+ev.rotation+'deg)'; }));
  // фиксация результата в данные после жеста
  const commit=()=>{ commitGeometryFromDOM(); gestureStarted=false; };
  KK.state.moveableInstance.on('renderEnd', commit);
  KK.state.moveableInstance.on('renderGroupEnd', commit);

  if(KK.state.HAS_SELECTO){
    KK.state.selectoInstance = new Selecto({
      container: stage, rootContainer: document.getElementById('canvasScroll'),
      selectableTargets:['.cblock'], selectByClick:true, selectFromInside:false,
      toggleContinueSelect:'shift', hitRate:0, ratio:0
    });
    // поведение как в Figma: зажал блок → сразу тащим; пустое место → рамка-выделение
    KK.state.selectoInstance.on('dragStart', e=>{
      const t=e.inputEvent.target;
      if(KK.state.moveableInstance.isMoveableElement(t)){ e.stop(); return; }
      const blockEl = t.closest ? t.closest('.cblock') : null;
      if(blockEl && !e.inputEvent.shiftKey){
        if(!KK.state.selected.includes(blockEl.dataset.id)){
          KK.state.selected=[blockEl.dataset.id];
          document.querySelectorAll('.cblock').forEach(el=>el.classList.toggle('selected', el===blockEl));
          KK.state.moveableInstance.target=[blockEl];
          KK.state.moveableInstance.elementGuidelines=otherBlockEls();
          renderProps();
        }
        e.stop();
        try{ KK.state.moveableInstance.dragStart(e.inputEvent); }catch(_){}
      }
    });
    KK.state.selectoInstance.on('selectEnd', e=>{
      KK.state.selected = e.selected.map(el=>el.dataset.id);
      document.querySelectorAll('.cblock').forEach(el=>el.classList.toggle('selected', KK.state.selected.includes(el.dataset.id)));
      KK.state.moveableInstance.target = e.selected;
      KK.state.moveableInstance.elementGuidelines = otherBlockEls();
      if(e.isDragStart){ e.inputEvent.preventDefault(); KK.state.moveableInstance.waitToChangeTarget().then(()=>{ try{ KK.state.moveableInstance.dragStart(e.inputEvent); }catch(_){}}); }
      renderProps();
    });
    KK.state.moveableInstance.on('clickGroup', e=> KK.state.selectoInstance.clickTarget(e.inputEvent, e.inputTarget));
  }
}
function qSel(sel){ return document.querySelector(sel); }
function otherBlockEls(){ return [...document.querySelectorAll('.cblock')].filter(el=>!KK.state.selected.includes(el.dataset.id)); }

// переназначить цели Moveable на актуальные DOM-узлы (после любого renderStage)
function syncInteractions(){
  if(!KK.state.moveableInstance) return;
  const targets = KK.state.selected.map(id=>qSel('.cblock[data-id="'+id+'"]')).filter(Boolean);
  KK.state.moveableInstance.target = targets;
  KK.state.moveableInstance.elementGuidelines = otherBlockEls();
  KK.state.moveableInstance.snapGridWidth = KK.state.grid?GRID:0;
  try{ KK.state.moveableInstance.updateRect(); }catch(_){}
}

// считать геометрию из DOM обратно в данные блоков
function commitGeometryFromDOM(){
  KK.state.selected.forEach(id=>{
    const el=qSel('.cblock[data-id="'+id+'"]'), b=getBlock(id);
    if(!el||!b) return;
    b.x=Math.round(parseFloat(el.style.left)||b.x);
    b.y=Math.round(parseFloat(el.style.top)||b.y);
    b.width=Math.round(parseFloat(el.style.width)||b.width);
    b.height=Math.round(parseFloat(el.style.height)||b.height);
    const mr=(el.style.transform||'').match(/rotate\(\s*([-\d.]+)deg\s*\)/);
    if(mr) b.rotation=Math.round(parseFloat(mr[1]));
  });
  scheduleSave(); renderProps(); renderSlidesList();
}

// единая точка входа к взаимодействиям (за ней — Moveable-путь или запасной pointer-путь)
KK.interactions = {
  setup:  setupInteractions,
  sync:   syncInteractions,
  attach: attachBlockEvents,
  hasMoveable: function(){ return !!KK.state.HAS_MOVEABLE; }
};

// --- Экспорт в window ---
// Приватные (только внутри файла): toStageCoords, startDrag, startResize,
//   startRotate, endGesture, computeSnap, drawGuides, clearGuides,
//   CANVAS_MARGIN, ZOOM_MIN, ZOOM_MAX, centerScroll, qSel, otherBlockEls,
//   commitGeometryFromDOM
window.initCanvasDrop = initCanvasDrop;
window.attachBlockEvents = attachBlockEvents;
window.attachSlideDnD = attachSlideDnD;
window.applyZoom = applyZoom;
window.zoomTo = zoomTo;
window.fitToWidth = fitToWidth;
window.setZoom = setZoom;
window.setMode = setMode;
window.toggleGrid = toggleGrid;
window.initPan = initPan;
window.initCanvasZoom = initCanvasZoom;
window.setupInteractions = setupInteractions;
window.syncInteractions = syncInteractions;
})();