/* ---------- Equilibrio de inyectores diésel: Ti de piloto, pre, main y post por cilindro ----------
   Método y detección de pulsos de J.A. Ortúñez (Ortu Automoción, «Prueba de inyectores diésel», 2026), portados a Analyzer.
   Aquí solo se mide; los criterios (tolerancia, qué indica un Ti largo o corto) viven en la skill «Ortu · Inyectores diésel».
   Tiempos internos en µs. */
const INY_TIPOS={
  em:{n:'Electromagnético',kind:'em',pol:'pos'},
  piezo:{n:'Piezoeléctrico',kind:'piezo',pol:'neg'},
  delphi_slim:{n:'DELPHI-SLIM',kind:'em',pol:'auto',auto:{thrPct:30,merge:400,minW:60,gap:5000}},
  denso_slim:{n:'DENSO-SLIM',kind:'em',pol:'auto',auto:{thrPct:25,merge:10,minW:100,gap:3000,spike:{mode:'sign',thrPct:25,pad:-9.5,minW:100}}},
  piezo_slim:{n:'PIEZO-SLIM',kind:'em',pol:'auto',auto:{thrPct:30,merge:10,minW:40,gap:3000,endPct:60,tiFrom:'chargeEnd',spike:{thrPct:25,merge:400,minW:80,pad:3.5}}}};
const INY_ROL={p:'Piloto',pre:'Pre',m:'Main',post:'Post','':'—'};
const inyRoles=n=>n===1?['m']:n===2?['pre','m']:n===3?['p','pre','m']:['p','pre','m','post'].concat(Array(Math.max(0,n-4)).fill(''));
MEDIDAS.push(
  {id:'iny_ti_main_us',nombre:'Ti main del cilindro',unidad:'µs',analisis:'iny',por:'cilindro',que:'Duración media de la inyección principal de cada cilindro'},
  {id:'iny_ti_total_us',nombre:'Ti total del cilindro',unidad:'µs',analisis:'iny',por:'cilindro',que:'Piloto + pre + main + post de cada cilindro'},
  {id:'iny_main_desv_pct',nombre:'Desviación del Ti main frente a la media',unidad:'%',analisis:'iny',por:'cilindro',que:'(Ti main − media de los main) / media × 100, con signo: + = la UCE alarga ese inyector'},
  {id:'iny_main_desv_abs_pct',nombre:'Desviación del Ti main (valor absoluto)',unidad:'%',analisis:'iny',por:'cilindro',que:'|desviación del Ti main frente a la media|'},
  {id:'iny_pulsos',nombre:'Pulsos por inyección',unidad:'',analisis:'iny',por:'cilindro',que:'Nº de pulsos de cada inyección (1 = solo main, 3 = piloto, pre y main…)'},
  {id:'iny_caudal_mm3',nombre:'Caudal main estimado',unidad:'mm³',analisis:'iny',por:'cilindro',que:'Q = Ti · presión del raíl / 35000 (relación empírica de la plantilla de Ortu)'},
  {id:'iny_corr_abs_mm3',nombre:'Corrección absoluta frente al Ti objetivo',unidad:'mm³',analisis:'iny',por:'cilindro',que:'12 mm³/ms × (Ti main − Ti objetivo)'});
MEDIDAS.forEach(m=>{if(typeof MLB==='object'&&!MLB[m.id])MLB[m.id]=m.nombre});

