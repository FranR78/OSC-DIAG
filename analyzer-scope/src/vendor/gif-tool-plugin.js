/*! GifTool plugin v1.0.0 · Ortu & Rosales Automoción · By J.A. Ortúñez y Fran Rosales
 * Uso: const g=GifTool.mount(contenedor,{lang:'es'|'en',tabs:['sc','im','cl'],langSwitch:true,onLang:fn,onGif:fn(blob),
 *        bgSlider:true,bg:0-100,persist:true,storageKey:'gt-bg',onBg:fn(valor,color,claro),
 *        clearButton:true,onClear:fn,onVideo:fn(blob,ext)});
 * Descargas: el GIF y el CSV limpio se guardan con la capacidad «downloads» de los artefactos publicados (declárala al publicar) o, fuera de ellos, con descarga normal. GifTool.saveFile(nombre,blob) queda disponible.
 * Vídeo: «Generar vídeo» crea el GIF con los ajustes de la pestaña y lo convierte; «Convertir a vídeo» convierte el GIF ya generado. El vídeo conserva el tamaño, los frames y la velocidad exacta del GIF (MP4/H.264 con WebCodecs; si el navegador no los tiene, grabación en tiempo real con MediaRecorder, MP4 o WebM); con «Repetir en bucle» activo repite la animación «Repeticiones del vídeo» veces.
 * Limpiar: el botón «Limpiar archivo» pide doble confirmación y borra el archivo cargado, los datos y el GIF generado. g.askClear() abre el diálogo; g.clear() limpia sin preguntar.
 * API: g.setLang(l) · g.getLang() · g.setBg(0-100) · g.getBg() · g.loadCSV(texto,nombre) · g.destroy()
 * Fondo: el cursor «Fondo» cambia solo el color de fondo del visor (vista previa del osciloscopio, miniaturas y GIF resultante), de azul marino a blanco, sin tocar el resto de la página.
 * Tema: variables CSS --gt-bg --gt-bg2 --gt-tx --gt-mut --gt-bd --gt-ac --gt-gold en el contenedor. */
