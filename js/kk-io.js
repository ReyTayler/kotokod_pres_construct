(function(){
"use strict";
var KK = (window.KK = window.KK || {});
function download(filename, content, mime){
  const blob = content instanceof Blob ? content : new Blob([content], {type:mime||'text/plain;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download=filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function exportHTML(){
  try{
    download(projectSlug()+'.html', KK.Export.buildPresentation(KK.project), 'text/html;charset=utf-8');
    showToast('📥 HTML-презентация скачана','success');
  }catch(e){ showToast('❌ Ошибка экспорта: '+e.message,'error'); }
}

function exportJSON(){
  download(projectSlug()+'.json', JSON.stringify(KK.project,null,2), 'application/json');
  showToast('🧩 JSON проекта сохранён','success');
}
function importJSON(){ document.getElementById('fileInput').click(); }

// --- ZIP (чистый JS, метод "store" + CRC32) ---
function crc32(bytes){
  let table=crc32.t;
  if(!table){ table=crc32.t=[]; for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; table[n]=c>>>0; } }
  let crc=0xFFFFFFFF;
  for(let i=0;i<bytes.length;i++) crc=(crc>>>8)^table[(crc^bytes[i])&0xFF];
  return (crc^0xFFFFFFFF)>>>0;
}
function makeZip(files){
  const enc=new TextEncoder();
  const chunks=[], central=[]; let offset=0;
  function u16(n){return [n&0xFF,(n>>8)&0xFF];}
  function u32(n){return [n&0xFF,(n>>8)&0xFF,(n>>16)&0xFF,(n>>24)&0xFF];}
  files.forEach(f=>{
    const name=enc.encode(f.name);
    const data=typeof f.data==='string'?enc.encode(f.data):f.data;
    const crc=crc32(data);
    const local=[].concat(u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0));
    chunks.push(new Uint8Array(local), name, data);
    const cen=[].concat(u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset));
    central.push(new Uint8Array(cen), name);
    offset += local.length+name.length+data.length;
  });
  let cenSize=0; central.forEach(c=>cenSize+=c.length);
  const end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cenSize),u32(offset),u16(0)));
  return new Blob([...chunks,...central,end],{type:'application/zip'});
}
async function exportZIP(){
  try{
    // index.html ссылается на внешние styles.css и script.js
    const indexHTML = KK.Export.buildPresentation(KK.project)
      .replace('<style>'+exportCSS()+'</style>', '<link rel="stylesheet" href="styles.css">')
      .replace('<script>'+exportJS()+'<\/script>', '<script src="script.js"><\/script>');
    const files=[
      {name:'index.html', data:indexHTML},
      {name:'styles.css', data:exportCSS()},
      {name:'script.js', data:exportJS()},
      {name:'lesson.json', data:JSON.stringify(KK.project,null,2)},
      {name:'README.txt', data:'Урок Котокод. Открой index.html в браузере.\nСоздано в КОТОКОД Конструкторе.'}
    ];
    const fname=projectSlug()+'.zip';
    if(KK.state.HAS_JSZIP){
      // JSZip — со сжатием, надёжнее самописного store-метода
      const zip=new JSZip();
      files.forEach(f=>zip.file(f.name, f.data));
      const blob=await zip.generateAsync({type:'blob', compression:'DEFLATE', compressionOptions:{level:6}});
      download(fname, blob);
    } else {
      download(fname, makeZip(files));   // запасной чистый-JS ZIP
    }
    showToast('📦 ZIP-архив скачан','success');
  }catch(e){ showToast('❌ Ошибка ZIP: '+e.message,'error'); }
}


async function exportPDF(){
  if(!KK.state.HAS_PDF){ showToast('❌ PDF недоступен (нет интернета для библиотек)','error'); return; }
  showToast('📄 Генерирую PDF…');
  try{
    const jsPDF = window.jspdf.jsPDF;
    const pdf = new jsPDF({orientation:'landscape', unit:'px', format:[STAGE_W, STAGE_H]});
    // офскрин-контейнер с теми же стилями, что и холст
    const holder=document.createElement('div');
    holder.style.cssText='position:fixed;left:-99999px;top:0;width:'+STAGE_W+'px;height:'+STAGE_H+'px;';
    document.body.appendChild(holder);
    document.body.classList.remove('use-moveable'); // чтобы ручки точно не попали в кадр
    for(let i=0;i<KK.project.slides.length;i++){
      const s=KK.project.slides[i];
      let bg=s.background.value;
      if(s.background.type==='image'&&s.background.image) bg="url('"+s.background.image+"') center/cover no-repeat";
      const blocks=s.blocks.slice().sort((a,b)=>(a.zIndex||0)-(b.zIndex||0)).map(b=>blockHTML(b)).join('');
      holder.innerHTML='<div class="stage" style="width:'+STAGE_W+'px;height:'+STAGE_H+'px;transform:none;border-radius:0;box-shadow:none;background:'+bg+';opacity:'+(s.background.opacity!=null?s.background.opacity:1)+'">'+blocks+'</div>';
      const canvas=await html2canvas(holder.firstChild,{scale:1.5,backgroundColor:'#0A0E1A',useCORS:true,logging:false});
      const img=canvas.toDataURL('image/jpeg',0.92);
      if(i>0) pdf.addPage([STAGE_W,STAGE_H],'landscape');
      pdf.addImage(img,'JPEG',0,0,STAGE_W,STAGE_H);
    }
    holder.remove();
    if(KK.state.HAS_MOVEABLE) document.body.classList.add('use-moveable');
    pdf.save(projectSlug()+'.pdf');
    showToast('📄 PDF готов','success');
  }catch(e){ if(KK.state.HAS_MOVEABLE) document.body.classList.add('use-moveable'); showToast('❌ Ошибка PDF: '+e.message,'error'); }
}

// --- Экспорт в window ---
// Приватные (только внутри файла): download, crc32, makeZip
window.exportHTML = exportHTML;
window.exportJSON = exportJSON;
window.importJSON = importJSON;
window.exportZIP = exportZIP;
window.exportPDF = exportPDF;
})();