/* ---- detección (picoDetect de Ortu: línea base = mediana, umbral de Otsu, mitad del nivel del pulso, interpolación) ---- */
function inyDet(t,x,o){
  const n=x.length,pol=o.polarity||'auto',step=Math.max(1,Math.floor(n/20000)),sub=[];
  for(let i=0;i<n;i+=step)sub.push(x[i]);
  const base=Float64Array.from(sub).sort()[Math.floor(sub.length/2)];
  const dv=i=>pol==='auto'?Math.abs(x[i]-base):(pol==='neg'?-1:1)*(x[i]-base);
  let max=0,mAny=0;for(let i=0;i<n;i++){const d=dv(i);if(d>max)max=d;const a=Math.abs(x[i]-base);if(a>mAny)mAny=a}
  const absd=Float64Array.from(sub,v=>Math.abs(v-base)).sort(),sigma=1.4826*absd[Math.floor(absd.length/2)];
  const floor=Math.max(6*sigma,.05*max,.08*mAny);
  if(!(max>0))return{base,thr:floor,sigma,max,pulses:[],plateau:0,side:pol==='neg'?-1:1};
  const NB=256,bw=max/NB,hist=new Float64Array(NB);let tot=0;
  for(let i=0;i<n;i+=step){hist[Math.min(NB-1,Math.floor(Math.max(0,dv(i))/bw))]++;tot++}
  let sumAll=0;for(let k=0;k<NB;k++)sumAll+=(k+.5)*hist[k];
  const sb=new Float64Array(NB);let w0=0,s0=0,best=-1;
  for(let k=0;k<NB-1;k++){w0+=hist[k];s0+=(k+.5)*hist[k];const w1=tot-w0;if(w0>0&&w1>0){const m0=s0/w0,m1=(sumAll-s0)/w1;sb[k]=w0*w1*(m0-m1)*(m0-m1);if(sb[k]>best)best=sb[k]}}
  let kmin=-1,kmax=-1;for(let k=0;k<NB-1;k++)if(sb[k]>=.999*best){if(kmin<0)kmin=k;kmax=k}
  const thr0=Math.max(kmin<0?floor:((kmin+kmax+2)/2)*bw,floor),act=[];let npos=0,nneg=0;
  for(let i=0;i<n;i+=step){const d=dv(i);if(d>thr0)act.push(d);const sv=x[i]-base;if(Math.abs(sv)>thr0){if(sv>0)npos++;else nneg++}}
  const side=pol==='pos'?1:pol==='neg'?-1:(npos>=nneg?1:-1);
  if(!act.length)return{base,thr:thr0,sigma,max,pulses:[],plateau:0,side};
  act.sort((a,b)=>a-b);const plateau=act[Math.floor(act.length/2)];
  const thr=o.thrFrac>0?Math.max(o.thrFrac*max,6*sigma):Math.max(.5*plateau,floor),segs=[];let on=false,s=0,ok=false;
  for(let i=0;i<n;i++){const d=dv(i);
    if(!on&&d>thr){on=true;if(i===0)ok=false;else{const d0=dv(i-1);s=t[i-1]+(thr-d0)/(d-d0)*(t[i]-t[i-1]);ok=true}}
    else if(on&&d<=thr){on=false;const d0=dv(i-1),e=t[i-1]+(d0-thr)/(d0-d)*(t[i]-t[i-1]);if(ok)segs.push([s,e])}}
  const mg=[];segs.forEach(g=>{const l=mg[mg.length-1];if(l&&g[0]-l[1]<o.merge)l[1]=g[1];else mg.push([g[0],g[1]])});
  return{base,thr,sigma,max,plateau,side,pulses:mg.filter(m=>m[1]-m[0]>=o.minW).map(m=>({s:m[0],e:m[1],w:m[1]-m[0]}))}}
const inyLB=(t,v)=>{let lo=0,hi=t.length-1;while(lo<hi){const m=(lo+hi)>>1;if(t[m]<v)lo=m+1;else hi=m}return lo};
const inySign=(t,x,base,p)=>{let b=0;const i0=inyLB(t,p.s),i1=inyLB(t,p.e);for(let i=i0;i<=i1&&i<x.length;i++){const v=x[i]-base;if(Math.abs(v)>Math.abs(b))b=v}return b>=0?1:-1};
const inyPairOk=(e,sg)=>{if(e.length<4||e.length%2||!sg.every((v,i)=>i===0||v!==sg[i-1]))return false;
  const gp=e.slice(1).map((p,i)=>p.s-e[i].e);for(let m=0;2*m+1<gp.length;m++)if(!(gp[2*m]<gp[2*m+1]))return false;return true};