(function(global){'use strict';
const CSS=`
:host{display:block;--bg:var(--gt-bg,#0a1424);--bg2:var(--gt-bg2,#0d1a2e);--tx:var(--gt-tx,#e8eef8);--mut:var(--gt-mut,#8fa0b8);--bd:var(--gt-bd,#24395c);--ac:var(--gt-ac,#2f6fe4);--gold:var(--gt-gold,#d9ad4f);--act:#fff}
*{box-sizing:border-box}
.gt{color:var(--tx);font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
p.s{color:var(--mut);margin:0 0 14px}
.tabs{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px}.sp{flex:1}
button,select,input{font:inherit;color:var(--tx)}
.tab,.btn{border:1px solid var(--bd);background:#13243f;padding:8px 14px;border-radius:9px;cursor:pointer;transition:.15s}
.tab:hover,.btn:hover{border-color:var(--ac)}
.tab.on{background:#183a6e;border-color:var(--ac);box-shadow:0 0 0 1px var(--ac) inset}
.btn.p{background:linear-gradient(180deg,#3d80f5,#2a62cf);border-color:#4d8cf7;color:var(--act);font-weight:600}
.btn.g{border-color:var(--gold);color:var(--gold);background:rgba(217,173,79,.08)}
.lang{display:inline-flex}.lang button{border:1px solid var(--bd);background:#13243f;padding:7px 14px;cursor:pointer}
.lang button:first-child{border-radius:9px 0 0 9px}.lang button:last-child{border-radius:0 9px 9px 0;border-left:0}
.lang button.on{background:var(--ac);border-color:var(--ac);color:var(--act);font-weight:600}
.card{background:linear-gradient(180deg,#14264a 0,#101e37 100%);border:1px solid var(--bd);border-radius:14px;padding:16px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}
label.r{flex-direction:row;align-items:center;gap:6px;color:var(--tx)}
select,input[type=number]{background:var(--bg2);border:1px solid var(--bd);border-radius:7px;padding:6px}
input[type=range],input[type=checkbox]{accent-color:var(--ac)}
.drop{border:2px dashed #35507d;border-radius:12px;padding:22px;text-align:center;color:var(--mut);cursor:pointer;margin-bottom:12px}
.drop:hover,.drop.h{border-color:var(--gold);color:var(--tx)}
canvas{max-width:100%;height:auto;border-radius:8px;display:block;background:#0b0f14}
.thumbs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;padding:10px;border-radius:10px}.thumbs:empty{display:none}
.th{width:110px;border:1px solid var(--bd);border-radius:8px;padding:4px;font-size:11px;text-align:center;background:var(--bg2)}
.th span{display:block;word-break:break-all;line-height:1.25;max-height:3.8em;overflow:hidden}.th img{width:100%;height:70px;object-fit:cover;border-radius:4px}
.th div{display:flex;justify-content:center;gap:2px}.th button{border:0;background:none;cursor:pointer;padding:2px 6px}
.hide{display:none!important}.bar{height:8px;background:var(--bd);border-radius:4px;overflow:hidden;margin-top:10px}.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--ac),var(--gold))}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}
.modal{position:fixed;inset:0;background:rgba(5,10,20,.72);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px}.mc{background:#122039;border:1px solid var(--gold);border-radius:14px;padding:18px;max-width:440px;color:var(--tx)}.mc p{margin:0 0 4px}
.viewer{border-radius:10px;padding:8px;margin-top:10px;display:flex;justify-content:center}.viewer img{max-width:100%;border-radius:4px;display:block}
.chs{display:flex;gap:14px;flex-wrap:wrap}
b{color:var(--tx)}
.fd{display:flex;flex-direction:row;align-items:center;gap:8px;color:var(--mut);font-size:13px}
.fd input{-webkit-appearance:none;appearance:none;width:130px;height:10px;border-radius:6px;background:linear-gradient(90deg,#0a1424,#2a5db0 50%,#fff);border:1px solid var(--bd);outline:none;cursor:pointer;padding:0}
.fd input::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:22px;border-radius:5px;background:#2f6fe4;border:1px solid #fff;cursor:pointer}
.fd input::-moz-range-thumb{width:12px;height:20px;border-radius:5px;background:#2f6fe4;border:1px solid #fff;cursor:pointer}
`;
const HTML=`<div class="gt"><p class="s">Convierte un CSV de osciloscopio o varias imágenes en un GIF animado. Todo se procesa en tu navegador.</p>
<div class="tabs"><button class="tab on" data-m="sc">Osciloscopio (CSV)</button><button class="tab" data-m="im">Imágenes</button><button class="tab" data-m="cl">Depurar CSV</button><span class="sp"></span><button class="btn g" id="clrall">Limpiar archivo</button><label class="fd"><span>Fondo</span><input type="range" id="bgs" min="0" max="100" value="0" aria-label="Fondo"></label><div class="lang"><button data-l="es">Español</button><button data-l="en">English</button></div></div>

<section id="sc">
 <div class="card">
  <div class="drop" id="dsc">Arrastra aquí el CSV (PicoScope u otro) o pulsa para elegirlo<input type="file" id="fsc" accept=".csv,.txt,.tsv" class="hide"></div>
  <div id="scOpts" class="hide">
   <div id="scInfo" style="color:var(--mut);margin-bottom:10px"></div>
   <div class="chs" id="chs"></div>
   <div class="grid" style="margin-top:12px">
    <label>Animación<select id="smode"><option value="slide">Ventana deslizante</option><option value="grow">Trazado progresivo</option></select></label>
    <label><span>Ventana visible: <b id="wv">25</b>%</span><input type="range" id="swin" min="1" max="100" value="25"></label>
    <label>Frames<input type="number" id="sfr" value="60" min="2" max="300"></label>
    <label>Frames por segundo<input type="number" id="sfps" value="20" min="1" max="50"></label>
    <label>Tamaño<select id="ssz"><option value="640x360">640 × 360</option><option value="480x270">480 × 270</option><option value="800x450">800 × 450</option></select></label>
    <label class="r"><input type="checkbox" id="sloop" checked>Repetir en bucle</label>
    <label>Repeticiones del vídeo (con bucle)<input type="number" id="vrs" value="3" min="1" max="20"></label>
   </div>
   <label style="margin-top:12px">Vista previa del frame<input type="range" id="spv" min="0" max="59" value="0"></label>
   <canvas id="cv" style="margin-top:8px"></canvas>
   <div class="row"><button class="btn p" id="gsc">Generar GIF</button><button class="btn g" id="vsc">Generar vídeo</button></div>
  </div>
 </div>
</section>

<section id="im" class="hide">
 <div class="card">
  <div class="drop" id="dim">Arrastra varias fotos aquí o pulsa para elegirlas<input type="file" id="fim" accept="image/*" multiple class="hide"></div>
  <div class="thumbs" id="thumbs"></div><div id="immsg" style="color:#ff9a9a;font-size:13px;margin-top:6px"></div>
  <div class="grid" style="margin-top:12px">
   <label>Tamaño<select id="isz"><option value="auto">Igual que la primera imagen</option><option value="640x480">640 × 480</option><option value="480x360">480 × 360</option><option value="640x360">640 × 360 (16:9)</option><option value="480x480">480 × 480</option></select></label>
   <label>Ajuste<select id="ifit"><option value="contain">Contener (bandas del color de fondo)</option><option value="cover">Rellenar (recortar)</option></select></label>
   <label>Duración por imagen (ms)<input type="number" id="idl" value="500" min="20" max="10000" step="10"></label>
   <label class="r"><input type="checkbox" id="idit" checked>Difuminado (mejor color)</label>
   <label class="r"><input type="checkbox" id="ipp">Ida y vuelta</label>
   <label class="r"><input type="checkbox" id="iloop" checked>Repetir en bucle</label>
   <label>Repeticiones del vídeo (con bucle)<input type="number" id="vri" value="3" min="1" max="20"></label>
  </div>
  <div class="row"><button class="btn p" id="gim">Generar GIF</button><button class="btn g" id="vim">Generar vídeo</button></div>
 </div>
</section>

<section id="cl" class="hide"><div class="card">
 <div class="drop" id="dcl">Arrastra aquí el CSV que quieres limpiar o pulsa para elegirlo<input type="file" id="fcl" accept=".csv,.txt,.tsv" class="hide"></div>
 <div id="clOpts" class="hide">
  <div id="clInfo" style="color:var(--mut);margin-bottom:10px"></div>
  <div class="chs" id="clch"></div>
  <div class="grid" style="margin-top:12px">
   <label>Desde (tiempo)<input type="number" id="clfrom" step="any"></label>
   <label>Hasta (tiempo)<input type="number" id="clto" step="any"></label>
   <label>Reducir: 1 de cada N muestras<input type="number" id="cldec" value="1" min="1"></label>
   <label>Separador de salida<select id="clsep"><option value=",">Coma (,)</option><option value=";">Punto y coma (;)</option><option value="tab">Tabulador</option></select></label>
   <label>Decimal de salida<select id="cldecs"><option value=".">Punto</option><option value=",">Coma</option></select></label>
   <label>Decimales<input type="number" id="clnd" value="8" min="0" max="12"></label>
   <label class="r"><input type="checkbox" id="clunits" checked>Mantener fila de unidades</label>
   <label class="r"><input type="checkbox" id="clnan" checked>Quitar filas inválidas (vacías o NaN)</label>
   <label class="r"><input type="checkbox" id="cldup">Quitar filas repetidas consecutivas</label>
   <label class="r"><input type="checkbox" id="clzero">Empezar el tiempo en 0</label>
  </div>
  <div class="row"><button class="btn p" id="clgo">Limpiar y descargar CSV</button><button class="btn g" id="clsend">Usar en Osciloscopio →</button><span id="clres" style="color:var(--mut)"></span></div>
 </div></div></section>

<div class="modal hide" id="mdl"><div class="mc"><p id="mt"></p><div class="row"><button class="btn p" id="my"></button><button class="btn" id="mn"></button></div></div></div><div class="card hide" id="res"><b>Resultado</b><div class="bar"><i id="pb"></i></div><div id="out"></div><div id="vout"></div></div></div>`;
const EN={"Convierte un CSV de osciloscopio o varias imágenes en un GIF animado. Todo se procesa en tu navegador.": "Turn an oscilloscope CSV or several images into an animated GIF. Everything is processed in your browser.", "Osciloscopio (CSV)": "Oscilloscope (CSV)", "Imágenes": "Images", "Limpiar archivo": "Clear file", "Depurar CSV": "Clean CSV data", "Arrastra aquí el CSV (PicoScope u otro) o pulsa para elegirlo": "Drop the CSV here (PicoScope or other) or click to choose it", "Animación": "Animation", "Ventana deslizante": "Sliding window", "Trazado progresivo": "Progressive trace", "Ventana visible:": "Visible window:", "Frames por segundo": "Frames per second", "Tamaño": "Size", "Repetir en bucle": "Loop", "Vista previa del frame": "Frame preview", "Generar GIF": "Generate GIF", "Arrastra varias fotos aquí o pulsa para elegirlas": "Drop several photos here or click to choose them", "Ajuste": "Fit", "Contener (bandas del color de fondo)": "Contain (bars in background color)", "Rellenar (recortar)": "Fill (crop)", "Duración por imagen (ms)": "Duration per image (ms)", "Difuminado (mejor color)": "Dithering (better color)", "Ida y vuelta": "Ping-pong", "Arrastra aquí el CSV que quieres limpiar o pulsa para elegirlo": "Drop the CSV you want to clean here or click to choose it", "Desde (tiempo)": "From (time)", "Hasta (tiempo)": "To (time)", "Reducir: 1 de cada N muestras": "Reduce: keep 1 of every N samples", "Separador de salida": "Output separator", "Coma (,)": "Comma (,)", "Punto y coma (;)": "Semicolon (;)", "Tabulador": "Tab", "Decimal de salida": "Output decimal", "Punto": "Dot", "Coma": "Comma", "Decimales": "Decimals", "Mantener fila de unidades": "Keep units row", "Quitar filas inválidas (vacías o NaN)": "Remove invalid rows (empty or NaN)", "Quitar filas repetidas consecutivas": "Remove consecutive duplicate rows", "Empezar el tiempo en 0": "Start time at 0", "Limpiar y descargar CSV": "Clean and download CSV", "Usar en Osciloscopio →": "Use in Oscilloscope →", "Resultado": "Result", "Fondo": "Background", "Generar vídeo": "Generate video", "Convertir a vídeo": "Convert to video", "Descargar vídeo": "Download video", "Repeticiones del vídeo (con bucle)": "Video repetitions (with loop)", "Vídeo generado a partir del GIF con sus mismos ajustes: tamaño, frames y velocidad.": "Video generated from the GIF with the same settings: size, frames and speed.", "Grabando vídeo…": "Recording video…", "Tu navegador no permite grabar vídeo.": "Your browser cannot record video.", "No se pudo previsualizar el vídeo aquí, pero puedes descargarlo.": "The video cannot be previewed here, but you can download it.", "No se pudieron cargar: ": "Could not load: ", "Igual que la primera imagen": "Same as first image", "¿Quieres limpiar la pantalla? Se quitarán el archivo cargado y el GIF generado.": "Do you want to clear the screen? The loaded file and the generated GIF will be removed.", "Confirmación final: se borrarán también los datos y no se podrá deshacer. ¿Limpiar ahora?": "Final confirmation: this cannot be undone. Clear now?", "Sí, continuar": "Yes, continue", "Sí, limpiar todo": "Yes, clear everything", "Cancelar": "Cancel", "Compartir": "Share", "Abrir en pestaña nueva": "Open in new tab", "Si no se descarga: haz clic derecho sobre el GIF (o mantén pulsado en el móvil) y elige «Guardar imagen como…».": "If it does not download: right-click the GIF (or long-press on mobile) and choose “Save image as…”.", "Leyendo ": "Reading ", "Archivo cargado: ": "File loaded: ", " (pulsa para cambiarlo)": " (click to change it)", " (pulsa para cargar otro CSV)": " (click to load another CSV)", "muestras": "samples", "de": "from", "a": "to", "filas válidas": "valid rows", "columnas": "columns", "filas de": "rows of", "GIF generado": "Generated GIF", "Descargar GIF": "Download GIF", "Añade al menos 2 imágenes.": "Add at least 2 images.", "No hay datos suficientes.": "Not enough data.", "El separador y el decimal no pueden ser el mismo carácter.": "The separator and the decimal mark cannot be the same character.", "Datos limpiados de ": "Cleaned data from "};
async function saveFile(name,blob){
 try{if(global.claude&&global.claude.use){const d=await global.claude.use('downloads');if(d){await d.save({filename:name,data:blob});return}}}
 catch(e){if(e&&e.code==='declined')return}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function mount(host,opts){
opts=opts||{};
const el=document.createElement('div');host.appendChild(el);const root=el.attachShadow({mode:'open'});
root.innerHTML='<style>'+CSS+'</style>'+HTML;
const $=s=>root.querySelector(s),$$=s=>root.querySelectorAll(s);
let LANG='es';const T=s=>(LANG==='en'&&EN[s])||s,fmt=n=>n.toLocaleString(LANG==='en'?'en-US':'es');
const DYN=new Map(),dyn=(k,f)=>{DYN.set(k,f);f()},ORIG=new WeakMap();
let LASTURL=null,GEN=0,LAST=null;
function tr(){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){if(n._skip||n.parentNode.nodeName==='STYLE')continue;if(!ORIG.has(n))ORIG.set(n,n.nodeValue);
  const o=ORIG.get(n),k=o.trim();n.nodeValue=(LANG==='en'&&EN[k])?o.replace(k,EN[k]):o}}

/* ---------- Codificador GIF (paleta fija 6-7-6 = 252 colores) ---------- */
const PAL=new Uint8Array(768);
for(let i=0;i<252;i++){PAL[i*3]=Math.floor(i/42)*51;PAL[i*3+1]=Math.round((Math.floor(i/6)%7)*255/6);PAL[i*3+2]=(i%6)*51}
function quant(d,w,h,dith){
 const o=new Uint8Array(w*h),n=w*h;
 if(!dith){for(let j=0,i=0;j<n;j++,i+=4)o[j]=Math.round(d[i]*5/255)*42+Math.round(d[i+1]*6/255)*6+Math.round(d[i+2]*5/255);return o}
 const f=new Float32Array(n*3),L=[5,6,5],M=[42,6,1];
 for(let j=0;j<n;j++){f[j*3]=d[j*4];f[j*3+1]=d[j*4+1];f[j*3+2]=d[j*4+2]}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=y*w+x;let id=0;
  for(let c=0;c<3;c++){const v=Math.max(0,Math.min(255,f[j*3+c])),q=Math.round(v*L[c]/255),e=v-q*255/L[c];id+=q*M[c];
   if(x+1<w)f[(j+1)*3+c]+=e*7/16;
   if(y+1<h){if(x>0)f[(j+w-1)*3+c]+=e*3/16;f[(j+w)*3+c]+=e*5/16;if(x+1<w)f[(j+w+1)*3+c]+=e/16}}
  o[j]=id}
 return o}
function lzw(px,mc){
 const out=[],clear=1<<mc,eoi=clear+1;let cur=0,bits=0,size=mc+1,next=eoi+1,dict=new Map();
 const emit=c=>{cur|=c<<bits;bits+=size;while(bits>=8){out.push(cur&255);cur>>=8;bits-=8}};
 emit(clear);let p=px[0];
 for(let i=1;i<px.length;i++){const k=px[i],key=(p<<8)|k,v=dict.get(key);
  if(v!==undefined){p=v;continue}
  emit(p);
  if(next===4096){emit(clear);size=mc+1;next=eoi+1;dict.clear()}
  else{if(next>=(1<<size))size++;dict.set(key,next++)}
  p=k}
 emit(p);emit(eoi);if(bits>0)out.push(cur&255);return out}
function encodeGIF(frames,w,h,delays,loop){
 const b=[],p=(...a)=>{for(const x of a)b.push(x)},u16=v=>p(v&255,(v>>8)&255),s=t=>{for(const c of t)b.push(c.charCodeAt(0))};
 s('GIF89a');u16(w);u16(h);p(0xF7,0,0);for(let i=0;i<768;i++)b.push(PAL[i]);
 if(loop){p(0x21,0xFF,11);s('NETSCAPE2.0');p(3,1,0,0,0)}
 frames.forEach((f,i)=>{
  p(0x21,0xF9,4,0);u16(delays[i]);p(0,0);
  p(0x2C);u16(0);u16(0);u16(w);u16(h);p(0,8);
  const d=lzw(f,8);for(let k=0;k<d.length;k+=255){const c=d.slice(k,k+255);p(c.length);for(const x of c)b.push(x)}
  p(0)});
 p(0x3B);return new Blob([new Uint8Array(b)],{type:'image/gif'})}
/* ---------- Utilidades comunes ---------- */
const tick=()=>new Promise(r=>setTimeout(r));
async function build(count,W,H,drawFn,dith,delayFn,loop,src){
 const my=++GEN,res=$('#res'),out=$('#out'),pb=$('#pb');res.classList.remove('hide');out.innerHTML='';$('#vout').innerHTML='';DYN.delete('vid');
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),fr=[],dl=[];
 for(let i=0;i<count;i++){if(my!==GEN)return;drawFn(g,i);fr.push(quant(g.getImageData(0,0,W,H).data,W,H,dith));dl.push(delayFn(i));
  pb.style.width=((i+1)/count*100)+'%';await tick()}
 LAST={fr,dl,W,H,loop,src:src||'sc'};const blob=encodeGIF(fr,W,H,dl,loop),url=URL.createObjectURL(blob);if(my!==GEN){URL.revokeObjectURL(url);return}if(LASTURL)URL.revokeObjectURL(LASTURL);LASTURL=url;opts.onGif&&opts.onGif(blob);
 const durl=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=()=>r(url);f.readAsDataURL(blob)});
 if(my!==GEN)return;
 dyn('res',()=>{out.innerHTML=`<div class="viewer" style="background:${rgbc(BGC)}"><img src="${durl}" alt="${T('GIF generado')}"></div><div class="row"><button class="btn p" id="dlgif">${T('Descargar GIF')}</button><button class="btn g" id="tovid">${T('Convertir a vídeo')}</button><button class="btn hide" id="shgif">${T('Compartir')}</button><a class="btn" id="opgif" href="${url}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">${T('Abrir en pestaña nueva')}</a><span style="color:var(--mut)">${(blob.size/1048576).toFixed(2)} MB · ${count} ${T('frames')} · ${W}×${H}</span></div><p style="color:var(--mut);font-size:13px;margin:8px 0 0">${T('Si no se descarga: haz clic derecho sobre el GIF (o mantén pulsado en el móvil) y elige «Guardar imagen como…».')}</p>`;
 $('#dlgif').onclick=()=>saveFile('animacion.gif',blob);$('#tovid').onclick=videoFromGif;
 const gf=new File([blob],'animacion.gif',{type:'image/gif'});
 if(navigator.canShare&&navigator.canShare({files:[gf]})){const sb=$('#shgif');sb.classList.remove('hide');sb.onclick=()=>navigator.share({files:[gf],title:'animacion.gif'}).catch(()=>{})}});
 res.scrollIntoView({behavior:'smooth'});return true}
