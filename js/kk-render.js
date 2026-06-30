"use strict";
/* ============================================================
   5. РЕНДЕРИНГ
   ============================================================ */
function renderAll(){
  renderSlidesList();
  renderStage();
  renderProps();
  document.getElementById('slidesCount').textContent = '('+KK.project.slides.length+')';
  document.getElementById('footCur').textContent = KK.state.current+1;
  document.getElementById('footTot').textContent = KK.project.slides.length;
  document.getElementById('projName').value = KK.project.name;
}

// --- левая панель: список слайдов с мини-превью ---
function renderSlidesList(){
  const box = document.getElementById('slidesList');
  box.innerHTML = KK.project.slides.map((s,i)=>{
    const active = i===KK.state.current ? 'active':'';
    return `<div class="slide-card ${active}" data-i="${i}" draggable="true" onclick="gotoSlide(${i})">
      <span class="slide-card__num">${i+1}</span>
      <div class="slide-thumb">${thumbHTML(s)}</div>
      <div class="slide-card__meta">
        <div class="slide-card__title">${esc(slideTitle(s))}</div>
        <div class="slide-card__count">${s.blocks.length} блоков</div>
      </div>
      <div class="slide-card__tools">
        <button class="mini-btn" onclick="event.stopPropagation();duplicateSlide(${i})" title="Дублировать">${icon('copy',14)}</button>
        <button class="mini-btn del" onclick="event.stopPropagation();deleteSlide(${i})" title="Удалить">${icon('trash',14)}</button>
      </div>
    </div>`;
  }).join('');
  // SortableJS — надёжная перестановка слайдов; иначе — запасной HTML5-DnD
  if(KK.state.HAS_SORTABLE){
    if(KK.state.slidesSortable) KK.state.slidesSortable.destroy();
    KK.state.slidesSortable = new Sortable(box, {
      animation:150, ghostClass:'drag-over', filter:'.mini-btn', preventOnFilter:false,
      onEnd:e=>{ if(e.oldIndex!==e.newIndex) moveSlide(e.oldIndex, e.newIndex); }
    });
  } else {
    attachSlideDnD();
  }
}
// заголовок слайда = текст первого heading/text/badge
function slideTitle(s){
  const h = s.blocks.find(b=>b.type==='heading') || s.blocks.find(b=>b.type==='text') || s.blocks.find(b=>b.content&&b.content.text);
  if(h&&h.content.text) return h.content.text.slice(0,40);
  return 'Слайд без заголовка';
}
// мини-превью: цветные прямоугольники блоков
function thumbHTML(s){
  const sx=74/STAGE_W, sy=48/STAGE_H;
  const bg = (s.background.type==='image' && s.background.image)
    ? `url('${esc(s.background.image)}') center/cover` : s.background.value;
  let html = `<div style="position:absolute;inset:0;background:${bg};opacity:.5"></div>`;
  s.blocks.slice(0,12).forEach(b=>{
    const col = b.style.background!=='transparent'?b.style.background:(b.style.color||'#50DCFE');
    html += `<div class="slide-thumb__b" style="left:${b.x*sx}px;top:${b.y*sy}px;width:${Math.max(2,b.width*sx)}px;height:${Math.max(2,b.height*sy)}px;background:${col};opacity:.85"></div>`;
  });
  return html;
}

// --- палитра блоков ---
function renderPalette(){
  const box = document.getElementById('palette');
  const palItem = t=>{
    const d=KK.BLOCKS[t]; if(!d) return '';
    return `<div class="pal-item" draggable="true" data-type="${t}" title="Перетащи на холст">
      <span class="emoji">${icon(d.icon,22)}</span><span>${d.label}</span></div>`;
  };
  let html = PALETTE_ORDER.map(palItem).join('');
  // готовые компоненты из библиотеки — сгруппированы (kk-components.js)
  (KK.PALETTE_GROUPS||[]).forEach(g=>{
    html += `<div class="pal-group">${esc(g.title)}</div>` + g.types.map(palItem).join('');
  });
  box.innerHTML = html;
  box.querySelectorAll('.pal-item').forEach(el=>{
    el.addEventListener('dragstart', e=>{
      e.dataTransfer.setData('text/block-type', el.dataset.type);
      e.dataTransfer.effectAllowed='copy';
    });
    // тап на планшете — добавить в центр
    el.addEventListener('dblclick', ()=> addBlockAt(el.dataset.type));
  });
}