const inyEventos=(pl,gap)=>{const ev=[];let c=null;pl.forEach(p=>{if(c&&p.s-c[c.length-1].e<=gap)c.push(p);else{c=[p];ev.push(c)}});return ev};
/* corriente de carga y descarga (piezo): pulsos + y − alternados → se mide en los dos sentidos */
function inyDetSafe(t,x,o){
  let d=inyDet(t,x,o);
  if(o.polarity!=='auto'){
    let mp=0,mn=0;for(let i=0;i<x.length;i++){const v=x[i]-d.base;if(v>mp)mp=v;else if(-v>mn)mn=-v}
    if(Math.min(mp,mn)>=.4*Math.max(mp,mn)){const dA=inyDet(t,x,Object.assign({},o,{polarity:'auto'}));
      const ev=inyEventos(dA.pulses,o.gap);let tot=0,ok=0;ev.forEach(e=>{if(e.length<4)return;tot++;if(inyPairOk(e,e.map(p=>inySign(t,x,dA.base,p))))ok++});
      if(dA.pulses.length&&ok>=1&&ok>=.5*tot){dA.pairs=true;dA.polUsada='auto';return dA}}
    const mine=o.polarity==='pos'?mp:mn,other=o.polarity==='pos'?mn:mp,alt=o.polarity==='pos'?'neg':'pos',ratio=other>0?mine/other:Infinity,pz=o.kind==='piezo';
    let use=null;if(!d.pulses.length||ratio<(pz?.2:.4))use=alt;else if(ratio<1.5&&!pz)use='auto';
    if(use){let d2=inyDet(t,x,Object.assign({},o,{polarity:use}));if(!d2.pulses.length&&use!=='auto'){use='auto';d2=inyDet(t,x,Object.assign({},o,{polarity:'auto'}))}
      if(d2.pulses.length){d2.polUsada=use;d=d2}}}
  if(o.spike&&!d.pulses.length){const d0=inyDet(t,x,Object.assign({},o,{polarity:'auto'})),ds=inySpikes(t,x,o,d0);if(ds.pulses.length)return ds}
  return d}
/* tipos SLIM: cada inyección = grupo de picos; el Ti va entre picos de signo contrario (picoSpikes de Ortu) */
function inySpikes(t,x,o,d0){
  const sp=o.spike,base=d0.base,n=x.length,dvf=i=>Math.abs(x[i]-base),thr=Math.max((sp.thrPct?sp.thrPct/100:(o.thrFrac||.3))*d0.max,6*d0.sigma),segs=[];let on=false,s=0,i0=0;
  for(let i=1;i<n;i++){const d=dvf(i),dp=dvf(i-1);
    if(!on&&d>thr){on=true;s=t[i-1]+(thr-dp)/(d-dp)*(t[i]-t[i-1]);i0=i}
    else if(on&&d<=thr){on=false;let ip=i0,pk=0;for(let j=i0;j<i;j++){const a=dvf(j);if(a>pk){pk=a;ip=j}}segs.push({s,e:t[i-1]+(dp-thr)/(dp-d)*(t[i]-t[i-1]),tp:t[ip],amp:pk,sg:x[ip]-base>=0?1:-1})}}
  const pls=[];
  if(sp.mode==='sign'){const big=segs.reduce((m,q)=>q.amp>m.amp?q:m,{amp:-1,sg:1}),s0=big.sg,gs=[],pd=sp.pad??0;
    segs.forEach(q=>{if(q.sg===s0)gs.push([q]);else if(gs.length)gs[gs.length-1].push(q)});
    gs.forEach(g=>{const op=g.filter(q=>q.sg!==s0);if(!op.length)return;const mo=Math.max(...op.map(q=>q.amp)),e=op.filter(q=>q.amp>=.5*mo).pop(),a=g[0].tp+pd,b=e.tp-pd;if(b-a>=(sp.minW??100))pls.push({s:a,e:b,w:b-a})});
    return Object.assign({},d0,{thr,pulses:pls,spike:true})}
  const gr=[];segs.forEach(q=>{const l=gr[gr.length-1];if(l&&q.s-l[l.length-1].e<(sp.merge??400))l.push(q);else gr.push([q])});
  const pad=sp.pad??3.5;
  gr.forEach(g=>{const s0=g[0].sg,ist=g.findIndex(q=>q.sg!==s0);if(ist<0)return;const cand=[];for(let k=ist+1;k<g.length;k++)if(g[k].sg===s0)cand.push(k);if(!cand.length)return;
    const ma=Math.max(...cand.map(k=>g[k].amp)),ie=cand.filter(k=>g[k].amp>=.5*ma).pop(),a=g[ist].tp+pad,b=g[ie].tp-pad;if(b-a>=(sp.minW??80))pls.push({s:a,e:b,w:b-a})});
  return Object.assign({},d0,{thr,pulses:pls,spike:true})}