const setDz=(dz,t)=>{dz.firstChild.nodeValue=t;dz.firstChild._skip=true};
function setupDrop(dz,inp,cb){
 dz.onclick=()=>inp.click();inp.onchange=async()=>{const a=[...inp.files];try{await cb(a)}finally{inp.value=''}};
 dz.ondragover=e=>{e.preventDefault();dz.classList.add('h')};dz.ondragleave=()=>dz.classList.remove('h');
 dz.ondrop=e=>{e.preventDefault();dz.classList.remove('h');cb([...e.dataTransfer.files])}}
$$('.tab').forEach(t=>t.onclick=()=>{
 $$('.tab').forEach(x=>x.classList.toggle('on',x===t));
 ['sc','im','cl'].forEach(k=>$('#'+k).classList.toggle('hide',t.dataset.m!==k))});
/* ---------- Modo osciloscopio ---------- */
const CC=['#4da3ff','#ff4d4d','#3ddc84','#ffd23f','#c084fc','#22d3ee'];let D=null;
function parseCSV(txt){
 const L=txt.split(/\r?\n/),sep=L[0].includes(';')?';':L[0].includes('\t')?'\t':',',dec=sep!==',';
 const hdr=isNaN(parseFloat(L[0].replace(',','.')));let names=L[0].split(sep).map(x=>x.trim());
 if(!hdr)names=names.map((_,i)=>i?'Canal '+i:'Tiempo');
 const units=hdr&&L[1]&&isNaN(parseFloat(L[1].split(sep)[0].replace(',','.')))?L[1].split(sep).map(x=>x.trim()):[];
 const nc=names.length,cols=Array.from({length:nc},()=>[]);
 for(const l of L){if(!l)continue;const q=l.split(sep);if(isNaN(parseFloat(dec?q[0].replace(',','.'):q[0])))continue;
  for(let c=0;c<nc;c++)cols[c].push(parseFloat(dec?(q[c]||'').replace(',','.'):q[c]))}
 return{names,units,cols:cols.map(a=>Float64Array.from(a))}}
