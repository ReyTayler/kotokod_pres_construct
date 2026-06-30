(function(){
"use strict";
var KK = (window.KK = window.KK || {});
/* ============================================================
   9. ПРЕДПРОСМОТР + ШАБЛОНЫ
   ============================================================ */
// фокус на деке внутри iframe (чтобы клавиши работали без клика по экрану)
function focusDeck(){ try{ document.getElementById('previewFrame').contentWindow.focus(); }catch(e){} }
// Пока открыта презентация: вошли в полный экран → фокус на дек; вышли (ESC, F или
// любой выход) → ПОЛНОСТЬЮ закрываем презентацию. Никакого окна-предпросмотра не остаётся.
function onPreviewFsChange(){
  const modal=document.getElementById('previewModal');
  if(!modal.classList.contains('show')) return;
  const frame=document.getElementById('previewFrame');
  if(document.fullscreenElement===frame){ focusDeck(); }
  else { closeModal('previewModal'); }
}
function openPreview(){
  const frame=document.getElementById('previewFrame');
  frame.srcdoc=KK.Export.buildPresentation(KK.project);
  frame.onload=focusDeck;
  document.getElementById('previewModal').classList.add('show');
  if(!KK._previewFsBound){ KK._previewFsBound=true; document.addEventListener('fullscreenchange', onPreviewFsChange); document.addEventListener('webkitfullscreenchange', onPreviewFsChange); }
  // Полный экран просим у самого элемента iframe СИНХРОННО в обработчике клика —
  // только так сохраняется «жест пользователя», иначе браузер откроет лишь окно.
  const req=frame.requestFullscreen||frame.webkitRequestFullscreen;
  if(req){ try{ const p=req.call(frame); if(p&&p.catch)p.catch(function(){}); }catch(e){} }
}
function closeModal(id){ document.getElementById(id).classList.remove('show'); if(document.fullscreenElement)document.exitFullscreen(); }

// шаблоны уроков
const TEMPLATES = {
  empty:{ icon:'file-plus', name:'Пустой урок', desc:'Один слайд с заголовком', build:()=>[ {title:'Новый урок', blocks:[ {type:'heading',x:100,y:80,content:{text:'Новый урок',level:1}} ]} ] },
  intro:{ icon:'terminal', name:'Введение в Python', desc:'5 слайдов: обложка, теория, код, компилятор, вопрос', build:()=>[
    {bg:GRADIENTS[0], blocks:[ {type:'badge',x:520,y:200,content:{text:'Урок №1',color:'#22C55E'}}, {type:'heading',x:300,y:280,width:600,height:90,content:{text:'Введение в Python',level:1},style:{textAlign:'center',color:'#fff',fontSize:'48px'}} ]},
    {blocks:[ {type:'heading',x:100,y:70,content:{text:'Что такое Python?',level:1}}, {type:'text',x:100,y:170,width:700,content:{text:'Python — язык программирования. На нём пишут ботов, игры и нейросети.'}}, {type:'list',x:100,y:280,content:{items:['Простой синтаксис','Огромное сообщество','Используется в AI']}} ]},
    {blocks:[ {type:'heading',x:100,y:70,content:{text:'Первая программа',level:1}}, {type:'code',x:100,y:200,width:600,content:{code:'print("Привет, мир!")',caption:'Команда print выводит текст'}} ]},
    {blocks:[ {type:'heading',x:100,y:60,content:{text:'Попробуй сам',level:1}}, {type:'compiler',x:100,y:170,width:700,height:260,content:{code:'print("Привет!")\nprint(2 + 2)'}} ]},
    {bg:GRADIENTS[1], blocks:[ {type:'question',x:300,y:280,width:600,content:{text:'Что выведет print(3 * 3)?',hint:'Умножение'},style:{color:'#10162B',background:'#fff'}} ]}
  ]},
  vars:{ icon:'package', name:'Переменные', desc:'5 слайдов про переменные и типы', build:()=>[
    {bg:GRADIENTS[3], blocks:[ {type:'heading',x:300,y:300,width:600,content:{text:'Переменные',level:1},style:{textAlign:'center',color:'#fff',fontSize:'48px'}} ]},
    {blocks:[ {type:'heading',x:100,y:70,content:{text:'Что такое переменная?',level:1}}, {type:'quote',x:100,y:190,width:700,content:{text:'Переменная — это коробка, в которой хранится значение.'}} ]},
    {blocks:[ {type:'heading',x:100,y:60,content:{text:'Типы данных',level:1}}, {type:'table',x:100,y:170,width:560,content:{headers:['Тип','Пример'],rows:[['int','42'],['str','"кот"'],['bool','True']]}} ]},
    {blocks:[ {type:'heading',x:100,y:60,content:{text:'Создаём переменную',level:1}}, {type:'compiler',x:100,y:170,width:700,height:240,content:{code:'name = "Кот"\nage = 5\nprint(name, age)'}} ]},
    {bg:GRADIENTS[2], blocks:[ {type:'question',x:300,y:300,width:600,content:{text:'Какой тип у значения "Привет"?',hint:'строка'},style:{color:'#fff',background:'transparent'}} ]}
  ]},
  module_cover:{ icon:'image', name:'Обложка модуля', desc:'Титульный слайд отдела с речевым пузырём', build:()=>[
    {bg:GRADIENTS[2], blocks:[
      {type:'badge',x:560,y:150,content:{text:'Урок №1',color:'#22C55E'}},
      {type:'bubble',x:360,y:240,width:560,height:200,content:{text:'Как разработчики пишут код'}}
    ]}
  ]},
  theory:{ icon:'notebook', name:'Урок-теория', desc:'4 слайда: цель, словарь, тайм-план', build:()=>[
    {bg:GRADIENTS[0], blocks:[ {type:'badge',x:560,y:160,content:{text:'Теория',color:'#2B4BFF'}}, {type:'heading',x:240,y:280,width:800,height:90,content:{text:'Название темы',level:1},style:{textAlign:'center',color:'#fff',fontSize:'48px'}} ]},
    {blocks:[ {type:'heading',x:100,y:60,content:{text:'Чему научимся',level:1}}, {type:'list',x:100,y:170,width:740,height:200,content:{items:['Понимать новую концепцию','Применять её в коде','Решать практические задачи']}} ]},
    {blocks:[ {type:'heading',x:100,y:50,content:{text:'Словарь терминов',level:1}}, {type:'kv',x:100,y:150,width:780,height:280,content:{items:[{k:'термин 1',v:'короткое объяснение простыми словами'},{k:'термин 2',v:'короткое объяснение простыми словами'}]}} ]},
    {blocks:[ {type:'heading',x:100,y:50,content:{text:'План урока',level:1}}, {type:'timeline',x:100,y:150,width:780,height:340,content:{items:[{time:'0–10 мин',title:'Разбор ДЗ',text:'Смотрим решения и ошибки'},{time:'10–30 мин',title:'Новая тема',text:'Объясняем и пробуем'},{time:'30–55 мин',title:'Практика',text:'Задания на закрепление'},{time:'55–60 мин',title:'Итоги',text:'ДЗ и вопросы'}]}} ]}
  ]},
  project_ai:{ icon:'zap', name:'Проект + AI', desc:'5 слайдов: постановка, IDE+промпт, сборка, чек-лист', build:()=>[
    {bg:GRADIENTS[4], blocks:[ {type:'badge',x:520,y:150,content:{text:'Проект + AI',color:'#FF7A29'}}, {type:'heading',x:240,y:270,width:800,height:100,content:{text:'Название проекта',level:1},style:{textAlign:'center',color:'#fff',fontSize:'46px'}} ]},
    {blocks:[ {type:'heading',x:100,y:60,content:{text:'Что делаем',level:1}}, {type:'quote',x:100,y:180,width:760,height:90,content:{text:'Сегодня соберём реальный мини-проект отдела.'}}, {type:'compare',x:100,y:300,width:780,height:200,content:{leftTitle:'❌ Вручную',leftText:'Долго и легко ошибиться',rightTitle:'✅ С AI',rightText:'Быстро и с подсказками'}} ]},
    {blocks:[ {type:'heading',x:100,y:50,content:{text:'AI помогает писать код',level:1}}, {type:'ide',x:70,y:150,width:580,height:250,content:{filename:'app.py — Котокод IDE',code:'# Опиши задачу комментарием',suggestion:'    # ИИ предложит готовый код'}}, {type:'prompt',x:690,y:150,width:520,height:230,content:{label:'Запрос к ИИ',text:'Напиши функцию, которая приветствует пользователя по имени.'}} ]},
    {blocks:[ {type:'heading',x:100,y:50,content:{text:'Собираем и запускаем',level:1}}, {type:'compiler',x:100,y:150,width:780,height:300,content:{code:'name = input("Как тебя зовут? ")\nprint(f"Привет, {name}!")'}} ]},
    {blocks:[ {type:'heading',x:100,y:50,content:{text:'Проверь свой проект',level:1}}, {type:'checklist',x:100,y:160,width:780,height:300,content:{items:['Программа запускается без ошибок','Есть приветствие пользователя','Код понятный, с комментариями']}} ]}
  ]},
  defence:{ icon:'badge', name:'Защита проекта', desc:'Структура устной защиты с таймингом', build:()=>[
    {bg:GRADIENTS[3], blocks:[ {type:'heading',x:240,y:300,width:800,height:90,content:{text:'Защита проекта',level:1},style:{textAlign:'center',color:'#fff',fontSize:'46px'}} ]},
    {blocks:[ {type:'heading',x:100,y:50,content:{text:'Как защищать',level:1}},
      {type:'defence',x:90,y:160,width:520,height:170,content:{num:'Часть 1',time:'1 минута',title:'Что делает программа',text:'2–3 предложения простыми словами'}},
      {type:'defence',x:670,y:160,width:520,height:170,content:{num:'Часть 2',time:'2 минуты',title:'Как ты её сделал',text:'Покажи код и расскажи о сложностях'}},
      {type:'defence',x:380,y:380,width:520,height:170,content:{num:'Часть 3',time:'1 минута',title:'Что дальше',text:'Идеи по улучшению проекта'}} ]}
  ]}
};
function openTemplates(){
  const grid=document.getElementById('tplGrid');
  grid.innerHTML=Object.entries(TEMPLATES).map(([k,t])=>`<div class="tpl-card" onclick="applyTemplate('${k}')">
    <div class="ic">${icon(t.icon,30)}</div><h4>${t.name}</h4><p>${t.desc}</p></div>`).join('');
  document.getElementById('tplModal').classList.add('show');
}
function applyTemplate(key){
  if(!confirm('Создать новый урок? Текущий будет заменён (можно вернуть через Ctrl+Z).')) return;
  snapshot();
  const tpl=TEMPLATES[key];
  KK.project = {
    id:uid('project'), name:tpl.name, theme:'dark', created:nowISO(), modified:nowISO(),
    slides: tpl.build().map((sl,i)=>{
      const s=newSlide(); s.order=i;
      if(sl.bg) s.background={type:sl.bg.startsWith('linear')?'gradient':'solid',value:sl.bg,image:null,opacity:1};
      s.blocks=(sl.blocks||[]).map(bd=>{
        const b=newBlock(bd.type,bd.x,bd.y);
        if(bd.width)b.width=bd.width; if(bd.height)b.height=bd.height;
        if(bd.content)Object.assign(b.content,bd.content);
        if(bd.style)Object.assign(b.style,bd.style);
        return b;
      });
      return s;
    })
  };
  KK.state.current=0; KK.state.selected=[];
  closeModal('tplModal'); scheduleSave(); renderAll();
  showToast('✨ Урок создан из шаблона','success');
}

// библиотека готовых компонентов — превью + вставка по клику
function libCard(type){
  const def = KK.BLOCKS[type]; if(!def) return '';
  const b = synthBlock(type, { id:'lib_'+type });
  const s = Math.min(1, 188/def.w, 116/def.h);     // вписать в превью-окно карточки
  let inner=''; try { inner = renderContent(b, false); } catch(e){ inner=''; }
  return `<div class="lib-card" data-search="${esc(def.label)} ${esc(type)}" onclick="addFromLibrary('${type}')" title="Добавить «${esc(def.label)}» на слайд">
    <div class="lib-prev">
      <div class="stage lib-stage" style="width:${def.w}px;height:${def.h}px;transform:scale(${s.toFixed(3)})">
        <div class="cblock__content" style="width:100%;height:100%">${inner}</div>
      </div>
      <span class="lib-add">${icon('plus',14)} Добавить</span>
    </div>
    <div class="lib-meta"><span class="lib-name">${esc(def.label)}</span><span class="lib-type">${esc(type)}</span></div>
  </div>`;
}
function openLibrary(){
  const sections = [{ title:'Базовые блоки', types:PALETTE_ORDER }].concat(KK.PALETTE_GROUPS||[]);
  document.getElementById('libBody').innerHTML = sections.map(g=>
    `<section class="lib-sec"><h4>${esc(g.title)}</h4><div class="lib-grid">${g.types.map(libCard).join('')}</div></section>`
  ).join('');
  const sb=document.getElementById('libSearch'); if(sb) sb.value='';
  document.getElementById('libModal').classList.add('show');
}
function addFromLibrary(type){
  addBlockAt(type);                 // в центр текущего слайда
  closeModal('libModal');
  showToast('Компонент добавлен на слайд','success');
}


/* ============================================================
   11. ГОРЯЧИЕ КЛАВИШИ
   ============================================================ */
function initHotkeys(){
  document.addEventListener('keydown', e=>{
    const typing = isTyping();
    const ctrl = e.ctrlKey||e.metaKey;
    // буква по физической клавише (e.code), а не по символу: иначе при русской
    // раскладке Ctrl+Z/C/V/… и V/H не срабатывают (e.key даёт кириллицу).
    const L = (e.code && e.code.indexOf('Key')===0) ? e.code.slice(3).toLowerCase() : (e.key||'').toLowerCase();

    if(ctrl && L==='z'){ e.preventDefault(); e.shiftKey?redo():undo(); return; }
    if(ctrl && L==='y'){ e.preventDefault(); redo(); return; }
    if(typing) return; // дальше — только когда не печатаем

    if(ctrl && L==='c'){ if(KK.state.selected.length){ KK.state.clipboard=JSON.parse(JSON.stringify(KK.state.selected.map(id=>getBlock(id)).filter(Boolean))); showToast('📋 Скопировано: '+KK.state.clipboard.length); } return; }
    if(ctrl && L==='v'){ pasteClipboard(); e.preventDefault(); return; }
    if(ctrl && L==='d'){ e.preventDefault(); if(KK.state.selected.length===1)duplicateBlock(KK.state.selected[0]); return; }
    if(ctrl && L==='a'){ e.preventDefault(); KK.state.selected=curSlide().blocks.map(b=>b.id); renderStage(); renderProps(); return; }
    if(ctrl && L==='s'){ e.preventDefault(); saveNow(); return; }
    if(ctrl && e.key==='0'){ e.preventDefault(); fitToWidth(); return; }                       // вписать
    if(ctrl && (e.key==='='||e.key==='+')){ e.preventDefault(); zoomTo(KK.state.zoom*1.12); return; }  // приблизить (к центру)
    if(ctrl && e.key==='-'){ e.preventDefault(); zoomTo(KK.state.zoom/1.12); return; }                  // отдалить

    if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); deleteSelected(); return; }
    if(e.key==='Escape'){ KK.state.selected=[]; renderStage(); renderProps(); return; }
    if(e.key==='?'){ document.getElementById('helpModal').classList.add('show'); return; }
    if(L==='v'){ setMode('select'); return; }
    if(L==='h'){ setMode('pan'); return; }

    // стрелки — двигаем выбранные блоки
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key) && KK.state.selected.length){
      e.preventDefault();
      const step=e.shiftKey?10:1;
      snapshot('nudge:'+KK.state.current);
      KK.state.selected.forEach(id=>{ const b=getBlock(id);
        if(e.key==='ArrowUp')b.y-=step; if(e.key==='ArrowDown')b.y+=step;
        if(e.key==='ArrowLeft')b.x-=step; if(e.key==='ArrowRight')b.x+=step; });
      scheduleSave(); renderStage(); renderProps();
    }
  });
}