/* piezo en tensión: Ti desde C (90 % de la carga) hasta F (10 %, vuelve al reposo) */
function inyPiezo(t,x,det,pl,o){
  const P=det.plateau,base=det.base,sd=det.side,lvC=o.start*P,lvF=o.end*P,dv=i=>sd*(x[i]-base),out=[];
  pl.forEach((p,k)=>{const i0=inyLB(t,p.s),i1=inyLB(t,p.e),lim=Math.min(k+1<pl.length?pl[k+1].s:Infinity,p.e+Math.max(2*(p.e-p.s),500));let C=p.s,F=p.e;
    for(let i=Math.max(1,i0);i<=Math.min(i1,x.length-1);i++)if(dv(i)>=lvC){const d0=dv(i-1),d1=dv(i);C=d1>d0?t[i-1]+(lvC-d0)/(d1-d0)*(t[i]-t[i-1]):t[i];break}
    for(let i=Math.max(1,i1);i<x.length&&t[i]<=lim;i++)if(dv(i)<=lvF){const d0=dv(i-1),d1=dv(i);F=d0>d1?t[i-1]+(d0-lvF)/(d0-d1)*(t[i]-t[i-1]):t[i];break}
    if(F>C)out.push({s:C,e:F,w:F-C})});
  return out}
function inyPairEnd(t,x,base,q,f){const i0=inyLB(t,q.s),i1=Math.min(x.length-1,inyLB(t,q.e));let ip=i0,pk=0;
  for(let i=i0;i<=i1;i++){const a=Math.abs(x[i]-base);if(a>pk){pk=a;ip=i}}const lv=f*pk;
  for(let i=ip+1;i<x.length;i++){const a=Math.abs(x[i]-base);if(a<=lv){const a0=Math.abs(x[i-1]-base);return a0>a?t[i-1]+(a0-lv)/(a0-a)*(t[i]-t[i-1]):t[i]}}return q.e}
/* une carga y descarga en una inyección */
function inyAgrupa(evs,t,x,base,pairs,opt){
  const sgs=evs.map(e=>e.map(p=>inySign(t,x,base,p)));let cp=0,cn=0;evs.forEach((e,i)=>{if(inyPairOk(e,sgs[i])){if(sgs[i][0]>0)cp++;else cn++}});const cs=cn>cp?-1:1;
  return evs.map((e,k)=>{const sg=sgs[k];if(!pairs&&!inyPairOk(e,sg))return e;const out=[];let i=0;
    while(i<e.length){if(i+1<e.length&&sg[i]===cs&&sg[i+1]!==cs){const p=e[i],q=e[i+1];
        if(opt&&opt.tiFrom==='chargeEnd'){const qe=inyPairEnd(t,x,base,q,opt.endFrac);out.push({s:p.e,e:qe,w:qe-p.e})}else out.push({s:p.s,e:q.e,w:q.e-p.s});i+=2}
      else{out.push(Object.assign({},e[i],{lone:true}));i++}}
    return out})}
/* inyecciones de un canal */
function inyCanal(c,tipo){
  const T=INY_TIPOS[tipo]||INY_TIPOS.em,au=T.auto,t=Float64Array.from(c.x,v=>v*1e6),dt=t.length>1?(t[t.length-1]-t[0])/(t.length-1):1;
  const o={kind:T.kind,polarity:T.pol,gap:au?au.gap:3000,thrFrac:au?au.thrPct/100:0,merge:au?au.merge:Math.max(50,10*dt),minW:au?au.minW:Math.max(30,1.5*dt),spike:au&&au.spike||null};
  const det=inyDetSafe(t,c.y,o),pl=T.kind==='piezo'&&!det.pairs?inyPiezo(t,c.y,det,det.pulses,{start:.9,end:.1}):det.pulses;
  return{det,dt,ev:inyAgrupa(inyEventos(pl,o.gap),t,c.y,det.base,!!det.pairs,au&&au.tiFrom?{tiFrom:au.tiFrom,endFrac:(au.endPct??60)/100}:null)}}