setupDrop($('#dsc'),$('#fsc'),async fs=>{
 if(!fs[0])return;setDz($('#dsc'),T('Leyendo ')+fs[0].name+'…');await tick();
 D=parseCSV(await fs[0].text());const n=D.cols[0].length;
 const fnm=fs[0].name;dyn('dsc',()=>setDz($('#dsc'),T('Archivo cargado: ')+fnm+T(' (pulsa para cambiarlo)')));
 dyn('scInfo',()=>{$('#scInfo').textContent=`${fmt(n)} ${T('muestras')} · ${T('de')} ${D.cols[0][0]} ${T('a')} ${D.cols[0][n-1]} ${D.units[0]||''}`});
 $('#chs').innerHTML=D.names.slice(1).map((nm,i)=>`<label class="r"><input type="checkbox" class="ch" data-c="${i+1}" checked><span style="color:${CC[i%6]}">●</span> ${nm}</label>`).join('');
 $$('.ch').forEach(c=>c.onchange=prev);$('#scOpts').classList.remove('hide');prev()});
['smode','swin','sfr','ssz'].forEach(i=>$('#'+i).oninput=()=>{$('#wv').textContent=$('#swin').value;$('#spv').max=Math.max(1,+$('#sfr').value-1);prev()});
$('#spv').oninput=prev;
function prev(){if(!D)return;const[W,H]=$('#ssz').value.split('x').map(Number),cv=$('#cv');cv.width=W;cv.height=H;
 drawScope(cv.getContext('2d'),W,H,Math.min(+$('#spv').value,+$('#sfr').value-1),+$('#sfr').value)}