// --- холст ---
function renderStage(){
  const stage = document.getElementById('stage');
  const s = curSlide();
  // фон
  let bg = s.background.value;
  if(s.background.type==='image' && s.background.image){
    bg = `url('${s.background.image}') center/cover no-repeat`;
  }
  stage.style.background = bg;
  stage.style.opacity = s.background.opacity!=null ? s.background.opacity : 1;
  stage.classList.toggle('grid', KK.state.grid);

  // блоки
  stage.innerHTML = s.blocks
    .slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0))
    .map(b=>blockHTML(b)).join('');

  applyZoom();
  attachBlockEvents();
  syncInteractions();   // переназначаем цели Moveable/направляющие на свежие DOM-узлы
}

// HTML одного блока на холсте
function blockHTML(b){
  const sel = KK.state.selected.includes(b.id)?'selected':'';
  const frame = frameStyle(b);
  return `<div class="cblock ${sel}" data-id="${b.id}" style="${frame}">
    <div class="cblock__content">${renderContent(b,false)}</div>
    <div class="handle rot" title="Повернуть (Shift — шаг 15°)"></div>
    <div class="handle nw"></div><div class="handle ne"></div><div class="handle sw"></div><div class="handle se"></div>
  </div>`;
}

// рендер содержимого блока. export=true → версия для экспортной презентации
function renderContent(b, exp){
  const c=b.content, st=b.style;
  const txtStyle = `color:${st.color};font-size:${st.fontSize};font-weight:${st.fontWeight};text-align:${st.textAlign};`;
  // готовые компоненты из библиотеки (kk-components.js)
  if(KK.COMPONENTS && KK.COMPONENTS[b.type]) return KK.COMPONENTS[b.type].render(b, exp);
  switch(b.type){
    case 'heading':{
      const lv = c.level||1;
      return `<h${lv} class="cv-heading" style="${txtStyle}">${esc(c.text)}</h${lv}>`;
    }
    case 'text':
      return `<div class="cv-text" style="${txtStyle}">${esc(c.text).replace(/\n/g,'<br>')}</div>`;
    case 'code':{
      if(exp){
        return `<pre style="margin:0;border-radius:12px;height:100%;overflow:auto"><code class="language-${esc(c.language||'python')}">${esc(c.code)}</code></pre>`
          + (c.caption?`<div style="font-size:13px;color:#64748b;margin-top:6px">${esc(c.caption)}</div>`:'');
      }
      return `<pre class="cv-code" style="margin:0;background:#10162B;padding:12px 16px;color:#a7f3d0;font-size:${st.fontSize};height:100%">${esc(c.code)}</pre>`;
    }
    case 'compiler':{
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
    }
    case 'terminal':
      return `<div class="cv-terminal" style="background:#050912;padding:12px 16px;color:${st.color};font-size:${st.fontSize};height:100%;border:1px solid rgba(255,255,255,.06)">${esc(c.output)}</div>`;
    case 'quote':
      return `<div class="cv-quote" style="${txtStyle}">${esc(c.text)}${c.author?`<div style="font-size:.7em;color:#94A3C8;margin-top:6px;font-weight:400">— ${esc(c.author)}</div>`:''}</div>`;
    case 'list':
      return `<ul class="cv-list" style="${txtStyle}">${(c.items||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`;
    case 'steps':
      return `<ol class="cv-steps" style="${txtStyle}">${(c.items||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ol>`;
    case 'cards':
      return `<div class="cv-cards" style="grid-template-columns:repeat(${c.cols||2},1fr)">${(c.cards||[]).map(cd=>`<div class="cv-card"><h4 style="color:${st.color}">${esc(cd.title)}</h4><p>${esc(cd.text)}</p></div>`).join('')}</div>`;
    case 'image':
      if(c.url) return `<img class="cv-img" src="${esc(c.url)}" alt="${esc(c.alt)}">`;
      return `<div class="cv-img-ph">${icon('image',30)}Изображение<div style="font-size:11px">укажи URL в свойствах</div></div>`;
    case 'video':
      if(c.url && exp) return `<video class="cv-img" src="${esc(c.url)}" ${c.autoplay?'autoplay muted':''} ${c.loop?'loop':''} controls></video>`;
      return `<div class="cv-video-ph">${icon('video',30)}Видео${c.url?'':'<div style="font-size:11px">укажи URL в свойствах</div>'}</div>`;
    case 'question':
      return `<div class="cv-question" style="${txtStyle}">${icon('help',46)}<div>${esc(c.text)}</div>${c.hint?`<div style="font-size:.55em;color:#94A3C8;font-weight:400;display:inline-flex;align-items:center;gap:5px">${icon('info',14)} ${esc(c.hint)}</div>`:''}</div>`;
    case 'badge':
      return `<div class="cv-badge" style="${txtStyle};background:${c.color};color:#fff;width:100%;height:100%;justify-content:center">${esc(c.text)}</div>`;
    case 'divider':
      return `<div class="cv-divider"><hr style="border-top-style:${c.lineStyle};border-top-width:${c.thickness};border-top-color:${st.color}"></div>`;
    case 'emoji':
      return `<div class="cv-emoji" style="font-size:${st.fontSize}">${esc(c.emoji)}</div>`;
    case 'button':
      return `<div class="cv-button"><span style="background:${c.color};font-size:${st.fontSize};font-weight:${st.fontWeight}">${esc(c.text)}</span></div>`;
    case 'table':{
      const head = `<tr>${(c.headers||[]).map(h=>`<th>${esc(h)}</th>`).join('')}</tr>`;
      const rows = (c.rows||[]).map(r=>`<tr>${r.map(cell=>`<td>${esc(cell)}</td>`).join('')}</tr>`).join('');
      return `<table class="cv-table" style="font-size:${st.fontSize};color:${st.color}">${head}${rows}</table>`;
    }
  }
  return '';
}