/* media de las inyecciones con el nº de pulsos más frecuente (picoSummary) */
function inyResumen(evs){
  const ok=evs.filter(e=>!e.some(p=>p.lone));if(!ok.length)return null;const fr={};ok.forEach(e=>{fr[e.length]=(fr[e.length]||0)+1});
  let nB=0,b=-1;Object.keys(fr).forEach(k=>{if(fr[k]>b||(fr[k]===b&&+k>nB)){b=fr[k];nB=+k}});
  const sel=ok.filter(e=>e.length===nB),col=j=>sel.map(e=>e[j].w),ix=Array.from({length:nB},(_,j)=>j);
  return{n:nB,count:sel.length,total:evs.length,avg:ix.map(j=>col(j).reduce((a,v)=>a+v,0)/sel.length),min:ix.map(j=>Math.min(...col(j))),max:ix.map(j=>Math.max(...col(j))),sel}}
/* o: {tipo, modo:'canal'|'uno', chs:[índices de canal por cilindro 1..n] (modo canal), ich (modo uno), order, ini (cilindro del 1.er evento), P, obj} */
function inyAnaliza(d,o){
  const order=o.order||[],n=order.length,warn=[];
  if(n<1||n>12||[...new Set(order)].length!==n)return{err:'Revisa el orden de inyección (p. ej. 1-3-4-2).'};
  const C={};
  if(o.modo==='uno'){const c=d.chs[o.ich];if(!c)return{err:'Elige el canal con las inyecciones.'};
    const r=inyCanal(c,o.tipo);if(!r.ev.length)return{err:'No se ven pulsos de inyección en «'+c.n+'»: ¿tipo de inyector o canal equivocado?'};
    const k0=Math.max(0,order.indexOf(+o.ini||order[0]));order.forEach(cy=>C[cy]={ev:[],det:r.det,canal:c.n});
    r.ev.forEach((e,k)=>C[order[(k0+k)%n]].ev.push(e));
    if(r.ev.length<2*n)warn.push('Solo '+r.ev.length+' inyecciones en la captura: con menos de dos ciclos completos, cada cilindro se mide con una inyección o ninguna.')}
  else{for(let cy=1;cy<=n;cy++){const k=o.chs[cy-1],c=d.chs[k];if(k==null||k<0||!c)continue;const r=inyCanal(c,o.tipo);C[cy]={ev:r.ev,det:r.det,canal:c.n}}
    if(!Object.keys(C).length)return{err:'Asigna al menos un canal a un cilindro.'}}
  const R={};
  Object.keys(C).forEach(cy=>{const s=inyResumen(C[cy].ev),q={canal:C[cy].canal,pares:!!C[cy].det.pairs};
    if(!s){q.sin=true;R[cy]=q;return}
    const rol=inyRoles(s.n),v={};rol.forEach((r,j)=>{if(r)v[r]=s.avg[j]});
    Object.assign(q,{n:s.n,count:s.count,total:s.total,rol,avg:s.avg,min:s.min,max:s.max,v,tot:s.avg.reduce((a,b)=>a+b,0)});R[cy]=q});
  const con=Object.keys(R).filter(c=>!R[c].sin&&R[c].v.m!=null);
  if(!con.length)return{err:'No se han podido medir inyecciones: revisa el tipo de inyector y los canales.'};
  const sinM=Object.keys(R).filter(c=>!con.includes(c));if(sinM.length)warn.push('Sin inyecciones medibles en el cilindro '+sinM.join(', ')+'.');
  const nP=[...new Set(con.map(c=>R[c].n))];if(nP.length>1)warn.push('No todos los cilindros tienen el mismo nº de pulsos por inyección ('+con.map(c=>c+': '+R[c].n).join(', ')+'): revisa los canales o el tramo.');
  const poc=con.filter(c=>R[c].count<3);if(poc.length)warn.push('Pocas inyecciones para promediar (cilindro '+poc.map(c=>c+': '+R[c].count).join(', ')+'): captura al menos tres ciclos.');
  const mM=con.reduce((a,c)=>a+R[c].v.m,0)/con.length,P=+o.P||0,obj=+o.obj||0;
  con.forEach(c=>{const q=R[c];q.desv=(q.v.m-mM)/mM*100;if(P)q.Q=q.v.m*P/35000;if(obj)q.corr=12*(q.v.m-obj)/1000});
  if(con.length<n)warn.push('Medidos '+con.length+' de '+n+' cilindros: la media (y la desviación) solo cuenta los medidos.');
  return{R,con:con.map(Number).sort((a,b)=>a-b),mM,P,obj,n,warn,tipo:o.tipo,modo:o.modo}}