function drawScope(g,W,H,i,F){
 const sel=[...$$('.ch:checked')].map(c=>+c.dataset.c),m={l:58,r:12,t:16,b:28},pw=W-m.l-m.r,ph=H-m.t-m.b,t=D.cols[0],N=t.length;
 let lo=1/0,hi=-1/0;for(const c of sel){const a=D.cols[c];for(let k=0;k<N;k+=Math.max(1,N/50000|0)){if(a[k]<lo)lo=a[k];if(a[k]>hi)hi=a[k]}}
 if(!isFinite(lo)){lo=-1;hi=1}if(hi===lo){hi=lo+1}const pad=(hi-lo)*.06;lo-=pad;hi+=pad;
 const Y=v=>m.t+ph-(v-lo)/(hi-lo)*ph;
 g.fillStyle=rgbc(BGC);g.fillRect(0,0,W,H);
 const w=Math.max(10,Math.round(N*$('#swin').value/100));let s,e,a,b;
 if($('#smode').value==='slide'){s=Math.round((N-w)*(F>1?i/(F-1):0));e=Math.min(N,s+w);a=s;b=e}
 else{s=0;e=Math.max(2,Math.round(N*(i+1)/F));a=0;b=N}
 g.font='11px system-ui,sans-serif';g.strokeStyle=LIGHT?'rgba(20,40,80,.28)':'rgba(255,255,255,.13)';g.fillStyle=LIGHT?'#33445f':'#a9b6c9';g.lineWidth=1;
 for(let k=0;k<=10;k++){const x=Math.round(m.l+k*pw/10)+.5;g.beginPath();g.moveTo(x,m.t);g.lineTo(x,m.t+ph);g.stroke();
  const tv=t[a]+(t[Math.min(N-1,b-1)]-t[a])*k/10;g.textAlign=k===10?'right':'center';if(k%2==0)g.fillText(tv.toFixed(2),x,H-10)}
 for(let k=0;k<=5;k++){const y=Math.round(m.t+k*ph/5)+.5;g.beginPath();g.moveTo(m.l,y);g.lineTo(m.l+pw,y);g.stroke();
  g.textAlign='right';g.fillText((hi-(hi-lo)*k/5).toFixed(2),m.l-6,y+4)}
 g.textAlign='left';g.fillText(D.units[0]||'',4,H-1);g.fillText(D.units[1]||'',4,11);
 g.save();g.beginPath();g.rect(m.l,m.t,pw,ph);g.clip();g.lineWidth=1.3;g.lineJoin='round';
 const cols=Math.min(pw,Math.ceil((e-s)/(b-a)*pw));
 sel.forEach(c=>{const d=D.cols[c];g.strokeStyle=chCol(c-1);g.beginPath();let first=true;
  for(let px=0;px<cols;px++){const k0=Math.floor(a+px*(b-a)/pw),k1=Math.min(e,Math.max(k0+1,Math.floor(a+(px+1)*(b-a)/pw))),st=Math.max(1,Math.floor((k1-k0)/12));
   let mn=1/0,mx=-1/0;for(let k=k0;k<k1;k+=st){const v=d[k];if(v<mn)mn=v;if(v>mx)mx=v}
   const x=m.l+px+.5;if(first){g.moveTo(x,Y(mn));first=false}else g.lineTo(x,Y(mn));g.lineTo(x,Y(mx))}
  g.stroke()});
 g.restore();
 let lx=W-m.r;g.textAlign='right';sel.slice().reverse().forEach(c=>{g.fillStyle=chCol(c-1);g.fillText(D.names[c],lx,11);lx-=g.measureText(D.names[c]).width+14})}
function scopeJob(){const[W,H]=$('#ssz').value.split('x').map(Number),F=Math.max(2,Math.min(300,+$('#sfr').value)),d=Math.max(2,Math.round(100/Math.max(1,+$('#sfps').value)));
 return{count:F,W,H,paint:(g,i)=>drawScope(g,W,H,i,F),delay:()=>d,dith:false,loop:$('#sloop').checked,src:'sc'}}
$('#gsc').onclick=()=>{const j=scopeJob();build(j.count,j.W,j.H,j.paint,j.dith,j.delay,j.loop,j.src)};
$('#vsc').onclick=async()=>{const j=scopeJob();if(await build(j.count,j.W,j.H,j.paint,j.dith,j.delay,j.loop,j.src))videoFromGif()};
/* ---------- Modo imágenes ---------- */
let IM=[];
setupDrop($('#dim'),$('#fim'),async fs=>{
 const okExt=/\.(png|jpe?g|gif|webp|bmp|avif)$/i,bad=[];
 const rd=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)}),
  jobs=fs.map(f=>(f.type.startsWith('image/')||okExt.test(f.name))?rd(f):null);
 for(let k=0;k<fs.length;k++){const f=fs[k];
  if(!jobs[k]){bad.push(f.name);continue}
  try{
   const url=await jobs[k];
   const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
   IM.push({img,url,name:f.name});list()}
  catch(e){bad.push(f.name)}}
 $('#immsg').textContent=bad.length?T('No se pudieron cargar: ')+bad.join(', '):''});
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function list(){$('#thumbs').innerHTML=IM.map((o,i)=>`<div class="th"><img src="${o.url}" alt=""><span title="${esc(o.name)}">${i+1}. ${esc(o.name)}</span><div><button data-a="l" data-i="${i}">←</button><button data-a="x" data-i="${i}">✕</button><button data-a="r" data-i="${i}">→</button></div></div>`).join('')}
$('#thumbs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,a=b.dataset.a;
 if(a==='x')IM.splice(i,1);else{const j=a==='l'?i-1:i+1;if(j>=0&&j<IM.length)[IM[i],IM[j]]=[IM[j],IM[i]]}list()};
