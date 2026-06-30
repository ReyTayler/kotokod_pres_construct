(function(){
"use strict";
var KK = (window.KK = window.KK || {});
/* ============================================================
   3. ТИПЫ БЛОКОВ (реестр: дефолты, размеры, рендер, поля)
   ============================================================ */
// общий стиль по умолчанию для любого блока
function baseStyle(extra){
  return Object.assign({
    color:'#EEF3FF', background:'transparent', fontSize:'18px', fontWeight:'400',
    textAlign:'left', padding:'8px', borderRadius:'0', boxShadow:'none',
    animation:'none', duration:'400ms', opacity:1
  }, extra||{});
}

KK.BLOCKS = {
  heading:{ icon:'heading', label:'Заголовок', w:640, h:72,
    content:{ text:'Заголовок урока', level:1 },
    style:baseStyle({ fontSize:'44px', fontWeight:'800' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
      const lv = c.level||1;
      return `<h${lv} class="cv-heading" style="${txtStyle}">${esc(c.text)}</h${lv}>`;
    },
    fields(c,h){ return h.tx('Текст','text',c.text)+`<div class="fg"><label>Уровень</label><select onchange="setContent('level',+this.value)">${[1,2,3,4].map(l=>`<option value="${l}" ${c.level===l?'selected':''}>H${l}</option>`).join('')}</select></div>`; } },
  text:{ icon:'type', label:'Текст', w:520, h:90,
    content:{ text:'Текст параграфа. Объясни идею простыми словами.' },
    style:baseStyle({ fontSize:'18px', color:'#94A3C8' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
      return `<div class="cv-text" style="${txtStyle}">${esc(c.text).replace(/\n/g,'<br>')}</div>`;
    },
    fields(c,h){ return h.ta('Текст','text',c.text); } },
  code:{ icon:'code', label:'Код', w:560, h:160,
    content:{ code:'print("Привет, мир!")', caption:'Первая программа', language:'python' },
    style:baseStyle({ fontSize:'15px', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      if(exp){
        return `<pre style="margin:0;border-radius:12px;height:100%;overflow:auto"><code class="language-${esc(c.language||'python')}">${esc(c.code)}</code></pre>`
          + (c.caption?`<div style="font-size:13px;color:#64748b;margin-top:6px">${esc(c.caption)}</div>`:'');
      }
      return `<pre class="cv-code" style="margin:0;background:#10162B;padding:12px 16px;color:#a7f3d0;font-size:${st.fontSize};height:100%">${esc(c.code)}</pre>`;
    },
    fields(c,h){ return h.ta('Код Python','code',c.code)+h.tx('Подпись','caption',c.caption||''); } },
  compiler:{ icon:'play', label:'Компилятор', w:600, h:230,
    content:{ code:'print("Привет, мир!")\nprint(2 + 2)' },
    style:baseStyle({ fontSize:'14px', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      if(exp){
        return `<div class="compiler" data-lang="python" style="height:100%">
          <div class="compiler-header"><span class="lang-badge">Python — попробуй прямо здесь!</span>
            <div class="compiler-actions"><button class="compiler-btn reset" type="button">↻ Сбросить</button><button class="compiler-btn run" type="button">▶ Запустить</button></div>
          </div>
          <div class="compiler-editor" contenteditable="true" spellcheck="false">${esc(c.code)}</div>
          <div class="compiler-output"></div></div>`;
      }
      return `<div class="cv-compiler">
        <div class="cv-compiler__bar"><span style="display:inline-flex;align-items:center;gap:6px">${icon('terminal',13)} Python</span><span class="run">▶ Запустить</span></div>
        <div class="cv-compiler__code">${esc(c.code)}</div></div>`;
    },
    fields(c,h){ return h.ta('Код Python','code',c.code); } },
  terminal:{ icon:'terminal', label:'Терминал', w:520, h:130,
    content:{ output:'Привет, мир!\n4' },
    style:baseStyle({ fontSize:'15px', color:'#a7f3d0', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      return `<div class="cv-terminal" style="background:#050912;padding:12px 16px;color:${st.color};font-size:${st.fontSize};height:100%;border:1px solid rgba(255,255,255,.06)">${esc(c.output)}</div>`;
    },
    fields(c,h){ return h.ta('Вывод','output',c.output); } },
  quote:{ icon:'quote', label:'Цитата', w:560, h:100,
    content:{ text:'Программирование — это супер-сила!', author:'' },
    style:baseStyle({ fontSize:'20px', fontWeight:'600' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
      return `<div class="cv-quote" style="${txtStyle}">${esc(c.text)}${c.author?`<div style="font-size:.7em;color:#94A3C8;margin-top:6px;font-weight:400">— ${esc(c.author)}</div>`:''}</div>`;
    },
    fields(c,h){ return h.ta('Цитата','text',c.text)+h.tx('Автор','author',c.author||''); } },
  list:{ icon:'list', label:'Список', w:480, h:150,
    content:{ items:['Первый пункт','Второй пункт','Третий пункт'] },
    style:baseStyle({ fontSize:'18px' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
      return `<ul class="cv-list" style="${txtStyle}">${(c.items||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`;
    },
    fields(c,h){ return h.ta('Пункты (каждый с новой строки)','__items',(c.items||[]).join('\n')); } },
  steps:{ icon:'list-ordered', label:'Шаги', w:520, h:180,
    content:{ items:['Открой редактор','Напиши код','Запусти программу'] },
    style:baseStyle({ fontSize:'16px' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
      return `<ol class="cv-steps" style="${txtStyle}">${(c.items||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ol>`;
    },
    fields(c,h){ return h.ta('Шаги (каждый с новой строки)','__items',(c.items||[]).join('\n')); } },
  cards:{ icon:'layout-grid', label:'Карточки', w:640, h:200,
    content:{ cards:[{title:'Python',text:'Язык программирования'},{title:'AI',text:'Искусственный интеллект'}], cols:2 },
    style:baseStyle({ fontSize:'14px', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      return `<div class="cv-cards" style="grid-template-columns:repeat(${c.cols||2},1fr)">${(c.cards||[]).map(cd=>`<div class="cv-card"><h4 style="color:${st.color}">${esc(cd.title)}</h4><p>${esc(cd.text)}</p></div>`).join('')}</div>`;
    },
    fields(c,h){
      return h.ta('Карточки (заголовок|текст, с новой строки)','__cards',(c.cards||[]).map(x=>x.title+'|'+x.text).join('\n'))
        +`<div class="fg"><label>Колонок</label><select onchange="setContent('cols',+this.value)">${[1,2,3].map(n=>`<option value="${n}" ${c.cols===n?'selected':''}>${n}</option>`).join('')}</select></div>`;
    } },
  image:{ icon:'image', label:'Изображение', w:360, h:240,
    content:{ url:'', alt:'Картинка', caption:'' },
    style:baseStyle({ padding:'0', borderRadius:'12px' }),
    render(b,exp){
      const c=b.content, st=b.style;
      if(c.url) return `<img class="cv-img" src="${esc(c.url)}" alt="${esc(c.alt)}">`;
      return `<div class="cv-img-ph">${icon('image',30)}Изображение<div style="font-size:11px">укажи URL в свойствах</div></div>`;
    },
    fields(c,h){ return h.tx('URL картинки','url',c.url||'')+h.tx('Alt','alt',c.alt||'')+h.tx('Подпись','caption',c.caption||''); } },
  video:{ icon:'video', label:'Видео', w:480, h:270,
    content:{ url:'', autoplay:false, loop:false },
    style:baseStyle({ padding:'0', borderRadius:'12px' }),
    render(b,exp){
      const c=b.content, st=b.style;
      if(c.url && exp) return `<video class="cv-img" src="${esc(c.url)}" ${c.autoplay?'autoplay muted':''} ${c.loop?'loop':''} controls></video>`;
      return `<div class="cv-video-ph">${icon('video',30)}Видео${c.url?'':'<div style="font-size:11px">укажи URL в свойствах</div>'}</div>`;
    },
    fields(c,h){
      return h.tx('URL видео','url',c.url||'')
        +`<div class="fg"><label><input type="checkbox" ${c.autoplay?'checked':''} onchange="setContent('autoplay',this.checked)" style="width:auto"> Автовоспроизведение</label></div>`
        +`<div class="fg"><label><input type="checkbox" ${c.loop?'checked':''} onchange="setContent('loop',this.checked)" style="width:auto"> Зациклить</label></div>`;
    } },
  question:{ icon:'help', label:'Вопрос', w:560, h:200,
    content:{ text:'Как думаешь, что выведет программа?', hint:'Подумай о порядке строк' },
    style:baseStyle({ fontSize:'24px', fontWeight:'700', textAlign:'center', background:'rgba(80,220,254,0.09)', borderRadius:'16px' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
      return `<div class="cv-question" style="${txtStyle}">${icon('help',46)}<div>${esc(c.text)}</div>${c.hint?`<div style="font-size:.55em;color:#94A3C8;font-weight:400;display:inline-flex;align-items:center;gap:5px">${icon('info',14)} ${esc(c.hint)}</div>`:''}</div>`;
    },
    fields(c,h){ return h.ta('Вопрос','text',c.text)+h.tx('Подсказка','hint',c.hint||''); } },
  badge:{ icon:'badge', label:'Бейдж', w:160, h:44,
    content:{ text:'Урок №1', color:'#22C55E' },
    style:baseStyle({ fontSize:'15px', fontWeight:'700', textAlign:'center' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
      return `<div class="cv-badge" style="${txtStyle};background:${c.color};color:#fff;width:100%;height:100%;justify-content:center">${esc(c.text)}</div>`;
    },
    fields(c,h){ return h.tx('Текст','text',c.text)+h.colorRow('Цвет бейджа',c.color,"setContent('color',VAL)"); } },
  divider:{ icon:'minus', label:'Разделитель', w:400, h:24,
    content:{ lineStyle:'solid', thickness:'2px' },
    style:baseStyle({ color:'#50DCFE', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      return `<div class="cv-divider"><hr style="border-top-style:${c.lineStyle};border-top-width:${c.thickness};border-top-color:${st.color}"></div>`;
    },
    fields(c,h){
      return `<div class="fg"><label>Стиль линии</label><select onchange="setContent('lineStyle',this.value)">${['solid','dashed','dotted'].map(s=>`<option ${c.lineStyle===s?'selected':''}>${s}</option>`).join('')}</select></div>`
        +h.tx('Толщина (напр. 2px)','thickness',c.thickness);
    } },
  emoji:{ icon:'smile', label:'Эмодзи', w:120, h:120,
    content:{ emoji:'🐱' },
    style:baseStyle({ fontSize:'80px', textAlign:'center', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      return `<div class="cv-emoji" style="font-size:${st.fontSize}">${esc(c.emoji)}</div>`;
    },
    fields(c,h){ return h.tx('Эмодзи','emoji',c.emoji); } },
  button:{ icon:'button', label:'Кнопка', w:200, h:56,
    content:{ text:'Нажми меня', link:'#', color:'#2B4BFF' },
    style:baseStyle({ fontSize:'16px', fontWeight:'700', textAlign:'center', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      return `<div class="cv-button"><span style="background:${c.color};font-size:${st.fontSize};font-weight:${st.fontWeight}">${esc(c.text)}</span></div>`;
    },
    fields(c,h){ return h.tx('Текст','text',c.text)+h.tx('Ссылка','link',c.link||'')+h.colorRow('Цвет',c.color,"setContent('color',VAL)"); } },
  table:{ icon:'table', label:'Таблица', w:520, h:160,
    content:{ headers:['Тип','Пример'], rows:[['int','42'],['str','"кот"']] },
    style:baseStyle({ fontSize:'14px', padding:'0' }),
    render(b,exp){
      const c=b.content, st=b.style;
      const head = `<tr>${(c.headers||[]).map(h=>`<th>${esc(h)}</th>`).join('')}</tr>`;
      const rows = (c.rows||[]).map(r=>`<tr>${r.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('');
      return `<table class="cv-table" style="font-size:${st.fontSize};color:${st.color}">${head}${rows}</table>`;
    },
    fields(c,h){
      return h.tx('Заголовки (через ;)','__headers',(c.headers||[]).join(';'))
        +h.ta('Строки (ячейки через ; , строки с новой строки)','__rows',(c.rows||[]).map(r=>r.join(';')).join('\n'));
    } }
};

// порядок блоков в палитре
const PALETTE_ORDER = ['heading','text','code','compiler','terminal','quote','list','steps','cards','image','video','question','badge','divider','emoji','button','table'];

// --- Экспорт в window ---
window.baseStyle = baseStyle;
window.PALETTE_ORDER = PALETTE_ORDER;
})();