function inyMedidas(r){if(!r||r.err)return[];const by=f=>Object.fromEntries(r.con.map(c=>[c,f(r.R[c])]));
  return[mdP('iny_ti_main_us',by(q=>q.v.m)),mdP('iny_ti_total_us',by(q=>q.tot)),mdP('iny_main_desv_pct',by(q=>q.desv)),mdP('iny_main_desv_abs_pct',by(q=>Math.abs(q.desv))),
    mdP('iny_pulsos',by(q=>q.n)),r.P?mdP('iny_caudal_mm3',by(q=>q.Q)):null,r.obj?mdP('iny_corr_abs_mm3',by(q=>q.corr)):null].filter(Boolean)}
/* señal de ejemplo: 4 inyectores electromagnéticos (corriente), pre + main, 800 RPM; el cilindro 3 con el main un 15 % más largo */
function inyDemo(o={}){
  const order=o.order||[1,3,4,2],n=order.length,fs=2e5,dur=.62,L=Math.round(dur*fs),x=new Float64Array(L),Y=order.map(()=>new Float32Array(L)),cyc=.15,largo=o.largo??3,f=o.f??1.15;
  for(let i=0;i<L;i++)x[i]=i/fs-.01;
  const pulso=(y,t0,w)=>{const a=Math.max(0,Math.floor((t0+.01)*fs)),b=Math.min(L,Math.floor((t0+.01+w)*fs));for(let i=a;i<b;i++){const u=(i-a)/fs;y[i]=u<1.2e-4?20*u/1.2e-4:12}};
  for(let k=0;k*cyc/n<dur;k++){const cy=order[k%n],y=Y[cy-1],t0=k*cyc/n+.004,wm=(cy===largo?f:1)*6e-4*(1+.01*Math.sin(k));pulso(y,t0,2.5e-4);pulso(y,t0+1.4e-3,wm)}
  for(let j=0;j<n;j++)for(let i=0;i<L;i++)Y[j][i]+=.03*Math.sin(i*1.7);
  return{name:'ejemplo_inyectores_diesel.csv',chs:Y.map((y,j)=>({n:'Inyector '+(j+1),x,y,u:'A'})),n:L,meta:{}}}