/* ============================================================
   7. ПАНЕЛЬ СВОЙСТВ
   ============================================================ */
function renderProps(){
  const body=document.getElementById('propsBody');
  const sub=document.getElementById('propsSub');
  // ничего не выбрано → свойства слайда
  if(!KK.state.selected.length){
    sub.innerHTML='Свойства <b>слайда</b>';
    body.innerHTML=slideProps();
    return;
  }
  if(KK.state.selected.length>1){
    sub.innerHTML='Выбрано блоков: <b>'+KK.state.selected.length+'</b>';
    body.innerHTML = alignSection(KK.state.selected.length)
      + `<div class="section"><div class="section__title">${icon('wrench')}Действия</div><div class="action-grid">
      <button class="btn btn--ghost" onclick="duplicateSelected()">${icon('copy',15)} Дублировать</button>
      <button class="btn btn--ghost" onclick="deleteSelected()">${icon('trash',15)} Удалить все</button>
    </div></div>`;
    return;
  }
  const b=getBlock(KK.state.selected[0]); if(!b){ KK.state.selected=[]; renderProps(); return; }
  sub.innerHTML='Выбрано: <b>'+KK.BLOCKS[b.type].label+'</b> ('+b.type+')';
  body.innerHTML = posSection(b)+alignSection(1)+styleSection(b)+contentSection(b)+actionsSection(b);
}

// хелперы ввода
function numField(label,val,oninput){
  return `<div class="fg"><label>${label}</label><input type="number" value="${Math.round(val)}" oninput="${oninput}"></div>`;
}

function posSection(b){
  return `<div class="section"><div class="section__title">${icon('move')}Позиция и размер</div>
    <div class="grid2">
      ${numField('X',b.x,"setBlockField('x',+this.value)")}
      ${numField('Y',b.y,"setBlockField('y',+this.value)")}
    </div>
    <div class="grid2" style="margin-top:8px">
      ${numField('Ширина',b.width,"setBlockField('width',Math.max("+MIN_SIZE+",+this.value))")}
      ${numField('Высота',b.height,"setBlockField('height',Math.max("+MIN_SIZE+",+this.value))")}
    </div>
    <div class="fg" style="margin-top:8px"><label>Поворот, °</label>
      <div class="range-row">
        <input type="range" id="rotRange" min="-180" max="180" value="${b.rotation||0}" oninput="document.getElementById('rotNum').value=this.value;setBlockField('rotation',+this.value)">
        <input type="number" id="rotNum" class="range-num" min="-180" max="180" step="1" value="${b.rotation||0}" oninput="var v=Math.round(Math.max(-180,Math.min(180,+this.value||0)));document.getElementById('rotRange').value=v;setBlockField('rotation',v)">
      </div>
    </div>
  </div>`;
}

