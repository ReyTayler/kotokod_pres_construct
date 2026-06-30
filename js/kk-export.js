(function(){
"use strict";
var KK = (window.KK = window.KK || {});
/* ============================================================
   8. ЭКСПОРТ (HTML-презентация на reveal.js + ZIP + JSON)
   ------------------------------------------------------------
   Движок показа — reveal.js (навигация, масштаб, полный экран, прогресс,
   переходы, fragments). Ядро reveal встраивается в файл (self-contained),
   как и шрифты. Наша часть: блоки/бренд-стили, заметки по N, Skulpt, Prism.
   ============================================================ */
// @font-face для экспорта: base64 (self-contained) или относительный путь как запас.
// Презентация: Phonk Sans (заголовки) + Steppe (текст). Код — JetBrains Mono.
function fontFaces(){
  const P=(typeof window!=='undefined'&&window.__PHONK_B64)?window.__PHONK_B64:'';
  const S=(typeof window!=='undefined'&&window.__STEPPE_B64)?window.__STEPPE_B64:'';
  const phonkSrc  = P ? "url('data:font/otf;base64,"+P+"') format('opentype')" : "url('assets/fonts/PhonkSans-Light.otf') format('opentype')";
  const steppeSrc = S ? "url('data:font/ttf;base64,"+S+"') format('truetype')" : "url('assets/fonts/Steppe-Regular.ttf') format('truetype')";
  return "@font-face{font-family:'Phonk Sans';src:"+phonkSrc+";font-display:swap}"
       + "@font-face{font-family:'Steppe';src:"+steppeSrc+";font-display:swap}";
}
// Ядро reveal.js, встроенное в редактор как строки (assets/vendor/reveal/reveal-embed.js)
function revealCSS(){ return (typeof window!=='undefined'&&window.__REVEAL_CSS)?window.__REVEAL_CSS:''; }
function revealJS(){  return (typeof window!=='undefined'&&window.__REVEAL_JS) ?window.__REVEAL_JS :''; }
// переход слайда КОТОКОД → ближайший пресет reveal.js
function revealTransition(t){ return ({fade:'fade',slide:'slide',zoom:'zoom',flip:'convex','3d':'concave'})[t] || 'fade'; }

// Наши стили (бренд + блоки). Контейнер/навигацию/масштаб даёт reveal.js.
function exportCSS(){
  return fontFaces()+`:root{--bg:#0A0E1A;--bg-2:#0F1730;--blue:#2B4BFF;--cyan:#50DCFE;--indigo:#6366F1;--orange:#FF7A29;--green:#22C55E;--text:#EEF3FF;--muted:#94A3C8;--card:rgba(255,255,255,0.04);--card-border:rgba(255,255,255,0.08);--shadow:0 20px 60px rgba(0,0,0,0.45);--radius:20px;
/* тема reveal.js под бренд КОТОКОД (фон, стрелки, прогресс, ссылки) */
--r-background-color:#0A0E1A;--r-main-color:#EEF3FF;--r-heading-color:#EEF3FF;--r-link-color:#50DCFE;--r-link-color-hover:#7DE8FF;--r-selection-bg-color:#2B4BFF;--r-selection-color:#fff}
*{box-sizing:border-box}
html,body{height:100%;margin:0;overflow:hidden}
body{font-family:'Steppe','Inter',system-ui,sans-serif;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased}
h1,h2,h3,h4{font-family:'Phonk Sans',system-ui,sans-serif}
body::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(800px circle at 15% 20%,rgba(43,75,255,.22),transparent 60%),radial-gradient(900px circle at 85% 80%,rgba(80,220,254,.16),transparent 60%),radial-gradient(600px circle at 50% 50%,rgba(99,102,241,.05),transparent 70%)}
/* reveal: фиксированный кадр 1280×720, контент слева-сверху (центрирование выключено в конфиге) */
.reveal{font-family:'Steppe','Inter',system-ui,sans-serif;color:var(--text)}
.reveal .slides{text-align:left}
.reveal .slides section{padding:0}
.kk-stage{position:relative;width:1280px;height:720px;overflow:hidden}
.brandmark{position:fixed;top:14px;left:22px;z-index:90;display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,var(--blue),var(--cyan));border-radius:9px;padding:5px 11px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:12px;color:#fff;box-shadow:0 6px 18px rgba(43,75,255,.35)}
.brandmark .br{opacity:.7}
.hint{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:90;font-size:11px;color:var(--muted);background:var(--card);backdrop-filter:blur(20px);border:1px solid var(--card-border);padding:6px 14px;border-radius:999px;opacity:.7}
.hint kbd{font-family:'JetBrains Mono',monospace;background:rgba(255,255,255,.08);padding:1px 6px;border-radius:4px;font-size:10px;margin:0 2px;color:var(--text)}
.eb{position:absolute;overflow:hidden;box-sizing:border-box}
.eb-inner{width:100%;height:100%;overflow:auto}
.cv-heading{margin:0;line-height:1.15}
.cv-text{line-height:1.5}
.cv-quote{border-left:4px solid var(--cyan);background:rgba(80,220,254,.09);padding:14px 20px;border-radius:0 12px 12px 0;line-height:1.5}
.cv-list{list-style:none;display:flex;flex-direction:column;gap:8px;padding:0;line-height:1.5}
.cv-list li{display:flex;gap:12px;align-items:flex-start}.cv-list li::before{content:'—';flex:0 0 auto;color:var(--cyan);font-weight:700}
.cv-steps{list-style:none;counter-reset:s;display:flex;flex-direction:column;gap:10px;padding:0}
.cv-steps li{counter-increment:s;display:flex;gap:14px;align-items:flex-start;padding:13px 18px;background:var(--card);border:1px solid var(--card-border);border-radius:14px;line-height:1.55}
.cv-steps li::before{content:counter(s);flex:0 0 28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--cyan));font-weight:800;font-size:13px;color:#fff;margin-top:1px}
.cv-cards{display:grid;gap:12px;height:100%}
.cv-card{background:var(--card);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--card-border);border-radius:14px;padding:16px 18px}
.cv-card h4{font-size:16px;margin-bottom:4px}.cv-card p{font-size:13px;color:var(--muted)}
.cv-question{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;height:100%;gap:10px}
.cv-emoji{display:flex;align-items:center;justify-content:center;height:100%}
.cv-divider{display:flex;align-items:center;height:100%}.cv-divider hr{width:100%;border:none}
.cv-button{display:flex;align-items:center;justify-content:center;height:100%}
.cv-button span{padding:10px 22px;border-radius:10px;font-weight:700;color:#fff;cursor:pointer}
.cv-img{width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit}
.cv-table{border-collapse:collapse;width:100%}
.cv-table th,.cv-table td{border:1px solid var(--card-border);padding:7px 11px;text-align:left}
.cv-table th{background:rgba(43,75,255,.18);font-weight:700}
.reveal pre[class*="language-"]{border-radius:12px!important;padding:16px 18px!important;font-family:'JetBrains Mono',monospace!important;background:#10162B!important;margin:0;height:100%;width:100%;overflow:auto;font-size:inherit;box-shadow:none}
code{font-family:'JetBrains Mono',monospace!important}
.terminal-out{background:#050912;border:1px solid var(--card-border);border-radius:10px;padding:12px 16px;font-family:'JetBrains Mono',monospace;color:#a7f3d0;height:100%;overflow:auto;white-space:pre}
.compiler{background:linear-gradient(180deg,#0A0D19,#0F1730);border:1px solid rgba(43,75,255,.32);border-radius:12px;overflow:hidden;font-family:'JetBrains Mono',monospace;font-size:13px;height:100%;display:flex;flex-direction:column}
.compiler-header{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background:rgba(43,75,255,.10);border-bottom:1px solid rgba(255,255,255,.06)}
.compiler-header .lang-badge{display:inline-flex;align-items:center;gap:6px;color:#a9bdff;font-size:11px;font-weight:600;text-transform:uppercase}
.compiler-header .lang-badge::before{content:'';width:8px;height:8px;border-radius:50%;background:#10B981;box-shadow:0 0 8px rgba(16,185,129,.6)}
.compiler-actions{display:flex;gap:6px}
.compiler-editor{padding:12px 16px;color:#E2E8F0;flex:1;overflow:auto;outline:none;white-space:pre;tab-size:4;line-height:1.55}
.compiler-btn{padding:5px 12px;border:0;border-radius:6px;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:600;cursor:pointer;color:#fff}
.compiler-btn.run{background:linear-gradient(135deg,var(--blue),var(--cyan))}
.compiler-btn.reset{background:rgba(255,255,255,.08);color:#94A3C8}
.compiler-output{display:none;border-top:1px solid rgba(255,255,255,.08);padding:10px 16px;background:#050912;color:#86efac;font-size:12.5px;max-height:130px;overflow:auto;white-space:pre-wrap}
.compiler-output.show{display:block}.compiler-output.error{color:#fca5a5}
.notes{position:fixed;bottom:0;left:0;right:0;background:rgba(5,9,18,.96);backdrop-filter:blur(30px);border-top:1px solid var(--card-border);padding:18px 36px;z-index:95;max-height:42vh;overflow-y:auto;transform:translateY(100%);transition:transform .3s}
.notes.active{transform:translateY(0)}
.notes__header{font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--cyan);margin-bottom:8px}
.notes__body{font-size:15px;color:var(--text);line-height:1.5;white-space:pre-wrap}
/* анимации появления блоков — на текущем слайде reveal (section.present) */
.reveal .slides section.present .eb[data-anim="fade"]{animation:aFade .6s ease backwards}
.reveal .slides section.present .eb[data-anim="slide-up"]{animation:aUp .6s ease backwards}
.reveal .slides section.present .eb[data-anim="zoom"]{animation:aZoom .6s ease backwards}
.reveal .slides section.present .eb[data-anim="bounce"]{animation:aBounce .7s ease backwards}
.reveal .slides section.present .eb[data-anim="pulse"]{animation:aPulse 1.6s ease infinite}
.reveal .slides section.present .eb[data-anim="glow"]{animation:aGlow 1.8s ease infinite}
@keyframes aFade{from{opacity:0}to{opacity:1}}
@keyframes aUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
@keyframes aZoom{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:scale(1)}}
@keyframes aBounce{0%{opacity:0;transform:translateY(-40px)}60%{opacity:1;transform:translateY(10px)}100%{transform:translateY(0)}}
@keyframes aPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
@keyframes aGlow{0%,100%{filter:drop-shadow(0 0 2px rgba(80,220,254,.4))}50%{filter:drop-shadow(0 0 16px rgba(80,220,254,.9))}}
:focus-visible{outline:2px solid var(--cyan);outline-offset:3px}
::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,.1);border-radius:4px}`
  + (KK.componentsExportCSS ? KK.componentsExportCSS() : '');
}

// JS экспортируемой презентации: инициализация reveal.js + заметки(N) + Skulpt + Prism.
function exportJS(){
  return `(function(){
  function $(q,c){return (c||document).querySelector(q);}
  function $$(q,c){return Array.prototype.slice.call((c||document).querySelectorAll(q));}
  // reveal.js: фиксированный кадр 1280×720, без верт. центрирования и overview (Esc свободен).
  if(window.Reveal){ Reveal.initialize({
    width:1280, height:720, margin:0, minScale:0.1, maxScale:2,
    center:false, controls:true, progress:true, slideNumber:false,
    hash:false, history:false, overview:false, touch:true,
    transition:'fade', backgroundTransition:'fade',
    // отключаем лишние клавиши: N — под заметки, буквы P/H/J/K/L не листают,
    // S (speaker-окно) не работает на file://. Остаются стрелки/пробел/PageUp-Down/F.
    keyboard:{ 78:null, 80:null, 72:null, 74:null, 75:null, 76:null, 83:null }
  }); }
  // Заметки преподавателя — своя панель по клавише N (берём текст из data-notes текущего слайда)
  var notes=$('#notes'), nbody=$('#notesBody');
  function updNotes(){ if(!nbody) return; var s=(window.Reveal&&Reveal.getCurrentSlide)?Reveal.getCurrentSlide():null; nbody.textContent=(s&&s.getAttribute('data-notes'))||'—'; }
  if(window.Reveal){ Reveal.on('ready',updNotes); Reveal.on('slidechanged',updNotes); }
  document.addEventListener('keydown',function(e){
    var a=document.activeElement; if(a&&(a.isContentEditable||a.tagName==='TEXTAREA'||a.tagName==='INPUT'))return;
    // N матчим по e.code (физическая клавиша) — иначе при русской раскладке e.key='т'
    if(e.code==='KeyN'||e.key==='n'||e.key==='N'){ if(notes){ notes.classList.toggle('active'); updNotes(); } return; }
    if(e.key==='Escape'){ try{ if(window.frameElement && window.parent && window.parent.closeModal) window.parent.closeModal('previewModal'); }catch(_){ } if(notes) notes.classList.remove('active'); }
  });
  // Skulpt-компиляторы
  function runPython(code,out,btn){out.textContent='';out.className='compiler-output show';
    if(typeof Sk==='undefined'){out.className='compiler-output show error';out.textContent='Skulpt загружается…';return;}
    btn.disabled=true;btn.textContent='Выполняю…';
    Sk.configure({output:function(t){out.textContent+=t;},read:function(f){if(Sk.builtinFiles===undefined||Sk.builtinFiles['files'][f]===undefined)throw 'Файл не найден: '+f;return Sk.builtinFiles['files'][f];},
      inputfun:function(p){return new Promise(function(r){r(window.prompt(p||'Ввод:')||'');});},inputfunTakesPrompt:true,__future__:Sk.python3,execLimit:12000});
    try{Sk.misceval.asyncToPromise(function(){return Sk.importMainWithBody('<stdin>',false,code,true);}).then(
      function(){btn.disabled=false;btn.textContent='▶ Запустить';if(!out.textContent)out.textContent='(вывода нет)';},
      function(err){btn.disabled=false;btn.textContent='▶ Запустить';out.className='compiler-output show error';out.textContent=String(err);});}
    catch(e){btn.disabled=false;btn.textContent='▶ Запустить';out.className='compiler-output show error';out.textContent=String(e);}}
  $$('.compiler').forEach(function(w){var ed=$('.compiler-editor',w),out=$('.compiler-output',w),run=$('.compiler-btn.run',w),rs=$('.compiler-btn.reset',w);if(!ed||!run)return;var orig=ed.textContent;
    run.addEventListener('click',function(e){e.stopPropagation();runPython(ed.textContent,out,run);});
    if(rs)rs.addEventListener('click',function(e){e.stopPropagation();ed.textContent=orig;out.className='compiler-output';});
    ed.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Tab'){e.preventDefault();document.execCommand('insertText',false,'    ');}});});
  // фокус на странице, чтобы клавиши работали сразу (без клика); не мешаем набору в компиляторе
  if(document.body)document.body.setAttribute('tabindex','-1');
  function grab(){try{var a=document.activeElement;if(a&&(a.isContentEditable||a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return;(document.body||document.documentElement).focus();}catch(e){}}
  document.addEventListener('click',grab);window.addEventListener('focus',grab);grab();setTimeout(grab,0);
  if(window.Prism)Prism.highlightAll();
})();`;
}

// генерация HTML одного слайда (reveal-секция: фон + абсолютно позиционированные блоки)
function exportSlideHTML(s){
  let bg=s.background.value;
  if(s.background.type==='image'&&s.background.image) bg=`url('${esc(s.background.image)}') center/cover no-repeat`;
  const blocks = s.blocks.slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0)).map(b=>{
    const frame=frameStyle(b);
    return `<div class="eb" data-anim="${b.style.animation||'none'}" style="${frame}"><div class="eb-inner">${exportContent(b)}</div></div>`;
  }).join('');
  return `<section data-notes="${esc(s.notes||'')}" data-transition="${revealTransition(s.transition)}">
    <div class="kk-stage" style="background:${bg};opacity:${s.background.opacity!=null?s.background.opacity:1}">${blocks}</div>
  </section>`;
}
// контент блока для экспорта (терминал/код/компилятор — рабочие)
function exportContent(b){
  if(b.type==='terminal'){
    return `<div class="terminal-out" style="color:${b.style.color};font-size:${b.style.fontSize}">${esc(b.content.output)}</div>`;
  }
  return renderContent(b, true);
}