/* ---- tarjeta en la prueba ---- */
const inyUs=v=>v==null?'—':Math.round(v).toLocaleString('es');
function inyCard(key,cv){
  const d=cv.ds[0],r=SK.iny[key],o=SK.inyO[key]||(SK.inyO[key]={tipo:'em',modo:d.chs.length>1?'canal':'uno',map:'cil',ord:eng.order.join('-'),ini:1,ich:0,P:'',obj:''});
  const ord=o.ord.split(/[^0-9]+/).filter(Boolean).map(Number),opt=(v,L)=>L.map(x=>'<option value="'+x[0]+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>').join('');
  let h='<div class="skC"><b class="skH">Equilibrio de inyectores (Ti por cilindro)</b><p class="hint">Método de J.A. Ortúñez (Ortu Automoción): se mide el Ti de cada pulso (piloto, pre, main y post) y se compara el main de cada cilindro con la media. A ralentí estable, la UCE alarga el pulso del inyector que entrega menos.</p>'+
    '<div class="row"><label>Tipo de inyector <select id="kIyT">'+opt(o.tipo,Object.entries(INY_TIPOS).map(([k,v])=>[k,v.n]))+'</select></label>'+
    '<label>Captura <select id="kIyM">'+opt(o.modo,[['canal','Un canal por cilindro'],['uno','Todos en un canal']])+'</select></label>'+
    '<label>Orden de inyección <input id="kIyO" value="'+esc(o.ord)+'" style="width:90px"></label>'+
    (o.modo==='uno'?'<label>Canal <select id="kIyC">'+opt(o.ich,d.chs.map((c,i)=>[i,c.n]))+'</select></label><label title="Cilindro al que pertenece la primera inyección de la captura">1.ª inyección: cilindro <input id="kIyI" type="number" min="1" value="'+o.ini+'" style="width:52px"></label>':
      '<label title="Cómo se conectaron los canales: A = cilindro 1, B = 2… o siguiendo el orden de inyección">Canales en <select id="kIyA">'+opt(o.map,[['cil','orden de cilindros'],['iny','orden de inyección']])+'</select></label>')+
    '</div><div class="row"><label title="Opcional: para estimar el caudal (Q = Ti · P / 35000)">Presión del raíl (bar) <input id="kIyP" type="number" min="0" value="'+esc(o.P)+'" style="width:70px"></label>'+
    '<label title="Opcional: corrección absoluta 12 mm³/ms × (Ti − objetivo)">Ti main objetivo (µs) <input id="kIyB" type="number" min="0" value="'+esc(o.obj)+'" style="width:70px"></label><button class="p" id="kIyGo">Analizar</button></div>';
  if(r&&r.err)h+='<div class="skCk"><div class="skA bad"><b>✗</b><span>'+r.err+'</span></div></div>';
  else if(r){
    const sk=mdSkills(inyMedidas(r),{cilindros:r.n}),mk=mdMarcados(sk,'iny_main_desv_pct'),mk2=mdMarcados(sk,'iny_main_desv_abs_pct');
    h+='<div class="skKv"><div><small>Cilindros medidos</small><b>'+r.con.length+' / '+r.n+'</b></div><div><small>Ti main medio</small><b>'+inyUs(r.mM)+' µs</b></div>'+(r.P?'<div><small>Caudal main medio</small><b>'+(r.mM*r.P/35000).toFixed(1).replace('.',',')+' mm³</b></div>':'')+'<div><small>Tipo</small><b>'+esc(INY_TIPOS[r.tipo].n)+'</b></div></div>';
    h+='<div class="skCk">'+r.warn.map(w=>'<div class="skA warn"><b>!</b><span>'+w+'</span></div>').join('')+'</div>'+mdHallazgosHTML(sk,'Las skills activas no señalan ningún inyector.',null);
    const cols=['p','pre','m','post'].filter(k=>r.con.some(c=>r.R[c].v[k]!=null));
    h+='<div class="skTw" style="margin-top:10px"><table class="skTb"><thead><tr><th>Cilindro</th>'+cols.map(k=>'<th>'+INY_ROL[k]+' (µs)</th>').join('')+'<th>Total (µs)</th><th>Main frente a la media</th>'+(r.P?'<th>Q main (mm³)</th>':'')+(r.obj?'<th>Corr. abs. (mm³)</th>':'')+'<th>Inyecciones</th></tr></thead><tbody>'+
      Object.keys(r.R).map(Number).sort((a,b)=>a-b).map(c=>{const q=r.R[c];if(q.sin||q.v.m==null)return '<tr><td><span class="skCh" style="background:'+crCol(c)+'">'+c+'</span></td><td colspan="'+(cols.length+3+(r.P?1:0)+(r.obj?1:0))+'">Sin inyecciones medibles ('+esc(q.canal)+')</td></tr>';
        const lo=mk.has(String(c))||mk2.has(String(c)),w=Math.min(50,Math.abs(q.desv)*2.5);
        return '<tr><td><span class="skCh" style="background:'+crCol(c)+'">'+c+'</span></td>'+cols.map(k=>'<td>'+inyUs(q.v[k])+'</td>').join('')+'<td>'+inyUs(q.tot)+'</td>'+
          '<td><div class="ckB'+(lo?' lo':'')+'" title="'+(q.desv>=0?'+':'')+q.desv.toFixed(1)+' %"><i style="margin-left:'+(q.desv<0?50-w:50)+'%;width:'+w+'%"></i><span>'+(q.desv>=0?'+':'')+q.desv.toFixed(1).replace('.',',')+' %</span></div></td>'+
          (r.P?'<td>'+q.Q.toFixed(2).replace('.',',')+'</td>':'')+(r.obj?'<td>'+(q.corr>=0?'+':'')+q.corr.toFixed(2).replace('.',',')+'</td>':'')+'<td>'+q.count+(q.total>q.count?' de '+q.total:'')+'</td></tr>'}).join('')+'</tbody></table></div>'+
      '<p class="hint">[Medido] Ti = pulso eléctrico completo, cortado a la mitad del nivel del pulso (piezo en tensión: del 90 % de la carga al 10 %). Caudal y corrección absoluta: estimaciones de la plantilla de Ortu, solo para comparar. Antes de cambiar un inyector: retorno, correcciones en la UCE, compresión y resistencia de la bobina.</p>'}
  return h+'</div>'}
function inyWire(key){
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f},o=SK.inyO[key];if(!o)return;
  const lee=()=>{o.tipo=$('kIyT').value;o.ord=$('kIyO').value;o.P=$('kIyP').value;o.obj=$('kIyB').value;if($('kIyC'))o.ich=+$('kIyC').value;if($('kIyI'))o.ini=+$('kIyI').value||1;if($('kIyA'))o.map=$('kIyA').value};
  const sm=$('kIyM');if(sm)sm.onchange=()=>{lee();o.modo=sm.value;delete SK.iny[key];skTab()};
  on('kIyGo',()=>{lee();const ord=o.ord.split(/[^0-9]+/).filter(Boolean).map(Number),d=SK.csv[key].ds[0];
    const chs=ord.map((_,j)=>o.map==='iny'?ord.indexOf(j+1):j);st('Analizando los inyectores…');
    setTimeout(()=>{try{SK.iny[key]=inyAnaliza(d,{tipo:o.tipo,modo:o.modo,chs,ich:o.ich,order:ord,ini:o.ini,P:o.P,obj:o.obj})}catch(e){SK.iny[key]={err:'No se pudo analizar: '+e.message}}
      st(SK.iny[key].err?SK.iny[key].err:'Análisis de inyectores hecho.');skTab()},20)})}
