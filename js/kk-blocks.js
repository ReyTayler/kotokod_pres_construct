"use strict";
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
    style:baseStyle({ fontSize:'44px', fontWeight:'800' }) },
  text:{ icon:'type', label:'Текст', w:520, h:90,
    content:{ text:'Текст параграфа. Объясни идею простыми словами.' },
    style:baseStyle({ fontSize:'18px', color:'#94A3C8' }) },
  code:{ icon:'code', label:'Код', w:560, h:160,
    content:{ code:'print("Привет, мир!")', caption:'Первая программа', language:'python' },
    style:baseStyle({ fontSize:'15px', padding:'0' }) },
  compiler:{ icon:'play', label:'Компилятор', w:600, h:230,
    content:{ code:'print("Привет, мир!")\nprint(2 + 2)' },
    style:baseStyle({ fontSize:'14px', padding:'0' }) },
  terminal:{ icon:'terminal', label:'Терминал', w:520, h:130,
    content:{ output:'Привет, мир!\n4' },
    style:baseStyle({ fontSize:'15px', color:'#a7f3d0', padding:'0' }) },
  quote:{ icon:'quote', label:'Цитата', w:560, h:100,
    content:{ text:'Программирование — это супер-сила!', author:'' },
    style:baseStyle({ fontSize:'20px', fontWeight:'600' }) },
  list:{ icon:'list', label:'Список', w:480, h:150,
    content:{ items:['Первый пункт','Второй пункт','Третий пункт'] },
    style:baseStyle({ fontSize:'18px' }) },
  steps:{ icon:'list-ordered', label:'Шаги', w:520, h:180,
    content:{ items:['Открой редактор','Напиши код','Запусти программу'] },
    style:baseStyle({ fontSize:'16px' }) },
  cards:{ icon:'layout-grid', label:'Карточки', w:640, h:200,
    content:{ cards:[{title:'Python',text:'Язык программирования'},{title:'AI',text:'Искусственный интеллект'}], cols:2 },
    style:baseStyle({ fontSize:'14px', padding:'0' }) },
  image:{ icon:'image', label:'Изображение', w:360, h:240,
    content:{ url:'', alt:'Картинка', caption:'' },
    style:baseStyle({ padding:'0', borderRadius:'12px' }) },
  video:{ icon:'video', label:'Видео', w:480, h:270,
    content:{ url:'', autoplay:false, loop:false },
    style:baseStyle({ padding:'0', borderRadius:'12px' }) },
  question:{ icon:'help', label:'Вопрос', w:560, h:200,
    content:{ text:'Как думаешь, что выведет программа?', hint:'Подумай о порядке строк' },
    style:baseStyle({ fontSize:'24px', fontWeight:'700', textAlign:'center', background:'rgba(80,220,254,0.09)', borderRadius:'16px' }) },
  badge:{ icon:'badge', label:'Бейдж', w:160, h:44,
    content:{ text:'Урок №1', color:'#22C55E' },
    style:baseStyle({ fontSize:'15px', fontWeight:'700', textAlign:'center' }) },
  divider:{ icon:'minus', label:'Разделитель', w:400, h:24,
    content:{ lineStyle:'solid', thickness:'2px' },
    style:baseStyle({ color:'#50DCFE', padding:'0' }) },
  emoji:{ icon:'smile', label:'Эмодзи', w:120, h:120,
    content:{ emoji:'🐱' },
    style:baseStyle({ fontSize:'80px', textAlign:'center', padding:'0' }) },
  button:{ icon:'button', label:'Кнопка', w:200, h:56,
    content:{ text:'Нажми меня', link:'#', color:'#2B4BFF' },
    style:baseStyle({ fontSize:'16px', fontWeight:'700', textAlign:'center', padding:'0' }) },
  table:{ icon:'table', label:'Таблица', w:520, h:160,
    content:{ headers:['Тип','Пример'], rows:[['int','42'],['str','"кот"']] },
    style:baseStyle({ fontSize:'14px', padding:'0' }) }
};

// порядок блоков в палитре
const PALETTE_ORDER = ['heading','text','code','compiler','terminal','quote','list','steps','cards','image','video','question','badge','divider','emoji','button','table'];
