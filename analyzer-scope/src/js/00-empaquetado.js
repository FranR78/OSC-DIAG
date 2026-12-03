/* ---------- Recursos comprimidos dentro del HTML (gzip + base64, build.js {{gz:…}}) ----------
 * jsPDF, GifTool y los ejemplos (salvo el 1.º) no se analizan al abrir: se descomprimen la primera vez que hacen falta.
 * vendor('jspdf'|'giftool') → Promise; ejListos() → Promise (rellena EJEMPLOS[i].txt). */
const T_ARR0=performance.now(),Z_HECHO={};
async function unz(b64){const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
function vendor(id){return Z_HECHO[id]||(Z_HECHO[id]=(async()=>{const el=document.getElementById('z-'+id);if(!el||typeof DecompressionStream!=='function')return;
  const s=document.createElement('script');s.textContent=await unz(el.textContent.trim());document.head.appendChild(s)})())}
let EJ_OK=null;
function ejListos(){return EJ_OK||(EJ_OK=Promise.all((typeof EJEMPLOS==='object'?EJEMPLOS:[]).map(async e=>{if(e.z&&e.txt==null){e.txt=await unz(e.z);delete e.z}})))}