function colorRow(label, value, onchange){
  const isColor = /^#/.test(value);
  return `<div class="fg"><label>${label}</label>
    <div class="color-row">
      <input type="color" value="${isColor?value:'#000000'}" oninput="this.nextElementSibling.value=this.value;${onchange.replace('VAL','this.value')}">
      <input type="text" value="${esc(value)}" oninput="${onchange.replace('VAL','this.value')}">
    </div>
    <div class="swatches">${SWATCHES.map(c=>`<span class="swatch" style="background:${c==='transparent'?'repeating-conic-gradient(#444 0% 25%,#222 0% 50%) 50%/8px 8px':c}" onclick="${onchange.replace('VAL',"'"+c+"'")};renderProps()"></span>`).join('')}</div>
  </div>`;
}

function styleSection(b){
  const st=b.style;
  const shadows={none:'нет','0 4px 12px rgba(0,0,0,.3)':'мягкая','0 10px 30px rgba(0,0,0,.5)':'глубокая','0 0 20px rgba(80,220,254,.5)':'циан-свечение','0 6px 20px rgba(43,75,255,.4)':'синяя'};
  const anims=['none','fade','slide-up','zoom','bounce','pulse','glow'];
  const weights=['400','500','600','700','800','900'];
  const sizes=[12,14,16,18,20,24,28,32,40,48,56,64,80];
  return `<div class="section"><div class="section__title">${icon('palette')}Стили</div>
    ${colorRow('Цвет текста', st.color, "setStyle('color',VAL)")}
    ${colorRow('Фон блока', st.background, "setStyle('background',VAL)")}
    <div class="grid2">
      <div class="fg"><label>Размер</label><select onchange="setStyle('fontSize',this.value)">${sizes.map(s=>`<option value="${s}px" ${st.fontSize===s+'px'?'selected':''}>${s}px</option>`).join('')}</select></div>
      <div class="fg"><label>Жирность</label><select onchange="setStyle('fontWeight',this.value)">${weights.map(w=>`<option ${st.fontWeight===w?'selected':''}>${w}</option>`).join('')}</select></div>
    </div>
    <div class="fg"><label>Выравнивание</label><select onchange="setStyle('textAlign',this.value)">
      ${['left','center','right','justify'].map(a=>`<option ${st.textAlign===a?'selected':''}>${a}</option>`).join('')}</select></div>
    <div class="fg"><label>Тень</label><select onchange="setStyle('boxShadow',this.value)">
      ${Object.entries(shadows).map(([v,n])=>`<option value="${v}" ${st.boxShadow===v?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="fg"><label>Скругление: <span id="radVal">${parseInt(st.borderRadius)||0}</span>px</label>
      <div class="range-row"><input type="range" min="0" max="50" value="${parseInt(st.borderRadius)||0}" oninput="document.getElementById('radVal').textContent=this.value;setStyle('borderRadius',this.value+'px')"></div></div>
    <div class="fg"><label>Прозрачность: <span id="opVal">${Math.round((st.opacity!=null?st.opacity:1)*100)}</span>%</label>
      <div class="range-row"><input type="range" min="0" max="100" value="${Math.round((st.opacity!=null?st.opacity:1)*100)}" oninput="document.getElementById('opVal').textContent=this.value;setStyle('opacity',this.value/100)"></div></div>
    <div class="fg"><label>Анимация появления</label><select onchange="setStyle('animation',this.value)">
      ${anims.map(a=>`<option ${st.animation===a?'selected':''}>${a}</option>`).join('')}</select></div>
  </div>`;
}

// контент зависит от типа блока
function contentSection(b){
  const c=b.content;
  let inner='';
  const ta=(label,field,val)=>`<div class="fg"><label>${label}</label><textarea oninput="setContent('${field}',this.value)">${esc(val)}</textarea></div>`;
  const tx=(label,field,val)=>`<div class="fg"><label>${label}</label><input type="text" value="${esc(val)}" oninput="setContent('${field}',this.value)"></div>`;
  switch(b.type){
    case 'heading':
      inner = tx('Текст','text',c.text)+`<div class="fg"><label>Уровень</label><select onchange="setContent('level',+this.value)">${[1,2,3,4].map(l=>`<option value="${l}" ${c.level===l?'selected':''}>H${l}</option>`).join('')}</select></div>`;
      break;
    case 'text': inner=ta('Текст','text',c.text); break;
    case 'quote': inner=ta('Цитата','text',c.text)+tx('Автор','author',c.author||''); break;
    case 'code': inner=ta('Код Python','code',c.code)+tx('Подпись','caption',c.caption||''); break;
    case 'compiler': inner=ta('Код Python','code',c.code); break;
    case 'terminal': inner=ta('Вывод','output',c.output); break;
    case 'list': inner=ta('Пункты (каждый с новой строки)','__items',(c.items||[]).join('\n')); break;
    case 'steps': inner=ta('Шаги (каждый с новой строки)','__items',(c.items||[]).join('\n')); break;
    case 'cards':
      inner=ta('Карточки (заголовок|текст, с новой строки)','__cards',(c.cards||[]).map(x=>x.title+'|'+x.text).join('\n'))
        +`<div class="fg"><label>Колонок</label><select onchange="setContent('cols',+this.value)">${[1,2,3].map(n=>`<option value="${n}" ${c.cols===n?'selected':''}>${n}</option>`).join('')}</select></div>`;
      break;
    case 'image': inner=tx('URL картинки','url',c.url||'')+tx('Alt','alt',c.alt||'')+tx('Подпись','caption',c.caption||''); break;
    case 'video': inner=tx('URL видео','url',c.url||'')
        +`<div class="fg"><label><input type="checkbox" ${c.autoplay?'checked':''} onchange="setContent('autoplay',this.checked)" style="width:auto"> Автовоспроизведение</label></div>`
        +`<div class="fg"><label><input type="checkbox" ${c.loop?'checked':''} onchange="setContent('loop',this.checked)" style="width:auto"> Зациклить</label></div>`;
      break;
    case 'question': inner=ta('Вопрос','text',c.text)+tx('Подсказка','hint',c.hint||''); break;
    case 'badge': inner=tx('Текст','text',c.text)+colorRow('Цвет бейджа',c.color,"setContent('color',VAL)"); break;
    case 'divider':
      inner=`<div class="fg"><label>Стиль линии</label><select onchange="setContent('lineStyle',this.value)">${['solid','dashed','dotted'].map(s=>`<option ${c.lineStyle===s?'selected':''}>${s}</option>`).join('')}</select></div>`
        +tx('Толщина (напр. 2px)','thickness',c.thickness);
      break;
    case 'emoji': inner=tx('Эмодзи','emoji',c.emoji); break;
    case 'button': inner=tx('Текст','text',c.text)+tx('Ссылка','link',c.link||'')+colorRow('Цвет',c.color,"setContent('color',VAL)"); break;
    case 'table':
      inner=tx('Заголовки (через ;)','__headers',(c.headers||[]).join(';'))
        +ta('Строки (ячейки через ; , строки с новой строки)','__rows',(c.rows||[]).map(r=>r.join(';')).join('\n'));
      break;
  }
  // поля для готовых компонентов из библиотеки (kk-components.js)
  if(!inner && KK.COMPONENTS && KK.COMPONENTS[b.type] && KK.COMPONENTS[b.type].fields){
    inner = KK.COMPONENTS[b.type].fields(c, {ta, tx, colorRow});
  }
  return `<div class="section"><div class="section__title">${icon('type')}Контент</div>${inner}</div>`;
}

function actionsSection(b){
  return `<div class="section"><div class="section__title">${icon('wrench')}Действия</div>
    <div class="action-grid">
      <button class="btn btn--ghost" onclick="duplicateBlock('${b.id}')">${icon('copy',15)} Дублировать</button>
      <button class="btn btn--ghost" onclick="deleteSelected()">${icon('trash',15)} Удалить</button>
      <button class="btn btn--ghost" onclick="changeZ('${b.id}',1)">${icon('arrow-up',15)} Вперёд</button>
      <button class="btn btn--ghost" onclick="changeZ('${b.id}',-1)">${icon('arrow-down',15)} Назад</button>
    </div></div>`;
}

// свойства слайда (когда блок не выбран)
function slideProps(){
  const s=curSlide();
  return `<div class="section"><div class="section__title">${icon('image')}Фон слайда</div>
    <div class="fg"><label>Тип</label><select onchange="setBg('type',this.value)">
      <option value="gradient" ${s.background.type==='gradient'?'selected':''}>Градиент</option>
      <option value="solid" ${s.background.type==='solid'?'selected':''}>Сплошной цвет</option>
      <option value="image" ${s.background.type==='image'?'selected':''}>Изображение</option>
    </select></div>
    ${s.background.type==='gradient'?`<div class="fg"><label>Пресеты</label><div class="swatches">${GRADIENTS.map(g=>`<span class="swatch" style="background:${g};width:42px;height:30px" onclick="setBg('value','${g}')"></span>`).join('')}</div></div>
      <div class="fg"><label>CSS значение</label><input type="text" value="${esc(s.background.value)}" oninput="setBg('value',this.value)"></div>`:''}
    ${s.background.type==='solid'?colorRow('Цвет фона',s.background.value,"setBg('value',VAL)"):''}
    ${s.background.type==='image'?`<div class="fg"><label>URL изображения</label><input type="text" value="${esc(s.background.image||'')}" oninput="setBg('image',this.value)"></div>`:''}
    <div class="fg"><label>Прозрачность: <span id="bgOp">${Math.round(s.background.opacity*100)}</span>%</label>
      <div class="range-row"><input type="range" min="0" max="100" value="${Math.round(s.background.opacity*100)}" oninput="document.getElementById('bgOp').textContent=this.value;setBg('opacity',this.value/100)"></div></div>
  </div>
  <div class="section"><div class="section__title">${icon('film')}Переход</div>
    <div class="fg"><select onchange="setSlideField('transition',this.value)">
      ${['fade','slide','zoom','flip','3d'].map(t=>`<option value="${t}" ${s.transition===t?'selected':''}>${t}</option>`).join('')}
    </select></div>
  </div>
  <div class="section"><div class="section__title">${icon('notebook')}Заметки преподавателя</div>
    <div class="fg"><textarea placeholder="Сценарий, фразы, тайминг…" oninput="setSlideField('notes',this.value)" style="min-height:90px">${esc(s.notes||'')}</textarea></div>
  </div>
  <div class="section"><div class="section__title">${icon('zap')}Слайд</div>
    <div class="action-grid">
      <button class="btn btn--ghost" onclick="duplicateSlide(${KK.state.current})">${icon('copy',15)} Дублировать</button>
      <button class="btn btn--ghost" onclick="deleteSlide(${KK.state.current})">${icon('trash',15)} Удалить</button>
    </div></div>`;
}

// --- сеттеры свойств (с историей и сохранением) ---
function withBlock(fn, key){
  const b=getBlock(KK.state.selected[0]); if(!b) return;
  snapshot(key); fn(b); scheduleSave(); KK.scheduleRender(['stage','slides']);
}
function setBlockField(field,val){ withBlock(b=>b[field]=val, 'f:'+(KK.state.selected[0]||'')+':'+field); }
function setStyle(prop,val){ withBlock(b=>b.style[prop]=val, 's:'+(KK.state.selected[0]||'')+':'+prop); }
function setContent(field,val){
  withBlock(b=>{
    if(field==='__items') b.content.items=val.split('\n').filter(x=>x.trim());
    else if(field==='__cards') b.content.cards=val.split('\n').filter(x=>x.trim()).map(l=>{const[t,...r]=l.split('|');return{title:(t||'').trim(),text:(r.join('|')||'').trim()};});
    else if(field==='__headers') b.content.headers=val.split(';').map(x=>x.trim());
    else if(field==='__rows') b.content.rows=val.split('\n').filter(x=>x.trim()).map(l=>l.split(';').map(c=>c.trim()));
    else if(KK.parseField && KK.parseField(b,field,val)){ /* массивные поля компонентов */ }
    else b.content[field]=val;
  }, 'c:'+(KK.state.selected[0]||'')+':'+field);
}
function setBg(field,val){
  commit({
    history: 'bg:'+KK.state.current+':'+field,
    affects: field==='type' ? ['stage','slides','props'] : ['stage','slides'],
    mutate: function(){ curSlide().background[field]=val; }
  });
}
function setSlideField(field,val){
  commit({
    history: 'sf:'+KK.state.current+':'+field,
    affects: [],
    mutate: function(){ curSlide()[field]=val; }
  });
}

function alignSelectedCenter(){
  if(!KK.state.selected.length){ showToast('Выберите блок','error'); return; }
  snapshot();
  KK.state.selected.forEach(id=>{ const b=getBlock(id); b.x=Math.round(STAGE_W/2-b.width/2); });
  scheduleSave(); renderStage(); renderProps();
}
