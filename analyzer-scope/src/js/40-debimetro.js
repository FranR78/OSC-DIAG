/* ---------- Debímetro: MAF, EGR y DPF por parámetros (método de J.A. Ortúñez · Ortu Automoción) ----------
   Fórmulas de su hoja «Cálculo debímetro MAF» (10-09-2026):
   total mg/ciclo = Vt·MAP/1000/z · kg/h = Vt·MAP/1000·n/120·3,6/1000 · g/s = Vt·MAP/1000·n/120/1000
   EGR = total·EGR%/100·k (k: diésel 1 · gasolina indirecta 0,25 · directa 0,45) · MAF calculado = total − EGR
   rendimiento % = MAF medido·100/MAF calculado (misma unidad) · DPF % = ΔP(mbar)·200/MAF calculado (kg/h)
   combustible mg/carrera = MAF(mg/ciclo)·0,21/14,5 (solo ralentí o carga estable) */
const DB_K={diesel:1,gi:.25,gd:.45};
const dbN=id=>{const v=String($(id).value).replace(',','.').trim();return v===''?NaN:+v};
function dbFill(o){for(const k in o)$(k).value=o[k];dbCalc()}
function dbCalc(){
  const fu=$('dbF').value,Vt=dbN('dbV'),z=dbN('dbZ'),n=dbN('dbN'),egr=dbN('dbE')||0,map=dbN('dbP'),mm=dbN('dbM'),mu=$('dbU').value,dp=dbN('dbD');
  const ok=Vt>0&&z>0&&n>0&&map>0;$('dbDl').hidden=fu!=='diesel';
  if(!ok){$('dbR').innerHTML='<p class="hint">Rellena cilindrada, cilindros, rpm y MAP.</p>';return null}
  const tot=[Vt*map/1000/z,Vt*map/1000*n/120*3.6/1000,Vt*map/1000*n/120/1000],k=DB_K[fu]*egr/100,
    eg=tot.map(v=>v*k),cal=tot.map((v,i)=>v-eg[i]),ui={mg:0,kgh:1,gs:2}[mu],
    rv=mm>0?mm*100/cal[ui]:NaN,dpf=fu==='diesel'&&dp>=0&&cal[1]>0?dp*200/cal[1]:NaN,
    mgc=ui===0?mm:mm>0?(ui===1?mm*1e3/3.6:mm*1e3)/(n/120)/z:NaN,
    ft=fu==='diesel'?cal[0]*.21/14.5:NaN,fr=fu==='diesel'&&mgc>0?mgc*.21/14.5:NaN;
  const f=(v,d)=>isFinite(v)?v.toLocaleString(LANG==='en'?'en-GB':'es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
  const row=(t,a,b)=>'<tr><td>'+t+'</td>'+a.map((v,i)=>'<td'+(b?' style="font-weight:700"':'')+'>'+f(v,[1,2,2][i])+'</td>').join('')+'</tr>';
  let h='<table class="dbT"><tr><th></th><th>mg/ciclo</th><th>kg/h</th><th>g/s</th></tr>'+row('Masa de aire teórica total',tot)+row('Masa de gases EGR',eg)+row('MAF que debería medir el debímetro',cal,1)+'</table>';
  h+='<div class="dbK"><div><span>Rendimiento volumétrico</span><b>'+f(rv,1)+' %</b></div>';
  if(fu==='diesel')h+='<div><span>Obstrucción del DPF</span><b>'+f(dpf,1)+' %</b></div>';
  h+='</div>';
  if(fu==='diesel')h+='<p class="hint">Combustible (mg/carrera): teórico <b>'+f(ft,2)+'</b> · real <b>'+f(fr,2)+'</b>. Solo vale en ralentí o con carga estable a medio régimen.</p>';
  if(fu==='diesel'&&egr>65)h+='<p class="hint err">EGR por encima del 65 %: en diésel el máximo es 60–65 % de la masa total.</p>';
  if(fu==='gi'&&egr*.25>20||fu==='gd'&&egr*.45>45)h+='<p class="hint err">EGR absoluta por encima del máximo de este sistema.</p>';
  $('dbR').innerHTML=h;return{tot,eg,cal,rv,dpf,ft,fr}
}
function dbTab(){dbCalc()}
['dbF','dbV','dbZ','dbN','dbE','dbP','dbM','dbU','dbD'].forEach(id=>{$(id).oninput=dbCalc;$(id).onchange=dbCalc});
$('dbEj').onclick=()=>dbFill({dbF:'diesel',dbV:2184,dbZ:4,dbN:2982,dbE:9.7,dbP:2687,dbM:1203,dbU:'mg',dbD:167});
$('dbCl').onclick=()=>dbFill({dbN:'',dbE:'',dbP:'',dbM:'',dbD:''});
$('tabM').onclick=()=>showTab('M');$('bMM').onclick=()=>{closePops();showTab('M')};