function imgJob(){if(IM.length<2){alert(T('Añade al menos 2 imágenes.'));return null}
 let W,H;if($('#isz').value==='auto'){const a=IM[0].img,k=Math.min(1,960/a.naturalWidth);W=Math.max(16,Math.round(a.naturalWidth*k));H=Math.max(16,Math.round(a.naturalHeight*k))}else[W,H]=$('#isz').value.split('x').map(Number);
 const cover=$('#ifit').value==='cover',seq=IM.slice();
 if($('#ipp').checked)for(let i=IM.length-2;i>0;i--)seq.push(IM[i]);
 const dl=Math.max(2,Math.round(+$('#idl').value/10));
 return{count:seq.length,W,H,paint:(g,i)=>{const im=seq[i].img,r=(cover?Math.max:Math.min)(W/im.width,H/im.height),w=im.width*r,h=im.height*r;
  g.fillStyle=rgbc(BGC);g.fillRect(0,0,W,H);g.drawImage(im,(W-w)/2,(H-h)/2,w,h)},delay:()=>dl,dith:$('#idit').checked,loop:$('#iloop').checked,src:'im'}}
$('#gim').onclick=()=>{const j=imgJob();if(j)build(j.count,j.W,j.H,j.paint,j.dith,j.delay,j.loop,j.src)};
$('#vim').onclick=async()=>{const j=imgJob();if(j&&await build(j.count,j.W,j.H,j.paint,j.dith,j.delay,j.loop,j.src))videoFromGif()};
/* ---------- Vídeo: MP4 exacto con WebCodecs; MediaRecorder como alternativa ---------- */
function mp4Mux(S,desc,W,H){
 const u32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255],u16=v=>[(v>>8)&255,v&255],z=n=>new Array(n).fill(0),s4=t=>[...t].map(c=>c.charCodeAt(0));
 const box=(t,...a)=>{const b=[].concat(...a);return[...u32(8+b.length),...s4(t),...b]};
 const dur=S.reduce((a,x)=>a+x.dur,0),mat=[0x10000,0,0,0,0x10000,0,0,0,0x40000000].flatMap(u32),stts=[],keys=[];
 S.forEach((x,i)=>{const l=stts[stts.length-1];if(l&&l[1]===x.dur)l[0]++;else stts.push([1,x.dur]);if(x.key)keys.push(i+1)});
 const moov=off=>box('moov',
  box('mvhd',[0,0,0,0],u32(0),u32(0),u32(1000),u32(dur),u32(0x10000),u16(0x100),z(10),mat,z(24),u32(2)),
  box('trak',box('tkhd',[0,0,0,3],u32(0),u32(0),u32(1),u32(0),u32(dur),z(8),u16(0),u16(0),u16(0),u16(0),mat,u32(W*65536),u32(H*65536)),
   box('mdia',box('mdhd',[0,0,0,0],u32(0),u32(0),u32(1000),u32(dur),u16(0x55c4),u16(0)),
    box('hdlr',[0,0,0,0],u32(0),s4('vide'),z(12),s4('VideoHandler'),[0]),
    box('minf',box('vmhd',[0,0,0,1],z(8)),box('dinf',box('dref',[0,0,0,0],u32(1),box('url ',[0,0,0,1]))),
     box('stbl',box('stsd',[0,0,0,0],u32(1),box('avc1',z(6),u16(1),z(16),u16(W),u16(H),u32(0x480000),u32(0x480000),u32(0),u16(1),z(32),u16(0x18),u16(0xffff),box('avcC',Array.from(desc)))),
      box('stts',[0,0,0,0],u32(stts.length),...stts.map(e=>[...u32(e[0]),...u32(e[1])])),
      box('stss',[0,0,0,0],u32(keys.length),...keys.map(k=>u32(k))),
      box('stsc',[0,0,0,0],u32(1),u32(1),u32(S.length),u32(1)),
      box('stsz',[0,0,0,0],u32(0),u32(S.length),...S.map(x=>u32(x.d.length))),
      box('stco',[0,0,0,0],u32(1),u32(off)))))));
 const ftyp=box('ftyp',s4('isom'),u32(512),s4('isom'),s4('iso2'),s4('avc1'),s4('mp41')),tot=S.reduce((a,x)=>a+x.d.length,0),off=ftyp.length+moov(0).length+8;
 return new Blob([new Uint8Array(ftyp),new Uint8Array(moov(off)),new Uint8Array([...u32(8+tot),...s4('mdat')]),...S.map(x=>x.d)],{type:'video/mp4'})}
async function encodeMP4(job,reps,W,H,my,prog){
 if(!global.VideoEncoder||!global.VideoFrame)return null;
 let cfg=null;
 for(const codec of ['avc1.42E01F','avc1.4D0028','avc1.640028']){const c={codec,width:W,height:H,bitrate:6e6,framerate:30,avc:{format:'avc'},latencyMode:'quality'};
  try{const s=await VideoEncoder.isConfigSupported(c);if(s&&s.supported){cfg=c;break}}catch(e){}}
 if(!cfg)return null;
 const S=[],durOf=new Map();let desc=null,err=null;
 const enc=new VideoEncoder({output:(ch,m)=>{const d=new Uint8Array(ch.byteLength);ch.copyTo(d);S.push({d,key:ch.type==='key',dur:Math.max(1,Math.round((durOf.get(ch.timestamp)||33000)/1000))});
   const x=m&&m.decoderConfig&&m.decoderConfig.description;if(x&&!desc)desc=new Uint8Array(ArrayBuffer.isView(x)?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):x.slice(0))},error:e=>{err=e}});
 enc.configure(cfg);
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);
 let ts=0,n=0;const total=job.count*reps;
 for(let r=0;r<reps;r++)for(let i=0;i<job.count;i++){
  if(my!==GEN){try{enc.close()}catch(e){}return'cancel'}
  if(err)throw err;
  job.paint(g,i);const du=Math.max(10,job.delay(i)*10)*1000;durOf.set(ts,du);
  const bm=await createImageBitmap(c),vf=new VideoFrame(bm,{timestamp:ts,duration:du});bm.close();enc.encode(vf,{keyFrame:n%30===0});vf.close();ts+=du;n++;
  prog(n/total);while(enc.encodeQueueSize>3)await new Promise(k=>setTimeout(k,5));if(n%5===0)await tick()}
 await enc.flush();enc.close();if(err)throw err;
 return(desc&&S.length)?mp4Mux(S,desc,W,H):null}
