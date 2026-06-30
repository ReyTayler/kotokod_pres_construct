(function(){
"use strict";
/* ============================================================
   КОТОКОД · kk-core.js
   Создаёт window.KK, инициализирует KK.state / KK.project,
   определяет константы, иконки, вспомогательные функции.
   ЗАГРУЖАЕТСЯ ПЕРВЫМ.
   ============================================================ */

window.KK = {};

// Данные урока. null до первой загрузки из localStorage.
KK.project = null;

// Единственное хранилище мутабельного состояния редактора.
KK.state = {
  current:          0,         // индекс активного слайда
  selected:         [],        // id выбранных блоков
  zoom:             0.8,
  mode:             'select',  // 'select' | 'pan'
  grid:             true,
  clipboard:        null,
  // история (undo/redo)
  undoStack:        [],
  redoStack:        [],
  // автосохранение
  saveTimer:        null,
  // инстансы внешних библиотек
  moveableInstance: null,
  selectoInstance:  null,
  slidesSortable:   null,
  // флаги наличия библиотек (заполняет detectLibs в init)
  HAS_MOVEABLE:     false,
  HAS_SELECTO:      false,
  HAS_SORTABLE:     false,
  HAS_JSZIP:        false,
  HAS_PDF:          false,
  // панорамирование (Пробел / средняя кнопка)
  spaceDown:        false,
  // вписан ли слайд по размеру (для адаптивной перерисовки при resize)
  zoomFit:          true,
  // коалесинг снимков истории для серий правок (набор текста, тяга слайдера)
  _coalesce:        { key:null, t:0 }
};

/* ============================================================
   1. КОНСТАНТЫ И НАСТРОЙКИ
   ============================================================ */
const STAGE_W = 1280, STAGE_H = 720;     // размер сцены (холста) — пропорция 16:9, как у экранов/проекторов
const GRID = 10;                          // шаг сетки и снаппинга
const SNAP = 7;                           // порог притяжения, px (в координатах сцены)
const MIN_SIZE = 40;                      // минимальный размер блока
const STORE_KEY = 'kotokod_constructor_v2';
const HISTORY_LIMIT = 50;
// Именованные магические числа
const SAVE_DEBOUNCE   = 350;   // мс задержки перед записью в localStorage
const COALESCE_MS     = 700;   // окно коалесинга снимков истории (серии правок)
const TOAST_MS        = 2600;  // мс до автоскрытия уведомления
const RESIZE_DEBOUNCE = 120;   // мс задержки перерисовки при изменении размера окна
const NUDGE_OFFSET    = 20;    // смещение дубля / вставки относительно оригинала, px

// Палитра бренда — для быстрых сватчей в панели свойств
const SWATCHES = ['#FFFFFF','#EEF3FF','#94A3C8','#4F59F9','#50DCFE','#8112FF','#7EED00','#15171F','#0A0E1A','transparent'];

// Предустановленные градиенты фона слайда (фирменные синий/голубой + редкие акценты)
const GRADIENTS = [
  'linear-gradient(135deg,#4F59F9,#50DCFE)',
  'linear-gradient(135deg,#0EA5C0,#50DCFE)',
  'linear-gradient(135deg,#4F59F9,#8112FF)',
  'linear-gradient(135deg,#8112FF,#4F59F9)',
  'linear-gradient(135deg,#7EED00,#50DCFE)',
  'linear-gradient(135deg,#0A0E1A,#0F1730)',
  'linear-gradient(135deg,#15171F,#3A3F6B)'
];

/* ============================================================
   1b. КАСТОМНЫЕ SVG-ИКОНКИ (строгий line-стиль, без эмодзи)
   Источник стиля — открытые наборы Lucide/Feather (MIT). Инлайн, офлайн.
   ============================================================ */
const ICONS = {
  'file-plus':'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 12v6M9 15h6"/>',
  'save':'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-7H7v7"/><path d="M7 3v5h7"/>',
  'folder':'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  'braces':'<path d="M8 3c-2 0-2 2-2 3.5S6 9.5 4 9.5c2 0 2 1.5 2 3.5s0 5 2 5"/><path d="M16 3c2 0 2 2 2 3.5S18 9.5 20 9.5c-2 0-2 1.5-2 3.5s0 5-2 5"/>',
  'download':'<path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M5 21h14"/>',
  'file-text':'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h5"/>',
  'package':'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5"/><path d="M12 12v9"/>',
  'layers':'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  'plus':'<path d="M12 5v14M5 12h14"/>',
  'shapes':'<circle cx="8" cy="8" r="5"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="1.5"/>',
  'pointer':'<path d="M5 3l6 16 2.3-6.4L20 10z"/>',
  'hand':'<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  'move':'<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  'zoom':'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/><path d="M11 8v6M8 11h6"/>',
  'maximize':'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  'align-center':'<path d="M12 3v18"/><rect x="6" y="8" width="12" height="3" rx="1"/><rect x="8" y="14" width="8" height="3" rx="1"/>',
  'align-left':'<path d="M4 4v16"/><rect x="7" y="7.5" width="12" height="3" rx="1"/><rect x="7" y="13.5" width="7" height="3" rx="1"/>',
  'align-right':'<path d="M20 4v16"/><rect x="5" y="7.5" width="12" height="3" rx="1"/><rect x="10" y="13.5" width="7" height="3" rx="1"/>',
  'align-top':'<path d="M4 4h16"/><rect x="7.5" y="7" width="3" height="12" rx="1"/><rect x="13.5" y="7" width="3" height="7" rx="1"/>',
  'align-bottom':'<path d="M4 20h16"/><rect x="7.5" y="5" width="3" height="12" rx="1"/><rect x="13.5" y="10" width="3" height="7" rx="1"/>',
  'align-middle':'<path d="M4 12h16"/><rect x="7.5" y="5" width="3" height="14" rx="1"/><rect x="13.5" y="7.5" width="3" height="9" rx="1"/>',
  'distribute-h':'<path d="M4 4v16M20 4v16"/><rect x="9" y="8" width="6" height="8" rx="1.4"/>',
  'distribute-v':'<path d="M4 4h16M4 20h16"/><rect x="8" y="9" width="8" height="6" rx="1.4"/>',
  'book':'<path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M18 18H7a2 2 0 0 0-2 2"/><path d="M9 8h6M9 12h6"/>',
  'keyboard':'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 9.5h.01M9.5 9.5h.01M13 9.5h.01M16.5 9.5h.01M6 13h.01M16.5 13h.01M9 13h6"/>',
  'grid':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
  'undo':'<path d="M8 8L3 12l5 4"/><path d="M3 12h12a5 5 0 1 1 0 10h-3"/>',
  'redo':'<path d="M16 8l5 4-5 4"/><path d="M21 12H9a5 5 0 1 0 0 10h3"/>',
  'eye':'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  'play':'<path d="M7 4.5l13 7.5-13 7.5z"/>',
  'sliders':'<path d="M5 7h9M18 7h1M5 12h1M10 12h9M5 17h6M15 17h4"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>',
  'chevron-left':'<path d="M15 6l-6 6 6 6"/>',
  'chevron-right':'<path d="M9 6l6 6-6 6"/>',
  'x':'<path d="M6 6l12 12M18 6L6 18"/>',
  'copy':'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  'trash':'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  'arrow-up':'<path d="M12 20V5M6 11l6-6 6 6"/>',
  'arrow-down':'<path d="M12 4v15M6 13l6 6 6-6"/>',
  'palette':'<path d="M12 3a9 9 0 1 0 1 18 1.5 1.5 0 0 0 1.1-2.5 1.5 1.5 0 0 1 1.1-2.5H18a3 3 0 0 0 3-3c0-5-4-7-9-7z"/><circle cx="7.5" cy="11.5" r="1" fill="currentColor"/><circle cx="12" cy="8" r="1" fill="currentColor"/><circle cx="16.5" cy="11.5" r="1" fill="currentColor"/>',
  'type':'<path d="M4 6V5h16v1"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  'wrench':'<path d="M15 5.5a4 4 0 0 0-5.2 5.2l-6 6 2.5 2.5 6-6A4 4 0 0 0 17.5 8l-2.4 2.4-1.5-1.5L16 6.5z"/>',
  'image':'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5L7 20"/>',
  'film':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  'notebook':'<path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3v18"/><path d="M10 8h6M10 12h6M10 16h3"/>',
  'zap':'<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
  'heading':'<path d="M6 5v14M15 5v14M6 12h9"/>',
  'code':'<path d="M9 8l-4 4 4 4"/><path d="M15 8l4 4-4 4"/>',
  'terminal':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3"/><path d="M13 15h4"/>',
  'quote':'<path d="M6 16c2 0 3-1 3-4V6H4v6h3c0 2-1 2-1 4zM17 16c2 0 3-1 3-4V6h-5v6h3c0 2-1 2-1 4z"/>',
  'list':'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.6" cy="6" r="1.2" fill="currentColor"/><circle cx="4.6" cy="12" r="1.2" fill="currentColor"/><circle cx="4.6" cy="18" r="1.2" fill="currentColor"/>',
  'list-ordered':'<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5.5h1.4v3.6M3.6 15c0-1 1.8-1 1.8 0s-1.8 1.4-1.8 2.6h2"/>',
  'layout-grid':'<rect x="3" y="3" width="7.5" height="7.5" rx="1.4"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.4"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.4"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.4"/>',
  'video':'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
  'help':'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 4.2 1.6c0 1.7-2.2 2-2.2 3.4"/><circle cx="11.5" cy="17.3" r=".7" fill="currentColor"/>',
  'badge':'<circle cx="12" cy="9" r="6"/><path d="M9 14l-1.2 7L12 19l4.2 2-1.2-7"/>',
  'minus':'<path d="M5 12h14"/>',
  'smile':'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.4 2 3.5 2 3.5-2 3.5-2"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/>',
  'button':'<rect x="3" y="4.5" width="18" height="11" rx="2"/><path d="M12 15.5l2.6 5 1.3-3.3 3.3-1.2z"/>',
  'table':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>',
  'check':'<path d="M5 12.5l4.5 4.5L19 7"/>',
  'alert':'<path d="M12 4l9 16H3z"/><path d="M12 10v4"/><circle cx="12" cy="17.2" r=".7" fill="currentColor"/>',
  'info':'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/>'
};
// собрать SVG по имени
function icon(name, size){
  const p = ICONS[name]; if(!p) return '';
  const s = size || 18;
  return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
}
// заполнить статические плейсхолдеры <span class="ic" data-i="name">
function paintIcons(root){
  (root||document).querySelectorAll('[data-i]').forEach(el=>{
    el.innerHTML = icon(el.dataset.i, el.dataset.sz ? +el.dataset.sz : 18);
  });
}

/* ============================================================
   2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
   ============================================================ */

// Флаги наличия библиотек (локально из assets/vendor). ВАЖНО: вычисляются в init() (после defer-загрузки), а не при парсинге.
function detectLibs(){
  KK.state.HAS_MOVEABLE = !!window.Moveable;
  KK.state.HAS_SELECTO  = !!window.Selecto;
  KK.state.HAS_SORTABLE = !!window.Sortable;
  KK.state.HAS_JSZIP    = !!window.JSZip;
  KK.state.HAS_PDF      = !!window.html2canvas && !!(window.jspdf && window.jspdf.jsPDF);
}

// безопасное экранирование HTML
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function uid(p){ return p + '_' + Math.random().toString(36).slice(2,9) + (uid._n=(uid._n||0)+1); }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function nowISO(){ return new Date().toISOString(); }

// inline-стиль «рамки» блока (позиция/размер/трансформ/фон) —
// общий для холста (blockHTML) и экспорта (exportSlideHTML), чтобы не расходились.
function frameStyle(b){
  const st = b.style;
  return `left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;z-index:${b.zIndex||1};`
    + `transform:rotate(${b.rotation||0}deg);background:${st.background};border-radius:${st.borderRadius};`
    + `box-shadow:${st.boxShadow};opacity:${st.opacity!=null?st.opacity:1};padding:${st.padding};`;
}

// Возвращает максимальный zIndex среди блоков слайда (0 если блоков нет).
function topZ(slide){ return slide.blocks.reduce(function(m,b){ return Math.max(m,b.zIndex||0); },0); }

// Безопасный slug имени проекта для имён скачиваемых файлов.
function projectSlug(){ return (KK.project.name||'lesson').replace(/\s+/g,'_'); }

// Базовая конструкция блока: дефолты из KK.BLOCKS[type] + перекрытие через overrides.
// Глубоко клонирует content и style. Поля id/x/y/zIndex/rotation доступны через overrides.
function synthBlock(type, overrides){
  var def = KK.BLOCKS[type];
  var base = {
    id: uid('block'), type: type,
    x: 0, y: 0,
    width: def.w, height: def.h,
    zIndex: 1, rotation: 0,
    content: JSON.parse(JSON.stringify(def.content)),
    style: JSON.parse(JSON.stringify(def.style))
  };
  if(overrides) Object.assign(base, overrides);
  return base;
}

// Проверяет, находится ли фокус в поле ввода (чтобы не перехватывать горячие клавиши).
function isTyping(){ var a=document.activeElement; return a && (a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.isContentEditable); }

// --- Экспорт в window (нужны другим файлам и inline-обработчикам) ---
window.STAGE_W = STAGE_W; window.STAGE_H = STAGE_H;
window.GRID = GRID; window.SNAP = SNAP; window.MIN_SIZE = MIN_SIZE;
window.STORE_KEY = STORE_KEY; window.HISTORY_LIMIT = HISTORY_LIMIT;
window.SAVE_DEBOUNCE = SAVE_DEBOUNCE; window.COALESCE_MS = COALESCE_MS;
window.TOAST_MS = TOAST_MS; window.RESIZE_DEBOUNCE = RESIZE_DEBOUNCE;
window.NUDGE_OFFSET = NUDGE_OFFSET;
window.SWATCHES = SWATCHES; window.GRADIENTS = GRADIENTS;
window.icon = icon; window.paintIcons = paintIcons; window.detectLibs = detectLibs;
window.esc = esc; window.uid = uid; window.clamp = clamp; window.nowISO = nowISO;
window.frameStyle = frameStyle; window.topZ = topZ; window.projectSlug = projectSlug;
window.synthBlock = synthBlock; window.isTyping = isTyping;
})();