/* varios archivos (uno por cilindro, como la prueba individual de Ortu): el 1.er canal de cada uno, ordenados por el número del nombre */
async function inyArchivos(fl,key,i){
  const F=[...fl].sort((a,b)=>{const n=f=>+((f.name.match(/(\d+)(?!.*\d)/)||[0,0])[1]);return n(a)-n(b)||a.name.localeCompare(b.name)}),chs=[];
  for(const f of F){st('Leyendo '+f.name+'…');const ds=await readAny(f);if(ds[0]&&ds[0].chs[0])chs.push(Object.assign({},ds[0].chs[0],{n:'Cil. '+(chs.length+1)+' · '+f.name}))}
  if(!chs.length){st('No se ha podido leer ningún archivo.');return}
  SK.csv[key]={multi:true,name:chs.length+' archivos (uno por cilindro)',ds:[{name:chs.length+' archivos',chs,n:chs[0].x.length,meta:{}}],chk:[['ok',chs.length+' archivos: cilindro '+chs.map((c,k)=>(k+1)+' = '+F[k].name).join(', ')]],bad:false};
  [SK.ckp,SK.ckpO,SK.can,SK.canO,SK.iny,SK.inyO].forEach(o=>delete o[key]);SK.inyO[key]={tipo:'em',modo:'canal',map:'cil',ord:eng.order.slice(0,chs.length).length===chs.length?eng.order.join('-'):Array.from({length:chs.length},(_,k)=>k+1).join('-'),ini:1,ich:0,P:'',obj:''};
  st(chs.length+' archivos cargados en el paso '+i+'.');skTab()}
