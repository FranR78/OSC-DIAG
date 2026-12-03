/* ---------- Accesibilidad: los controles que solo llevan «title» lo usan también como nombre accesible ----------
 * (lectores de pantalla y axe «label-title-only»). Sigue al idioma: se copia cada vez que cambia el title. */
let A11Y_Q=0;
function a11yNombres(){document.querySelectorAll('input[title],select[title],textarea[title]').forEach(e=>{if(e.labels&&e.labels.length)return;
  const t=e.getAttribute('title');if(t&&e.getAttribute('aria-label')!==t){e.dataset.a11yt='1';e.setAttribute('aria-label',t)}})}
a11yNombres();
new MutationObserver(()=>{if(!A11Y_Q)A11Y_Q=requestAnimationFrame(()=>{A11Y_Q=0;a11yNombres()})}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['title']});