/* ============================================================
   13. ИНИЦИАЛИЗАЦИЯ
   ============================================================ */
function showToast(msg, type){
  const t=document.getElementById('toast');
  // убираем возможный эмодзи-префикс и подставляем фирменную иконку по типу
  const clean=String(msg).replace(/^[^\p{L}\p{N}]+/u,'').trim();
  const ic = type==='success' ? 'check' : type==='error' ? 'alert' : 'info';
  t.innerHTML = icon(ic,18)+'<span>'+esc(clean)+'</span>';
  t.className='toast '+(type||'')+' show';
  clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),TOAST_MS);
}

function demoProject(){
  return {
    id:uid('project'), name:'Демо-урок', theme:'dark', created:nowISO(), modified:nowISO(),
    slides:[{
      id:uid('slide'), order:0,
      background:{type:'gradient',value:GRADIENTS[5],image:null,opacity:1},
      transition:'fade', notes:'Поприветствуй учеников и расскажи, что сегодня их ждёт.',
      blocks:[
        Object.assign(newBlockRaw('badge',480,120),{content:{text:'Котокод',color:'#22C55E'}}),
        Object.assign(newBlockRaw('heading',150,200,'Добро пожаловать в Python!'),{width:900,height:90,style:baseStyle({fontSize:'52px',fontWeight:'900',textAlign:'center'})}),
        Object.assign(newBlockRaw('text',300,320),{width:600,height:60,content:{text:'Это демонстрационный урок. Перетаскивай блоки из палитры слева!'},style:baseStyle({fontSize:'18px',color:'#94A3C8',textAlign:'center'})}),
        Object.assign(newBlockRaw('compiler',300,420),{width:600,height:230,content:{code:'print("Привет, мир!")'}})
      ]
    }]
  };
}
// версия newBlock без зависимости от curSlide (для демо)
function newBlockRaw(type,x,y,text){
  const b=synthBlock(type,{x:x,y:y});
  if(text) b.content.text=text;
  return b;
}