function buildPresentationHTML(project){
  const slides = project.slides.map(s=>exportSlideHTML(s)).join('\n');
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(project.name)} — Котокод</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css">
<style>__REVEALCSS__</style>
<style>__CSS__</style>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js"><\/script>
</head>
<body>
<div class="brandmark"><span class="br">&lt;</span>КОТОКОД<span class="br">&gt;</span></div>
<div class="reveal"><div class="slides">
__SLIDES__
</div></div>
<div class="notes" id="notes"><div class="notes__header">Заметки для преподавателя</div><div class="notes__body" id="notesBody">—</div></div>
<div class="hint"><kbd>←</kbd><kbd>→</kbd> слайды · <kbd>N</kbd> заметки · <kbd>F</kbd> полный экран</div>
<script>__REVEALJS__<\/script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"><\/script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js"><\/script>
<script>__JS__<\/script>
</body>
</html>`
  // ВАЖНО: функции-замены, иначе $$/$& в CSS/JS/контенте (и в ядре reveal) схлопнутся.
  // reveal-ядро дополнительно экранируем по '</script>' на случай вхождений.
  .replace('__REVEALCSS__', ()=>revealCSS())
  .replace('__CSS__', ()=>exportCSS())
  .replace('__SLIDES__', ()=>slides)
  .replace('__REVEALJS__', ()=>revealJS().replace(/<\/script>/g,'<\\/script>'))
  .replace('__JS__', ()=>exportJS());
}

// Public namespace — функции остаются глобальными; KK.Export — публичный API.
KK.Export = {
  buildPresentation: buildPresentationHTML,
  exportCSS,
  exportJS,
  exportSlideHTML,
  exportContent,
  fontFaces,
  revealCSS,
  revealJS
};

// --- Экспорт в window ---
// Приватные (только внутри файла): fontFaces, revealCSS, revealJS, revealTransition,
//   exportSlideHTML, buildPresentationHTML
// exportCSS и exportJS нужны как bare-имена в kk-io.js (exportZIP)
// exportContent нужна как bare-имя в golden.js
window.exportCSS = exportCSS;
window.exportJS = exportJS;
window.exportContent = exportContent;
})();