function pickMime(){const M=global.MediaRecorder;if(!M||!M.isTypeSupported)return null;
 return ['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>M.isTypeSupported(m))||null}
async function recordVideo(job,reps,W,H,my,prog){
 const mime=pickMime();if(!mime){$('#vout').textContent=T('Tu navegador no permite grabar vídeo.');return null}
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),
  st=c.captureStream(30),tk=st.getVideoTracks()[0],req=()=>{if(tk&&tk.requestFrame)tk.requestFrame()},
  rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:5e6}),chunks=[],sleep=ms=>new Promise(r=>setTimeout(r,ms)),total=job.count*reps;
 rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 const stopped=new Promise(r=>{rec.onstop=r}),tick1=k=>{g.fillStyle=k%2?'#010101':'#000';g.fillRect(W-1,H-1,1,1);req()};let n=0;
 g.fillStyle='#000';g.fillRect(0,0,W,H);job.paint(g,0);rec.start(250);
 for(let k=0;k<6;k++){tick1(k);await sleep(50)}
 const t0=performance.now();let acc=0;
 for(let r=0;r<reps;r++)for(let i=0;i<job.count;i++){
  if(my!==GEN){try{rec.stop()}catch(e){}return null}
  job.paint(g,i);tick1(n);prog(++n/total);acc+=Math.max(10,job.delay(i)*10);await sleep(Math.max(0,t0+acc-performance.now()))}
 tick1(n+1);await sleep(150);rec.stop();await stopped;
 const type=mime.split(';')[0];return{blob:new Blob(chunks,{type}),ext:type==='video/mp4'?'mp4':'webm'}}
async function buildVideo(job){
 const res=$('#res'),vout=$('#vout'),pb=$('#pb');res.classList.remove('hide');
 const my=++GEN,reps=Math.max(1,Math.min(20,Math.round(job.reps)||1)),W=job.W+job.W%2,H=job.H+job.H%2,prog=f=>{pb.style.width=(f*100)+'%'};
 DYN.delete('vid');vout.textContent=T('Grabando vídeo…');pb.style.width='0';res.scrollIntoView({behavior:'smooth'});
 let blob=null,ext='mp4';
 try{blob=await encodeMP4(job,reps,W,H,my,prog)}catch(e){blob=null}
 if(blob==='cancel'||my!==GEN)return;
 if(!blob){const r=await recordVideo(job,reps,W,H,my,prog);if(!r||my!==GEN)return;blob=r.blob;ext=r.ext}
 const total=job.count*reps,durl=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=()=>r('');f.readAsDataURL(blob)});
 if(my!==GEN)return;opts.onVideo&&opts.onVideo(blob,ext);
 dyn('vid',()=>{vout.innerHTML=`<div class="viewer" style="background:${rgbc(BGC)}"><video src="${durl}" controls loop muted playsinline style="max-width:100%;border-radius:4px"></video></div><div class="row"><button class="btn p" id="dlvid">${T('Descargar vídeo')}</button><span style="color:var(--mut)">${(blob.size/1048576).toFixed(2)} MB · ${total} ${T('frames')} · ${job.W}×${job.H} · ${ext.toUpperCase()}${reps>1?' · ×'+reps:''}</span></div><p id="vmsg" style="color:var(--mut);font-size:13px;margin:8px 0 0">${T('Vídeo generado a partir del GIF con sus mismos ajustes: tamaño, frames y velocidad.')}</p>`;
  $('#dlvid').onclick=()=>saveFile('animacion.'+ext,blob);
  vout.querySelector('video').onerror=()=>{$('#vmsg').textContent=T('No se pudo previsualizar el vídeo aquí, pero puedes descargarlo.')}})}
function videoFromGif(){if(!LAST)return;const L=LAST;
 buildVideo({count:L.fr.length,W:L.W,H:L.H,delay:i=>L.dl[i],reps:L.loop?+$(L.src==='im'?'#vri':'#vrs').value:1,
  paint:(g,i)=>{const id=g.createImageData(L.W,L.H),d=id.data,f=L.fr[i];for(let k=0,o=0;k<f.length;k++,o+=4){const q=f[k]*3;d[o]=PAL[q];d[o+1]=PAL[q+1];d[o+2]=PAL[q+2];d[o+3]=255}g.putImageData(id,0,0)}})}
/* ---------- Datos compartidos hacia la pestaña Osciloscopio ---------- */
function loadScope(d,label){
 if(!d||d.cols[0].length<2){alert(T('No hay datos suficientes.'));return}
 D=d;const n=D.cols[0].length;dyn('dsc',()=>setDz($('#dsc'),label+T(' (pulsa para cargar otro CSV)')));
 dyn('scInfo',()=>{$('#scInfo').textContent=`${fmt(n)} ${T('muestras')} · ${T('de')} ${(+D.cols[0][0]).toFixed(3)} ${T('a')} ${(+D.cols[0][n-1]).toFixed(3)} ${D.units[0]||''}`});
 $('#chs').innerHTML=D.names.slice(1).map((nm,i)=>`<label class="r"><input type="checkbox" class="ch" data-c="${i+1}" checked><span style="color:${CC[i%6]}">●</span> ${nm}</label>`).join('');
 $$('.ch').forEach(c=>c.onchange=prev);$('#scOpts').classList.remove('hide');
 $('.tab[data-m="sc"]').click();prev()}
/* ---------- Limpiar archivo ---------- */
let CL=null;
setupDrop($('#dcl'),$('#fcl'),async fs=>{
 if(!fs[0])return;setDz($('#dcl'),T('Leyendo ')+fs[0].name+'…');await tick();
 CL=parseCSV(await fs[0].text());CL.file=fs[0].name;const n=CL.cols[0].length;
 const fnm=fs[0].name;dyn('dcl',()=>setDz($('#dcl'),T('Archivo cargado: ')+fnm+T(' (pulsa para cambiarlo)')));
 dyn('clInfo',()=>{$('#clInfo').textContent=`${fmt(n)} ${T('filas válidas')} · ${CL.names.length} ${T('columnas')}`});
 $('#clfrom').value=CL.cols[0][0];$('#clto').value=CL.cols[0][n-1];
 $('#clch').innerHTML=CL.names.slice(1).map((nm,i)=>`<label class="r"><input type="checkbox" class="cc" data-c="${i+1}" checked> ${nm}</label>`).join('');
 $('#clOpts').classList.remove('hide')});