function init(){
  detectLibs();   // определяем загруженные библиотеки ПОСЛЕ defer-скриптов
  if(!loadState() || !KK.project || !KK.project.slides || !KK.project.slides.length){
    KK.project = demoProject();
    scheduleSave();
  }
  // нормализация состояния редактора
  KK.state.current = clamp(KK.state.current,0,KK.project.slides.length-1);

  paintIcons();        // заполняем статические SVG-иконки в шапке/тулбаре/панелях
  renderPalette();
  renderAll();
  initCanvasDrop();
  initPan();
  initCanvasZoom();      // Ctrl+колёсико зум к курсору + адаптация под размер окна
  initHotkeys();
  setupInteractions();   // Moveable + Selecto (если загрузились); иначе — запасной код
  syncInteractions();
  updateHistoryButtons();
  fitToWidth();          // по умолчанию — слайд вписан и по центру (как в Google Slides)

  // название урока
  document.getElementById('projName').addEventListener('input', e=>{ KK.project.name=e.target.value; scheduleSave(); });
  // импорт JSON
  document.getElementById('fileInput').addEventListener('change', e=>{
    const f=e.target.files[0]; if(!f) return;
    const r=new FileReader();
    r.onload=()=>{ try{ const p=JSON.parse(r.result); if(!p.slides)throw new Error('нет slides'); snapshot(); KK.project=p; KK.state.current=0; KK.state.selected=[]; scheduleSave(); renderAll(); showToast('📂 Урок загружен','success'); }
      catch(err){ showToast('❌ Неверный файл: '+err.message,'error'); } };
    r.readAsText(f); e.target.value='';
  });
}

document.addEventListener('DOMContentLoaded', init);

// --- Экспорт в window ---
// Приватные (только внутри файла): focusDeck, onPreviewFsChange, TEMPLATES,
//   libCard, initHotkeys, demoProject, newBlockRaw, init
window.openPreview = openPreview;
window.closeModal = closeModal;
window.openTemplates = openTemplates;
window.applyTemplate = applyTemplate;
window.openLibrary = openLibrary;
window.addFromLibrary = addFromLibrary;
window.showToast = showToast;
})();