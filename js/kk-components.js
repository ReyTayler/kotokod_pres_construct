(function(){
"use strict";
var KK = (window.KK = window.KK || {});
/* ============================================================
   КОТОКОД · kk-components.js
   База готовых компонентов, адаптированных из дизайн-системы
   презентаций EdisonGames под бренд Котокод.
   Регистрирует KK.COMPONENTS, вливает их в KK.BLOCKS, добавляет
   группы палитры (KK.PALETTE_GROUPS), парсеры массивных полей
   (KK.parseField) и инъекцию CSS (редактор + экспорт).
   ЗАГРУЖАЕТСЯ ПОСЛЕ kk-blocks.js (нужен baseStyle).
   ============================================================ */
(function(){
  // короткий помощник центрирования мелких инлайн-компонентов в блоке
  function center(html){ return '<div class="cv-center">'+html+'</div>'; }
  // экранирование с переносами строк → <br>
  function multiline(s){ return esc(s).replace(/\n/g,'<br>'); }

  KK.COMPONENTS = {

    /* ---------- Текст и данные ---------- */
    kv:{ icon:'table', label:'Глоссарий', w:560, h:200, group:'data',
      content:{ items:[{k:'параметр',v:'имя-заполнитель в определении функции'},{k:'аргумент',v:'конкретное значение при вызове'}] },
      style:baseStyle({ padding:'4px' }),
      render(b){ const c=b.content;
        return '<div class="cv-kv">'+(c.items||[]).map(it=>
          '<div class="cv-kv__item"><div class="cv-kv__key">'+esc(it.k)+'</div><div class="cv-kv__val">'+esc(it.v)+'</div></div>').join('')+'</div>'; },
      fields(c,h){ return h.ta('Пары «ключ | значение» (каждая с новой строки)','__kv',(c.items||[]).map(x=>x.k+' | '+x.v).join('\n')); } },

    timeline:{ icon:'list-ordered', label:'Тайм-план', w:600, h:300, group:'data',
      content:{ items:[{time:'0–10 мин',title:'Разбор ДЗ',text:'Смотрим решения, частые ошибки'},{time:'10–25 мин',title:'Новая тема',text:'Объясняем концепцию на примере'}] },
      style:baseStyle({ padding:'4px' }),
      render(b){ const c=b.content;
        return '<div class="cv-timeline">'+(c.items||[]).map(it=>
          '<div class="cv-tl__row"><div class="cv-tl__time">'+esc(it.time)+'</div><div class="cv-tl__body"><h3>'+esc(it.title)+'</h3><p>'+esc(it.text)+'</p></div></div>').join('')+'</div>'; },
      fields(c,h){ return h.ta('Строки «время | заголовок | текст» (каждая с новой строки)','__timeline',(c.items||[]).map(x=>x.time+' | '+x.title+' | '+x.text).join('\n')); } },

    idxtable:{ icon:'table', label:'Индекс-таблица', w:420, h:120, group:'data',
      content:{ top:['0','1','2','3','4','5'], bottom:['F','R','I','E','N','D'] },
      style:baseStyle({ padding:'4px' }),
      render(b){ const c=b.content;
        return center('<table class="cv-idx"><tr>'+(c.top||[]).map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr><tr>'+(c.bottom||[]).map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr></table>'); },
      fields(c,h){ return h.tx('Верхняя строка (через пробел)','__idxTop',(c.top||[]).join(' '))+h.tx('Нижняя строка (через пробел)','__idxBot',(c.bottom||[]).join(' ')); } },

    ascii:{ icon:'code', label:'ASCII-блок', w:520, h:180, group:'data',
      content:{ text:'Вопрос|Вар1|Вар2|Ответ\nСтолица?|Москва|Питер|1\n2**10=?|1024|512|1' },
      style:baseStyle({ padding:'0' }),
      render(b){ return '<div class="cv-ascii">'+esc(b.content.text)+'</div>'; },
      fields(c,h){ return h.ta('Текст (моноширинный, переносы сохраняются)','text',c.text); } },

    /* ---------- Карточки и секции ---------- */
    dept:{ icon:'layout-grid', label:'Карточка-секция', w:360, h:140, group:'cards',
      content:{ num:'1', title:'Название отдела', text:'Короткое описание задачи отдела' },
      style:baseStyle({ padding:'0' }),
      render(b){ const c=b.content;
        return '<div class="cv-dept"><div class="cv-dept__h"><span class="cv-dept__num">'+esc(c.num)+'</span><span class="cv-dept__title">'+esc(c.title)+'</span></div><p>'+esc(c.text)+'</p></div>'; },
      fields(c,h){ return h.tx('Номер',  'num',c.num)+h.tx('Заголовок','title',c.title)+h.ta('Текст','text',c.text); } },

    defence:{ icon:'badge', label:'Блок защиты', w:440, h:170, group:'cards',
      content:{ num:'Часть 1', time:'1 минута', title:'Что делает программа', text:'2–3 предложения без технических деталей' },
      style:baseStyle({ padding:'0' }),
      render(b){ const c=b.content;
        return '<div class="cv-defence"><span class="cv-defence__num">'+esc(c.num)+'</span><span class="cv-defence__time">'+esc(c.time)+'</span><h3>'+esc(c.title)+'</h3><p>'+esc(c.text)+'</p></div>'; },
      fields(c,h){ return h.tx('Номер части','num',c.num)+h.tx('Тег времени','time',c.time)+h.tx('Заголовок','title',c.title)+h.ta('Текст','text',c.text); } },

    compare:{ icon:'layout-grid', label:'Сравнение VS', w:680, h:200, group:'cards',
      content:{ leftTitle:'❌ Плохо', leftText:'Непонятно, что нужно', rightTitle:'✅ Хорошо', rightText:'Чётко и конкретно' },
      style:baseStyle({ padding:'0' }),
      render(b){ const c=b.content;
        return '<div class="cv-compare"><div class="cv-compare__card"><h3>'+esc(c.leftTitle)+'</h3><p>'+esc(c.leftText)+'</p></div><div class="cv-compare__vs">VS</div><div class="cv-compare__card"><h3>'+esc(c.rightTitle)+'</h3><p>'+esc(c.rightText)+'</p></div></div>'; },
      fields(c,h){ return h.tx('Левый заголовок','leftTitle',c.leftTitle)+h.ta('Левый текст','leftText',c.leftText)+h.tx('Правый заголовок','rightTitle',c.rightTitle)+h.ta('Правый текст','rightText',c.rightText); } },

    checklist:{ icon:'check', label:'Чек-лист', w:560, h:200, group:'cards',
      content:{ items:['Есть ли главное меню?','Есть ли экран конца игры?','Сохраняется ли результат?'] },
      style:baseStyle({ padding:'0' }),
      render(b){ const c=b.content;
        return '<ul class="cv-checklist">'+(c.items||[]).map((it,i)=>
          '<li><span class="cv-chk">'+(i+1)+'</span><div>'+esc(it)+'</div></li>').join('')+'</ul>'; },
      fields(c,h){ return h.ta('Пункты (каждый с новой строки)','__items',(c.items||[]).join('\n')); } },

    /* ---------- AI и код ---------- */
    prompt:{ icon:'quote', label:'AI-промпт', w:560, h:180, group:'ai',
      content:{ label:'Пример — объяснение ошибки', text:'Я учусь Python, мне 12 лет. Ты — добрый учитель.\nОбъясни ошибку простыми словами, потом покажи пример.' },
      style:baseStyle({ padding:'0' }),
      render(b){ const c=b.content;
        return '<div class="cv-prompt"><div class="cv-prompt__label">'+esc(c.label)+'</div><div class="cv-prompt__box">'+multiline(c.text)+'</div></div>'; },
      fields(c,h){ return h.tx('Лейбл','label',c.label)+h.ta('Текст промпта','text',c.text); } },

    ide:{ icon:'terminal', label:'IDE-окно', w:560, h:240, group:'ai',
      content:{ filename:'hello.py — Котокод IDE', code:'# Функция приветствия\ndef greet():', suggestion:'    name = input("Как тебя зовут? ")\n    print(f"Привет, {name}!")' },
      style:baseStyle({ padding:'0' }),
      render(b){ const c=b.content;
        return '<div class="cv-ide"><div class="cv-ide__bar"><span class="cv-ide__dots"><span></span><span></span><span></span></span><span class="cv-ide__name">'+esc(c.filename)+'</span></div><div class="cv-ide__body"><pre>'+esc(c.code)+'</pre><div class="cv-ide__sug">'+esc(c.suggestion)+'</div></div></div>'; },
      fields(c,h){ return h.tx('Имя файла','filename',c.filename)+h.ta('Код','code',c.code)+h.ta('Подсказка ИИ','suggestion',c.suggestion); } },

    kbd:{ icon:'button', label:'Клавиша', w:140, h:48, group:'ai',
      content:{ text:'Ctrl+L' },
      style:baseStyle({ padding:'0' }),
      render(b){ return center('<span class="cv-kbd">'+esc(b.content.text)+'</span>'); },
      fields(c,h){ return h.tx('Текст клавиши','text',c.text); } },

    /* ---------- Обложки ---------- */
    bubble:{ icon:'quote', label:'Обложка-пузырь', w:560, h:200, group:'cover',
      content:{ text:'Как разработчики пишут и запускают код' },
      style:baseStyle({ padding:'0' }),
      render(b){ return center('<div class="cv-bubble"><h1>'+esc(b.content.text)+'</h1></div>'); },
      fields(c,h){ return h.ta('Заголовок','text',c.text); } },

    heronum:{ icon:'type', label:'Большая цифра', w:300, h:180, group:'cover',
      content:{ text:'60' },
      style:baseStyle({ padding:'0' }),
      render(b){ return center('<div class="cv-heronum">'+esc(b.content.text)+'</div>'); },
      fields(c,h){ return h.tx('Цифра / текст','text',c.text); } },

    timetag:{ icon:'info', label:'Тег времени', w:160, h:40, group:'cover',
      content:{ text:'1 минута' },
      style:baseStyle({ padding:'0' }),
      render(b){ return center('<span class="cv-timetag">'+esc(b.content.text)+'</span>'); },
      fields(c,h){ return h.tx('Текст','text',c.text); } },

    site:{ icon:'image', label:'Мокап сайта', w:480, h:280, group:'cover',
      content:{ url:'petya.kotokod.app', title:'Петя Иванов', subtitle:'Юный Python-разработчик · Котокод' },
      style:baseStyle({ padding:'0' }),
      render(b){ const c=b.content;
        return '<div class="cv-site"><div class="cv-site__nav"><span class="cv-site__dot" style="background:#EF4444"></span><span class="cv-site__dot" style="background:#FF7A29"></span><span class="cv-site__dot" style="background:#22C55E"></span><span class="cv-site__url">'+esc(c.url)+'</span></div><div class="cv-site__body"><div class="cv-site__title">'+esc(c.title)+'</div><div class="cv-site__sub">'+esc(c.subtitle)+'</div></div></div>'; },
      fields(c,h){ return h.tx('URL','url',c.url)+h.tx('Заголовок','title',c.title)+h.tx('Подзаголовок','subtitle',c.subtitle); } }
  };

  /* ---------- CSS компонентов (бренд Котокод) ---------- */
  KK.COMPONENTS_CSS = [
    '.cv-center{display:flex;align-items:center;justify-content:center;height:100%;width:100%}',
    /* kv */
    '.cv-kv{display:flex;flex-direction:column;gap:12px}',
    '.cv-kv__item{display:flex;gap:16px;align-items:baseline;padding:10px 0;border-bottom:1px dashed rgba(255,255,255,.08)}',
    '.cv-kv__item:last-child{border-bottom:none}',
    ".cv-kv__key{font-family:'JetBrains Mono',monospace;font-size:14px;color:#50DCFE;flex:0 0 160px;font-weight:600}",
    '.cv-kv__val{font-size:15px;color:#EEF3FF;line-height:1.45}',
    /* timeline */
    '.cv-timeline{display:flex;flex-direction:column;gap:10px}',
    '.cv-tl__row{display:grid;grid-template-columns:130px 1fr;gap:18px;align-items:flex-start;padding:13px 18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:14px}',
    ".cv-tl__time{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:#50DCFE}",
    '.cv-tl__body h3{font-size:16px;margin:0 0 2px;color:#EEF3FF}',
    '.cv-tl__body p{font-size:13px;color:#94A3C8;margin:0;line-height:1.45}',
    /* idx-table */
    ".cv-idx{border-collapse:collapse;font-family:'JetBrains Mono',monospace;font-size:15px}",
    '.cv-idx td{border:1px solid rgba(255,255,255,.08);padding:8px 18px;text-align:center;color:#EEF3FF}',
    '.cv-idx tr:first-child td{background:rgba(43,75,255,.15);color:#a9bdff;font-weight:700}',
    '.cv-idx tr:last-child td{color:#FF7A29;font-weight:700}',
    /* ascii */
    ".cv-ascii{font-family:'JetBrains Mono',monospace;font-size:12px;line-height:1.5;color:#7ee787;background:#0d1117;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:16px 20px;white-space:pre;overflow:auto;height:100%}",
    /* dept */
    '.cv-dept{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:15px 20px;display:flex;flex-direction:column;gap:6px;height:100%}',
    '.cv-dept__h{display:flex;align-items:center;gap:10px}',
    ".cv-dept__num{font-size:17px;font-weight:800;color:#50DCFE;font-family:'JetBrains Mono',monospace;flex-shrink:0}",
    '.cv-dept__title{font-size:15px;font-weight:700;color:#EEF3FF}',
    '.cv-dept p{font-size:13px;color:#94A3C8;margin:0;line-height:1.5}',
    /* defence */
    '.cv-defence{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:18px 22px;position:relative;height:100%}',
    '.cv-defence__num{position:absolute;top:-10px;left:16px;background:#FF7A29;color:#fff;font-weight:700;font-size:13px;padding:3px 12px;border-radius:999px}',
    ".cv-defence__time{display:inline-block;background:rgba(255,122,41,.12);color:#FF7A29;font-size:12px;font-weight:600;padding:2px 10px;border-radius:999px;margin-bottom:8px;font-family:'JetBrains Mono',monospace}",
    '.cv-defence h3{margin:6px 0;font-size:16px;color:#EEF3FF}',
    '.cv-defence p{font-size:14px;color:#94A3C8;line-height:1.5;margin:0}',
    /* compare */
    '.cv-compare{display:grid;grid-template-columns:1fr auto 1fr;gap:20px;align-items:stretch;height:100%}',
    '.cv-compare__card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:18px 20px}',
    '.cv-compare__card h3{margin:0 0 6px;font-size:17px;color:#EEF3FF}',
    '.cv-compare__card p{margin:0;font-size:14px;color:#94A3C8;line-height:1.5}',
    ".cv-compare__vs{display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:#94A3C8;font-family:'JetBrains Mono',monospace}",
    /* checklist */
    '.cv-checklist{list-style:none;display:flex;flex-direction:column;gap:8px;padding:0;margin:0}',
    '.cv-checklist li{display:flex;gap:12px;align-items:flex-start;font-size:15px;color:#EEF3FF;padding:10px 14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:12px;line-height:1.5}',
    '.cv-chk{flex-shrink:0;width:26px;height:26px;border-radius:6px;border:2px solid rgba(34,197,94,.4);background:rgba(34,197,94,.08);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#22C55E}',
    /* prompt */
    '.cv-prompt__label{font-size:11px;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#50DCFE;margin-bottom:8px}',
    ".cv-prompt__box{background:#050912;border:1px solid rgba(43,75,255,.4);border-radius:12px;padding:16px 18px;font-family:'JetBrains Mono',monospace;font-size:13px;color:#a5f3fc;line-height:1.65}",
    /* ide */
    '.cv-ide{background:#0c1119;border:1px solid rgba(255,255,255,.08);border-radius:14px;overflow:hidden;height:100%;display:flex;flex-direction:column}',
    ".cv-ide__bar{background:#10162B;padding:10px 16px;display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:12px;color:#94A3C8}",
    '.cv-ide__dots{display:inline-flex;gap:6px}',
    '.cv-ide__dots span{width:10px;height:10px;border-radius:50%;display:inline-block}',
    '.cv-ide__dots span:nth-child(1){background:#EF4444}.cv-ide__dots span:nth-child(2){background:#FF7A29}.cv-ide__dots span:nth-child(3){background:#22C55E}',
    ".cv-ide__body{padding:16px 18px;font-family:'JetBrains Mono',monospace;font-size:14px;color:#E2E8F0;line-height:1.6;flex:1;overflow:auto}",
    '.cv-ide__body pre{margin:0;font:inherit;color:inherit;white-space:pre-wrap}',
    '.cv-ide__sug{background:rgba(43,75,255,.15);border:1px solid rgba(43,75,255,.3);border-radius:6px;padding:6px 12px;margin-top:6px;color:#a9bdff;font-size:13px;white-space:pre-wrap;animation:cvBlink 1.5s infinite}',
    '@keyframes cvBlink{0%,100%{opacity:1}50%{opacity:.45}}',
    /* kbd */
    ".cv-kbd{display:inline-block;padding:5px 12px;border-radius:6px;background:#1F2937;border:1px solid rgba(255,255,255,.08);font-size:14px;font-family:'JetBrains Mono',monospace;color:#E5E7EB;box-shadow:0 2px 0 #0A0E1A}",
    /* bubble */
    '.cv-bubble{background:#fff;border-radius:28px;padding:32px 48px;text-align:center;position:relative;display:inline-block;box-shadow:0 8px 40px rgba(0,0,0,.25)}',
    ".cv-bubble h1{color:#10162B;font-size:clamp(20px,2.6vw,32px);line-height:1.2;font-weight:800;margin:0;font-family:'Phonk Sans',system-ui,sans-serif}",
    '.cv-bubble::after{content:"";position:absolute;bottom:-26px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-top:26px solid #fff}',
    /* heronum */
    ".cv-heronum{font-size:clamp(60px,14vw,160px);font-weight:800;line-height:.9;letter-spacing:-.04em;background:linear-gradient(135deg,#2B4BFF,#50DCFE);-webkit-background-clip:text;background-clip:text;color:transparent;font-family:'Phonk Sans',system-ui,sans-serif}",
    /* timetag */
    ".cv-timetag{display:inline-block;background:rgba(255,122,41,.12);color:#FF7A29;font-size:12px;font-weight:600;padding:4px 12px;border-radius:999px;font-family:'JetBrains Mono',monospace}",
    /* site */
    '.cv-site{background:#0d1117;border:1px solid rgba(255,255,255,.1);border-radius:12px;overflow:hidden;height:100%;display:flex;flex-direction:column}',
    '.cv-site__nav{background:#10162B;padding:10px 16px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,.08)}',
    '.cv-site__dot{width:8px;height:8px;border-radius:50%;display:inline-block}',
    ".cv-site__url{color:#94A3C8;font-size:12px;font-family:'JetBrains Mono',monospace;margin-left:6px}",
    '.cv-site__body{padding:24px 16px;text-align:center;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center}',
    ".cv-site__title{font-size:22px;font-weight:800;color:#50DCFE;font-family:'JetBrains Mono',monospace}",
    '.cv-site__sub{font-size:13px;color:#94A3C8;margin-top:4px}'
  ].join('');

  // одна строка CSS для редактора и для экспорта
  KK.componentsExportCSS = function(){ return KK.COMPONENTS_CSS; };

  /* ---------- Парсер массивных полей компонентов ----------
     Возвращает true, если поле обработано (иначе setContent применит
     обычное присваивание b.content[field]=val). */
  KK.parseField = function(b, field, val){
    if(field==='__kv'){
      b.content.items = val.split('\n').filter(x=>x.trim()).map(l=>{ const [k,...r]=l.split('|'); return { k:(k||'').trim(), v:(r.join('|')||'').trim() }; });
      return true;
    }
    if(field==='__timeline'){
      b.content.items = val.split('\n').filter(x=>x.trim()).map(l=>{ const p=l.split('|'); return { time:(p[0]||'').trim(), title:(p[1]||'').trim(), text:(p.slice(2).join('|')||'').trim() }; });
      return true;
    }
    if(field==='__idxTop'){ b.content.top = val.split(/\s+/).filter(Boolean); return true; }
    if(field==='__idxBot'){ b.content.bottom = val.split(/\s+/).filter(Boolean); return true; }
    return false;
  };

  /* ---------- Вливаем компоненты в реестр блоков ---------- */
  Object.keys(KK.COMPONENTS).forEach(function(t){ KK.BLOCKS[t] = KK.COMPONENTS[t]; });

  // группы для палитры (порядок и заголовки)
  KK.PALETTE_GROUPS = [
    { title:'Текст и данные',    types:['kv','timeline','idxtable','ascii'] },
    { title:'Карточки и секции', types:['dept','defence','compare','checklist'] },
    { title:'AI и код',          types:['prompt','ide','kbd'] },
    { title:'Обложки',           types:['bubble','heronum','timetag','site'] }
  ];

  /* ---------- Инъекция CSS компонентов в редактор ---------- */
  (function injectEditorCSS(){
    if(document.getElementById('kk-components-css')) return;
    const st = document.createElement('style');
    st.id = 'kk-components-css';
    st.textContent = KK.COMPONENTS_CSS;
    document.head.appendChild(st);
  })();

})();
// kk-components.js: все API на KK-неймспейсе; новых bare-экспортов нет.
})();