function doClean(){
 const ch=[...$$('.cc:checked')].map(c=>+c.dataset.c),cs=[0,...ch],t=CL.cols[0],n=t.length;
 const from=parseFloat($('#clfrom').value),to=parseFloat($('#clto').value),dc=Math.max(1,+$('#cldec').value|0),nan=$('#clnan').checked,dup=$('#cldup').checked;
 const out=cs.map(()=>[]);let last=-1,cnt=0;
 for(let i=0;i<n;i++){const tv=t[i];if(tv<from||tv>to)continue;
  if(nan&&cs.some(c=>!isFinite(CL.cols[c][i])))continue;
  if(dup&&last>=0&&ch.every(c=>CL.cols[c][i]===CL.cols[c][last]))continue;
  if((cnt++)%dc)continue;
  cs.forEach((c,k)=>out[k].push(CL.cols[c][i]));last=i}
 if($('#clzero').checked&&out[0].length){const t0=out[0][0];out[0]=out[0].map(v=>v-t0)}
 return{names:cs.map(c=>CL.names[c]),units:cs.map(c=>CL.units[c]||''),cols:out.map(a=>Float64Array.from(a))}}
$('#clgo').onclick=()=>{
 if(!CL)return;const sep=$('#clsep').value==='tab'?'\t':$('#clsep').value,dp=$('#cldecs').value,nd=+$('#clnd').value;
 if(sep===dp){alert(T('El separador y el decimal no pueden ser el mismo carácter.'));return}
 const d=doClean(),n=d.cols[0].length,f=v=>{const s=Number.isFinite(v)?v.toFixed(nd):'';return dp==='.'?s:s.replace('.',dp)};
 const L=[d.names.join(sep)];if($('#clunits').checked&&CL.units.length)L.push(d.units.join(sep));
 for(let i=0;i<n;i++)L.push(d.cols.map(c=>f(c[i])).join(sep));
 saveFile(CL.file.replace(/\.\w+$/,'')+'_limpio.csv',new Blob([L.join('\r\n')],{type:'text/csv'}));
 dyn('clres',()=>{$('#clres').textContent=`${fmt(n)} ${T('filas de')} ${fmt(CL.cols[0].length)}`})};
$('#clsend').onclick=()=>{if(CL)loadScope(doClean(),T('Datos limpiados de ')+CL.file)};

const TABS=opts.tabs||['sc','im','cl'];
$$('.tab').forEach(b=>{if(!TABS.includes(b.dataset.m))b.classList.add('hide')});
if(TABS[0]!=='sc')$('.tab[data-m="'+TABS[0]+'"]').click();
if(opts.langSwitch===false)$('.lang').classList.add('hide');
let BG=0,BGC=[10,20,36],LIGHT=false;
const mixc=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)),rgbc=c=>'rgb('+c.join(',')+')',h2r=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),
 chCol=i=>LIGHT?rgbc(mixc(h2r(CC[i%6]),[0,0,0],.4)):CC[i%6];
function setBg(v){BG=Math.max(0,Math.min(100,+v||0));
 const t=BG/100,navy=[10,20,36],blue=[42,93,176],wh=[255,255,255];
 BGC=t<.5?mixc(navy,blue,t*2):mixc(blue,wh,(t-.5)*2);LIGHT=(0.299*BGC[0]+0.587*BGC[1]+0.114*BGC[2])>150;
 const col=rgbc(BGC);$('#cv').style.background=col;$('#thumbs').style.background=col;$$('.viewer').forEach(x=>x.style.background=col);
 $('#bgs').value=BG;prev();
 if(opts.persist!==false){try{localStorage.setItem(opts.storageKey||'gt-bg',BG)}catch(e){}}
 opts.onBg&&opts.onBg(BG,col,LIGHT)}
if(opts.bgSlider===false)$('.fd').classList.add('hide');
else{$('#bgs').oninput=e=>setBg(e.target.value);let v0=opts.bg;
 if(v0==null&&opts.persist!==false){try{v0=localStorage.getItem(opts.storageKey||'gt-bg')}catch(e){}}
 if(v0!=null)setBg(v0)}
function clearAll(){
 GEN++;D=null;CL=null;IM=[];$('#immsg').textContent='';
 if(LASTURL){URL.revokeObjectURL(LASTURL);LASTURL=null}
 ['dsc','scInfo','dcl','clInfo','clres','res','vid'].forEach(k=>DYN.delete(k));LAST=null;
 ['#fsc','#fcl','#fim'].forEach(s=>{$(s).value=''});
 ['#dsc','#dcl'].forEach(s=>{const n=$(s).firstChild;n._skip=false;n.nodeValue=ORIG.get(n)||n.nodeValue});
 $('#scOpts').classList.add('hide');$('#clOpts').classList.add('hide');
 $('#scInfo').textContent='';$('#chs').innerHTML='';$('#clInfo').textContent='';$('#clch').innerHTML='';$('#clres').textContent='';
 const cv=$('#cv');cv.width=cv.width;list();
 $('#out').innerHTML='';$('#vout').innerHTML='';$('#pb').style.width='0';$('#res').classList.add('hide');
 tr();opts.onClear&&opts.onClear()}
function askClear(){
 let step=1;const m=$('#mdl'),show=()=>{
  $('#mt').textContent=step===1?T('¿Quieres limpiar la pantalla? Se quitarán el archivo cargado y el GIF generado.'):T('Confirmación final: se borrarán también los datos y no se podrá deshacer. ¿Limpiar ahora?');
  $('#my').textContent=step===1?T('Sí, continuar'):T('Sí, limpiar todo');$('#mn').textContent=T('Cancelar');m.classList.remove('hide')};
 $('#my').onclick=()=>{if(step===1){step=2;show()}else{m.classList.add('hide');clearAll()}};
 $('#mn').onclick=()=>m.classList.add('hide');m.onclick=e=>{if(e.target===m)m.classList.add('hide')};show()}
$('#clrall').onclick=askClear;if(opts.clearButton===false)$('#clrall').classList.add('hide');
const api={clear:clearAll,askClear,setBg,getBg:()=>BG,setLang(l){LANG=l==='en'?'en':'es';tr();DYN.forEach(f=>f());$('#bgs').setAttribute('aria-label',LANG==='en'?'Background':'Fondo');$$('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG));opts.onLang&&opts.onLang(LANG)},
 getLang:()=>LANG,loadCSV(txt,name){loadScope(parseCSV(txt),name||'CSV')},destroy(){el.remove()},el};
$$('.lang button').forEach(b=>b.onclick=()=>api.setLang(b.dataset.l));
api.setLang(opts.lang||'es');return api;
}
global.GifTool={mount,saveFile,version:'1.0.0'};
})(typeof window!=='undefined'?window:this);
