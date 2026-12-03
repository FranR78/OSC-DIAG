/* ---------- Conversor GIF/vídeo (plugin GifTool, src/vendor/gif-tool-plugin.js) ----------
 * Se monta la primera vez que se abre la pestaña GIF; sigue el idioma de la app. */
let GT=null;
async function gtMount(){if(GT)return;await vendor('giftool');if(GT||!window.GifTool)return;GT=GifTool.mount($('gtBox'),{lang:LANG,langSwitch:false,persist:false,tabs:['im','sc','cl']})}
$('tabG').addEventListener('click',gtMount);
{const g=setLang;setLang=function(l){g(l);GT&&GT.setLang(l)}}
