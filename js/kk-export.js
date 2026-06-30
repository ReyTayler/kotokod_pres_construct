"use strict";
/* ============================================================
   8. ЭКСПОРТ (HTML-презентация + ZIP + JSON)
   ============================================================ */
// CSS экспортируемой презентации (тема КОТОКОД + блоки + анимации)
// @font-face для экспорта: base64 (self-contained, работает в любой папке) или относительный путь как запас.
// Презентация: Phonk Sans (заголовки) + Steppe (текст). Код — JetBrains Mono из Google Fonts.
function fontFaces(){
  const P=(typeof window!=='undefined'&&window.__PHONK_B64)?window.__PHONK_B64:'';
  const S=(typeof window!=='undefined'&&window.__STEPPE_B64)?window.__STEPPE_B64:'';
  const phonkSrc  = P ? "url('data:font/otf;base64,"+P+"') format('opentype')" : "url('assets/fonts/PhonkSans-Light.otf') format('opentype')";
  const steppeSrc = S ? "url('data:font/ttf;base64,"+S+"') format('truetype')" : "url('assets/fonts/Steppe-Regular.ttf') format('truetype')";
  return "@font-face{font-family:'Phonk Sans';src:"+phonkSrc+";font-display:swap}"
       + "@font-face{font-family:'Steppe';src:"+steppeSrc+";font-display:swap}";
}
function exportCSS(){
  return fontFaces()+`:root{--bg:#0A0E1A;--bg-2:#0F1730;--blue:#2B4BFF;--cyan:#50DCFE;--indigo:#6366F1;--orange:#FF7A29;--green:#22C55E;--text:#EEF3FF;--muted:#94A3C8;--card:rgba(255,255,255,0.04);--card-border:rgba(255,255,255,0.08);--shadow:0 20px 60px rgba(0,0,0,0.45);--radius:20px}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;overflow:hidden}
body{font-family:'Steppe','Inter',system-ui,sans-serif;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;position:relative}
h1,h2,h3,h4{font-family:'Phonk Sans',system-ui,sans-serif}
body::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(800px circle at 15% 20%,rgba(43,75,255,.22),transparent 60%),radial-gradient(900px circle at 85% 80%,rgba(80,220,254,.16),transparent 60%),radial-gradient(600px circle at 50% 50%,rgba(99,102,241,.05),transparent 70%)}
.progress{position:fixed;top:0;left:0;right:0;height:4px;background:rgba(255,255,255,.05);z-index:100}
.progress__fill{height:100%;width:0;background:linear-gradient(90deg,var(--blue),var(--cyan));transition:width .3s;box-shadow:0 0 12px rgba(43,75,255,.6)}
.counter{position:fixed;top:16px;right:22px;z-index:90;font-size:13px;color:var(--muted);background:var(--card);backdrop-filter:blur(20px);border:1px solid var(--card-border);padding:6px 14px;border-radius:999px;font-variant-numeric:tabular-nums}
.counter b{color:var(--text)}
.brandmark{position:fixed;top:14px;left:22px;z-index:90;display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,var(--blue),var(--cyan));border-radius:9px;padding:5px 11px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:12px;color:#fff;box-shadow:0 6px 18px rgba(43,75,255,.35)}
.brandmark .br{opacity:.7}
.hint{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:90;font-size:11px;color:var(--muted);background:var(--card);backdrop-filter:blur(20px);border:1px solid var(--card-border);padding:6px 14px;border-radius:999px;opacity:.7}
.hint kbd{font-family:'JetBrains Mono',monospace;background:rgba(255,255,255,.08);padding:1px 6px;border-radius:4px;font-size:10px;margin:0 2px;color:var(--text)}
.deck{position:relative;z-index:1;width:100vw;height:100vh}
.slide{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .45s ease,transform .45s ease}
.slide.active{opacity:1;pointer-events:auto;transform:none!important}
.slide.t-slide{transform:translateX(60px)}.slide.t-slide.prev{transform:translateX(-60px)}
.slide.t-zoom{transform:scale(.92)}.slide.t-zoom.prev{transform:scale(1.05)}
.slide.t-flip{transform:rotateY(35deg)}.slide.t-3d{transform:perspective(1200px) rotateY(45deg) translateX(40px)}
.stage{position:relative;width:1280px;height:720px;flex-shrink:0;transform-origin:center center;overflow:hidden}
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
pre[class*="language-"]{border-radius:12px!important;padding:16px 18px!important;font-family:'JetBrains Mono',monospace!important;background:#10162B!important;margin:0;height:100%;overflow:auto}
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
.slide.active .eb{animation:none}
.slide.active .eb[data-anim="fade"]{animation:aFade .6s ease backwards}
.slide.active .eb[data-anim="slide-up"]{animation:aUp .6s ease backwards}
.slide.active .eb[data-anim="zoom"]{animation:aZoom .6s ease backwards}
.slide.active .eb[data-anim="bounce"]{animation:aBounce .7s ease backwards}
.slide.active .eb[data-anim="pulse"]{animation:aPulse 1.6s ease infinite}
.slide.active .eb[data-anim="glow"]{animation:aGlow 1.8s ease infinite}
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

// JS экспортируемой презентации (навигация + масштаб сцены + Skulpt)
function exportJS(){
  return `(function(){
  function $(q,c){return (c||document).querySelector(q);}
  function $$(q,c){return Array.prototype.slice.call((c||document).querySelectorAll(q));}
  var slides=$$('.slide'),total=slides.length,idx=0;
  var prog=$('#progress'),cur=$('#current'),tot=$('#total'),notes=$('#notes'),nbody=$('#notesBody');
  tot.textContent=total;
  function scaleStages(){var s=Math.min(window.innerWidth/1280,window.innerHeight/720);$$('.stage').forEach(function(st){st.style.transform='scale('+s+')';});}
  function render(){slides.forEach(function(s,i){s.classList.remove('active','prev');if(i===idx)s.classList.add('active');else if(i<idx)s.classList.add('prev');});
    prog.style.width=((idx+1)/total*100)+'%';cur.textContent=idx+1;nbody.textContent=slides[idx].getAttribute('data-notes')||'—';
    if(window.Prism)Prism.highlightAllUnder(slides[idx]);}
  function go(n){idx=Math.max(0,Math.min(total-1,n));render();}
  function next(){go(idx+1);}function prev(){go(idx-1);}
  // полный экран: если дек встроен в iframe того же origin (предпросмотр в редакторе) —
  // выходом владеет родитель; если открыт как отдельный файл — управляем своим документом.
  function deckFrame(){try{return window.frameElement;}catch(e){return null;}}
  function toggleFs(){var fe=deckFrame();
    if(fe){try{var pd=window.parent.document;
      if(pd.fullscreenElement===fe){pd.exitFullscreen&&pd.exitFullscreen();}
      else{var rq=fe.requestFullscreen||fe.webkitRequestFullscreen;rq&&rq.call(fe);}
      return;}catch(e){}}
    if(!document.fullscreenElement){document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();}
    else{document.exitFullscreen&&document.exitFullscreen();}}
  document.addEventListener('keydown',function(e){var a=document.activeElement;if(a&&(a.isContentEditable||a.tagName==='TEXTAREA'||a.tagName==='INPUT'))return;
    // F и N матчим по e.code (физическая клавиша), а не по e.key: при русской
    // раскладке e.key даёт 'а'/'т', и буквенные горячие клавиши не срабатывают.
    if(e.code==='KeyF'||e.key==='f'||e.key==='F'){e.preventDefault();toggleFs();return;}
    if(e.code==='KeyN'||e.key==='n'||e.key==='N'){notes.classList.toggle('active');return;}
    switch(e.key){case 'ArrowRight':case 'PageDown':case ' ':e.preventDefault();next();break;
      case 'ArrowLeft':case 'PageUp':e.preventDefault();prev();break;
      case 'Home':go(0);break;case 'End':go(total-1);break;
      case 'Escape':{var fe2=deckFrame();if(fe2){try{window.parent.closeModal&&window.parent.closeModal('previewModal');}catch(e){}}else if(document.fullscreenElement){document.exitFullscreen();}notes.classList.remove('active');break;}}});
  var tx=0,ty=0;document.addEventListener('touchstart',function(e){tx=e.changedTouches[0].screenX;ty=e.changedTouches[0].screenY;},{passive:true});
  document.addEventListener('touchend',function(e){var dx=e.changedTouches[0].screenX-tx,dy=e.changedTouches[0].screenY-ty;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)){dx<0?next():prev();}},{passive:true});
  document.addEventListener('click',function(e){if(e.target.closest('a,button,input,textarea,code,pre,[contenteditable],.compiler'))return;var x=e.clientX,w=window.innerWidth;if(x<w*0.22)prev();else if(x>w*0.78)next();});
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
  window.addEventListener('resize',scaleStages);scaleStages();
  // Фокус на деке, чтобы клавиши работали СРАЗУ — без клика по странице.
  // При открытии HTML-файла напрямую фокус часто остаётся в адресной строке браузера,
  // и keydown не доходит до страницы. Делаем body фокусируемым и забираем фокус на
  // загрузке/клике/возврате на вкладку. Не трогаем фокус, если печатают в компиляторе.
  if(document.body)document.body.setAttribute('tabindex','-1');
  function grab(){try{var a=document.activeElement;if(a&&(a.isContentEditable||a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return;(document.body||document.documentElement).focus();}catch(e){}}
  document.addEventListener('fullscreenchange',function(){setTimeout(grab,30);});
  document.addEventListener('click',grab);window.addEventListener('focus',grab);
  grab();setTimeout(grab,0);
  if(window.Prism)Prism.highlightAll();render();
})();`;
}

// генерация HTML одного слайда для экспорта
function exportSlideHTML(s, idx){
  let bg=s.background.value;
  if(s.background.type==='image'&&s.background.image) bg=`url('${esc(s.background.image)}') center/cover no-repeat`;
  const blocks = s.blocks.slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0)).map(b=>{
    const frame=frameStyle(b);
    return `<div class="eb" data-anim="${b.style.animation||'none'}" style="${frame}"><div class="eb-inner">${exportContent(b)}</div></div>`;
  }).join('');
  const tcls = s.transition&&s.transition!=='fade' ? 't-'+s.transition : '';
  return `<section class="slide ${idx===0?'active':''} ${tcls}" data-notes="${esc(s.notes||'')}">
    <div class="stage" style="background:${bg};opacity:${s.background.opacity!=null?s.background.opacity:1}">${blocks}</div>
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
  const slides = project.slides.map((s,i)=>exportSlideHTML(s,i)).join('\n');
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(project.name)} — Котокод</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css">
<style>__CSS__</style>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js"><\/script>
</head>
<body>
<div class="progress"><div class="progress__fill" id="progress"></div></div>
<div class="brandmark"><span class="br">&lt;</span>КОТОКОД<span class="br">&gt;</span></div>
<div class="counter"><b id="current">1</b> / <span id="total">1</span></div>
<main class="deck">
__SLIDES__
</main>
<div class="notes" id="notes"><div class="notes__header">Заметки для преподавателя</div><div class="notes__body" id="notesBody">—</div></div>
<div class="hint"><kbd>←</kbd><kbd>→</kbd> слайды · <kbd>N</kbd> заметки · <kbd>F</kbd> полный экран · <kbd>Esc</kbd> выход</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"><\/script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js"><\/script>
<script>__JS__<\/script>
</body>
</html>`
  // ВАЖНО: функция-замена, иначе $$/$& в CSS/JS/контенте схлопнутся (спецсимволы replace)
  .replace('__CSS__', ()=>exportCSS())
  .replace('__SLIDES__', ()=>slides)
  .replace('__JS__', ()=>exportJS());
}

// Public namespace — функции остаются глобальными (внутренние вызовы и inline-хендлеры
// продолжают резолвиться как обычно); KK.Export — публичный API для внешнего кода.
KK.Export = {
  buildPresentation: buildPresentationHTML,
  exportCSS,
  exportJS,
  exportSlideHTML,
  exportContent,
  fontFaces
};
