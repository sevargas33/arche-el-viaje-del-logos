/* ============ DESAFÍOS: cada mecánica es la idea del filósofo hecha manos ============ */
const IZQ={k:'l',h:'←',a:'Izquierda'},DER={k:'r',h:'→',a:'Derecha'},ARR={k:'u',h:'↑',a:'Arriba'},ABA={k:'d',h:'↓',a:'Abajo'};
const esGo=k=>k==='go'||k===' '||k==='Enter',notaL=(e,a,b)=>e<=a?3:e<=b?2:1;
/* partículas de un golpe: astillas, salpicaduras, vapor */
function emisor(E,n=90,suma=false){const q=E.chispas(n,{modo:0,suma}),P=Array(n).fill(null);let i=0;E.cada(dt=>{for(let k=0;k<n;k++){const b=P[k];if(!b){q.pon(k,0,-99,0,0,0,0,0,0);continue}b.t+=dt/b.d;if(b.t>=1){P[k]=null;q.pon(k,0,-99,0,0,0,0,0,0);continue}b.v[1]-=b.g*dt;b.p=vsum(b.p,vesc(b.v,dt));q.pon(k,...b.p,b.r*(b.cr?1+b.t*b.cr:1-b.t*.5),...b.c,b.a*(1-b.t))}});
 return(p,m,{c=[255,255,255],v=1.5,g=3,r=.07,d=.8,a=.9,cr=0,dir=[0,0,0]}={})=>{for(let k=0;k<m;k++){const u=Math.random()*TAU,w=Math.random()*2-1,s=Math.sqrt(1-w*w);P[i++%n]={p:[...p],v:vsum(vesc([Math.cos(u)*s,w,Math.sin(u)*s],v*(.4+Math.random()*.6)),dir),t:0,d:d*(.6+Math.random()*.6),c,g,r:r*(.6+Math.random()*.8),a,cr}}}}

/* ---------------- LA LENTE: fuera del círculo, el relato; dentro, la explicación ---------------- */
const lenteEl=$('#lente'),radioL=()=>Math.min(W*.30,H*.23);
function dibujaLente(){const L=E?.lente;if(!L||!L.modo||L.r<4||L.r>Math.max(W,H)){lenteEl.hidden=true;return}lenteEl.hidden=false;lenteEl.style.width=lenteEl.style.height=(2*L.r).toFixed(1)+'px';lenteEl.style.transform=`translate(${(L.x-L.r).toFixed(1)}px,${(L.y-L.r).toFixed(1)}px)`}
const jLente=(id,t)=>juega({id,t,s:'Recorre la escena con la lente: dentro del círculo se ve la explicación. Hay tres pistas.',b:[{k:'p',t:'Señalar una pista',a:'Señalar una pista'}]},fin=>{
 const L=E.lente={x:W*.5,y:H*.52,r:1,modo:1},P=E.pistas.map(([p,t])=>({p,t,k:0,ya:false}));let dx=L.x,dy=L.y,ar=false,n=0,fuera=0,ay=0;
 const lim=()=>{const R=radioL();dx=clamp(dx,R*.4,W-R*.4);dy=clamp(dy,R*.7,H-R*.4)},va=(x,y,e)=>{dx=x;dy=y-(e?.pointerType==='touch'?radioL()*.8:0);lim()};
 return{baja(x,y,e){ar=true;va(x,y,e)},mueve(x,y,e){if(ar||e.pointerType==='mouse')va(x,y,e)},sube(){ar=false},
  tecla(k){const q=P.find(p=>!p.ya);if(k!=='p'||!q)return;ay++;FX.gota();const m=rotula(q.p,'<i>?</i>','m');anima(3,()=>{}).then(()=>m.quita())},
  paso(dt){const [ex,ey]=ejes();if(ex||ey){dx+=ex*dt*W*.55;dy-=ey*dt*H*.75;lim()}L.r=cerca(L.r,radioL(),7,dt);L.x=cerca(L.x,dx,16,dt);L.y=cerca(L.y,dy,16,dt);dibujaLente();
   for(const q of P){if(q.ya)continue;const s=proyecta(q.p);if(s[2]>0&&hip(s[0]-L.x,s[1]-L.y)<L.r*.74){q.k+=dt;if(q.k>.42){q.ya=true;n++;FX.luz();rotula(q.p,q.t,'pi',{dentro:true});ponMeta(t,n<3?'Sigue buscando.':'Las tres pistas arman una explicación.',n,3)}}else q.k=Math.max(0,q.k-dt*2)}
   if(n===3){fuera+=dt;if(fuera>2.6)fin(Math.max(1,3-ay))}}}});
/* el círculo se cierra (todo mito) o cubre la pantalla (todo logos) */
const abreLente=i=>{const L=E.lente??={x:W*.35,y:H*.5,r:1,modo:1},r0=Math.min(L.r,hip(W,H)),r1=i?hip(W,H)*1.05:0,x0=L.x,y0=L.y,x1=ancho_()?(W-panel.offsetWidth*.8)/2:W/2,y1=ancho_()?H*.5:(H-panel.offsetHeight)/2;L.modo=1;return anima(.9,k=>{L.r=Math.max(.5,lerp(r0,r1,k));L.x=lerp(x0,x1,k);L.y=lerp(y0,y1,k);dibujaLente()})};
async function dosMiradas(nombre,mito,logos,pie=''){for(const q of[...ETQ])q.ver=false;await espera(ok=>{pinta(`<h3>${nombre}</h3><p class="q">Dos maneras de decir por qué</p><div class="mir"><div><h4>Relato mítico</h4><p>${mito}</p><button class="claro" aria-pressed="false">Mirar desde el mito</button></div><div><h4>Explicación racional</h4><p>${logos}</p><button class="claro" aria-pressed="false">Mirar desde el logos</button></div></div>`);const B=[...panel.querySelectorAll('.mir button')];if(SIN3D)B.forEach(b=>b.remove());B.forEach((b,i)=>b.onclick=()=>{FX.clic();B.forEach(x=>x.setAttribute('aria-pressed',x===b));abreLente(i)});siguePie(panel,ok,'Seguir',pie).blur();panel.scrollTop=0;B[0]?.focus({preventScroll:true})});cierra()}

/* ---------------- SAMOS: la grúa ----------------
   cada afirmación es un tambor; hay que elegir su columna y dejarlo caer cuando el péndulo se aquieta */
const jGrua=(grupos,piezas,id,concepto)=>{if(!SIN3D)E.puestas=0;const yP=9.36,L0=1.7,ayuda='Llévalo sobre su columna y suéltalo cuando deje de oscilar.';return juega({id:'grua',t:piezas[0][0],s:ayuda,b:[IZQ,{k:'go',t:'Soltar',h:'Espacio'},DER]},fin=>{
 COLX.forEach((x,i)=>rotula([x,COLY+.02,COLZ+.9],grupos[i],'pi gr'));const A_=FIG['Arquitecta'],Y_=FIG['Tú'],p0=[A_.p,A_.g,Y_.p,Y_.g];A_.p=[-7.5,0,4.3];A_.g=A_.giroT=1.3;Y_.p=[-6.45,0,4.75];Y_.g=Y_.giroT=2.0;A_.mira(()=>E.carro.M.slice(12,15));Y_.mira(()=>E.carro.M.slice(12,15));
 let tx=-6.4,vx=0,a=0,w=0,lar=.7,obj=null,est='pide',t=0,k=0,nint=1,err=0,cai=0,tb=E.tambor(),agar=false,xb=0,yb=COLY,vy=0,gir=0,cual=0,lado=-1,leido=true,ar=null,piso=0;tb.ver=false;
 const bot=s=>{const b=mando.querySelector('[data-k=go]');if(b)b.firstChild.textContent=s},pieza=s=>ponMeta(piezas[k][0],s||ayuda,k,piezas.length);
 const pide=()=>{est='pide';t=0;lado=-lado;agar=false;if(!tb)tb=E.tambor();tb.ver=false};
 const rompe=()=>{polvo(E,[xb,COLY+.1,COLZ+.3],30,1.3);FX.quiebra();cam.tem=.35;cai++;pieza('Ese tambor se rompió. Espera a que la soga se aquiete antes de soltar.');pide()};
 const suelta=()=>{est='cae';const x=tx+Math.sin(a)*lar,y=yP-Math.cos(a)*lar;xb=x+Math.sin(a)*TAMB*.5;yb=y-TAMB;vy=0;gir=a;agar=false;cual=COLX.reduce((m,c,i)=>Math.abs(c-xb)<Math.abs(COLX[m]-xb)?i:m,0);const c=E.obra[cual];piso=Math.abs(xb-COLX[cual])<1.12?(c.llena?COLY+5.3:E.fus+c.n*TAMB):COLY;FX.salto()};
 const cae=()=>{const c=E.obra[cual],d=xb-COLX[cual];yb=piso;if(Math.abs(d)>=1.12){rompe();return}
  if(piezas[k][1]!==cual){nint++;err++;FX.piedra(.7);FX.mal();cam.tem=.2;est='vuelve';t=0;pieza(`No corresponde a «${grupos[cual]}». Lee otra vez qué está afirmando.`);return}
  if(Math.abs(d)>.60){est='rueda';vy=1.6;FX.piedra(.8);return}
  const per=Math.abs(d)<.18;c.n++;c.tam.push(tb);tb.M=M.pon(COLX[cual]+(per?0:d*.4),piso,COLZ,k*1.3,1);anota(`${id}-${k+1}`,concepto,nint);polvo(E,[COLX[cual],piso,COLZ],16,.9);FX.piedra();if(per)FX.luz();if(c.n===3){E.corona(cual);FX.bien()}
  ponMeta(per?'Calce perfecto':'Encaja',piezas[k][2],k+1,piezas.length);k++;E.puestas=k;nint=1;tb=null;leido=false;bot(k<piezas.length?'Siguiente tambor':'Terminar la obra');if(k<piezas.length)pide();else est='fin'};
 const go=()=>{if(est==='fin'){fin(notaL(err+cai,1,4));return}if(!leido){leido=true;FX.clic();pieza();bot('Soltar');return}if(est==='mueve')suelta()};
 return{tecla(q,e){if(esGo(q)||q==='d'){if(e?.type==='keydown'&&document.activeElement?.tagName==='BUTTON'&&q!=='d')return;go()}},
  baja(x,y,e){ar={x,y,m:0,t:e.pointerType};if(e.pointerType!=='mouse')obj=aPlanoZ(x,y,COLZ)?.[0]??null},mueve(x,y,e){if(ar)ar.m=Math.max(ar.m,hip(x-ar.x,y-ar.y));if(ar||e.pointerType==='mouse')obj=aPlanoZ(x,y,COLZ)?.[0]??null},sube(){if(ar&&ar.t==='mouse'&&ar.m<8)go();ar=null},
  paso(dt){t+=dt;const [ex]=ejes();let ax=0;if(ex)obj=null;
   const lib=est==='mueve'||est==='cae'||est==='rueda'||est==='fin';let qx=ex*5;if(!ex&&obj!==null)qx=clamp((clamp(obj,-7,7)-tx)*2.6,-5,5);if(est==='pide')qx=clamp((lado*6.3-tx)*5,-9,9);if(est==='vuelve')qx=clamp((xb-tx)*7,-8,8);
   const v0=vx;vx+=clamp(qx-vx,-(lib?9:26)*dt,(lib?9:26)*dt);tx=clamp(tx+vx*dt,-7,7);if(Math.abs(tx)>=7)vx=0;ax=(vx-v0)/dt;
   for(let i=0;i<4;i++){const h=dt/4;w+=(-(10.5/lar)*Math.sin(a)-(lib?ax/lar:0)*Math.cos(a)-(lib?1.05:7)*w)*h;a+=w*h}a=clamp(a,-1.1,1.1);
   if(est==='pide'){if(t<.55)lar=cerca(lar,.7,9,dt);else if(t<1.15)lar=lerp(.7,yP-COLY-TAMB,FACIL.ambos((t-.55)/.6));else{if(!agar){agar=true;tb.ver=true;FX.piedra(.25)}lar=lerp(yP-COLY-TAMB,L0,FACIL.ambos(clamp((t-1.15)/.8)));if(t>1.95)est='mueve'}}
   if(est==='vuelve'){const f=yP-yb-TAMB;if(t<.7)lar=cerca(lar,f,8,dt);else{if(!agar){agar=true;FX.piedra(.2)}lar=lerp(f,L0,FACIL.ambos(clamp((t-.7)/.7)));if(t>1.4)est='mueve'}}
   if(est==='cae'){vy-=24*dt;yb+=vy*dt;gir=cerca(gir,0,9,dt);if(yb<=piso)cae()}
   if(est==='rueda'){const s=Math.sign(xb-COLX[cual]);vy-=20*dt;yb+=vy*dt;xb+=s*2*dt;gir-=s*3.4*dt;if(yb<COLY)rompe()}
   const p=[tx+Math.sin(a)*lar,yP-Math.cos(a)*lar,COLZ];E.carro.M=M.pon(tx,9.45,COLZ,0,1);E.soga.M=E.estira([tx,yP+.05,COLZ],p);if(tb){if(agar)tb.M=M.cad(M.tras(...p),M.rz(a),M.tras(0,-TAMB,0));else if(est!=='pide')tb.M=M.cad(M.tras(xb,yb+TAMB/2,COLZ),M.rz(gir),M.tras(0,-TAMB/2,0))}},libera(){quitaEtq();[A_.p,A_.g,Y_.p,Y_.g]=p0;A_.giroT=A_.g;Y_.giroT=Y_.g;A_.mira(null);Y_.mira(null)}}})};

/* ---------------- TALES: una gota, tres formas ---------------- */
const FORMA=['hielo','agua','vapor'],DIC=['El hielo no riega: la semilla pide agua.','','El vapor pasa de largo: la semilla pide agua.'];
const jSala=n=>juega({id:null,t:['Primera sala: tres formas','Segunda sala: el peso','Tercera sala: la forma la pone el lugar'][n],s:['Lleva a Gota hasta la semilla. Calor y frío le cambian la forma, no lo que es.','La compuerta está atada a una placa. Solo una de las tres formas tiene peso para hundirla.','Aquí no decides tú: las brasas calientan y la escarcha enfría, un paso cada vez.'][n],b:[IZQ,DER,...(n<2?[{k:'u',t:'Calentar',h:'↑'},{k:'d',t:'Enfriar',h:'↓'}]:[]),{k:'x',t:'Volver al inicio',h:'R'}]},fin=>{
 const Z=E.sala,ch=emisor(E,120),rota=new Set();let [x,y]=Z.ini,vx=0,vy=0,f=1,cam_=0,t=0,cal=0,pes=0,esc=1,fina=0,ab=0,av=0,agu=0;y+=.16;
 const sol=(c,r,q=f)=>{const k=Z.cel(c,r);return k==='#'||k==='='&&q===0||k==='~'&&!rota.has(c+','+r)||k==='D'&&ab<.6},hh=.34,hw=.30;
 const toca_=(x,y,q)=>{for(let c=Math.floor(x-hw);c<=Math.floor(x+hw);c++)for(let r=Math.floor(y-hh+.03);r<=Math.floor(y+hh-.03);r++)if(sol(c,r,q))return true;return false};
 const dice=s=>{if(t<av)return;av=t+2.6;const m=meta.querySelector('span');if(m)m.textContent=s},mun=()=>[Z.X(x-.5),Z.Y(y-.5),.35];
 const cambia=d=>{const q=clamp(f+d,0,2);if(q===f){dice(d>0?'Más caliente que vapor no se puede.':'Más frío que el hielo no se puede.');return}if(toca_(x,y,q)){FX.mal();Z.gota.ap=1.18;dice('Entre los barrotes no cabe un bloque de hielo.');return}f=q;cam_++;vy*=.15;Z.gota.ap=1.35;FX[FORMA[f]==='agua'?'gota':FORMA[f]]();ch(mun(),f===1?14:18,f===0?{c:[214,240,255],v:2.2,g:5,r:.05}:f===2?{c:[240,246,250],v:.9,g:-1.4,r:.14,cr:1.4,a:.5,d:1.1}:{c:[90,190,240],v:1.8,g:7,r:.055})};
 const inicio=()=>{ch(mun(),12,{c:[90,190,240]});[x,y]=Z.ini;y+=.16;vx=vy=0;f=1;FX.gota()};
 return{tecla(k){if(fina)return;if(k==='x'||k==='r'&&0)inicio();if(n<2&&(k==='u'||k==='2'&&f<2&&0))cambia(1);if(n<2&&k==='d')cambia(-1);if(k==='R')inicio()},
  paso(dt){t+=dt;Z.gota.ap=cerca(Z.gota.ap,1,9,dt);
   if(fina){fina+=dt;const k=clamp(fina/.6);esc=1-k;x=cerca(x,Z.meta[0],8,dt);y=cerca(y,Z.meta[1]+.1,8,dt);Z.muestra(x,y,'agua',0,0,t,Math.max(.012,esc));Z.crece(FACIL.sale(clamp((fina-.35)/1.5)));if(fina>2.7)fin(n<2?notaL(cam_,6,11):notaL(t,45,90));return}
   const ex=ejes()[0];vx=cerca(vx,ex*[3.3,3.9,2.9][f],[3.2,13,6][f],dt);let piso=false;
   for(let i=0;i<2;i++){const h=dt/2;if(f===2)vy=cerca(vy,-3.3,4,h);else vy=Math.min(vy+24*h,f?8:10);
    let nx=x+vx*h;if(toca_(nx,y,f)){const s=Math.sign(vx);nx=s>0?Math.floor(nx+hw)-hw-.001:Math.floor(nx-hw)+1+hw+.001;if(toca_(nx,y,f))nx=x;vx=0}x=nx;
    let ny=y+vy*h;if(toca_(x,ny,f)){const s=Math.sign(vy);const g=s>0?Math.floor(ny+hh-.03)-hh+.029:Math.floor(ny-hh+.03)+1+hh-.029;if(s>0){piso=true;if(vy>5){Z.gota.ap=1.22;f===0?FX.piedra(.35):FX.gota()}}ny=toca_(x,g,f)?y:g;vy=0}y=ny}
   const c=Math.floor(x),r=Math.floor(y),bajo=r+1;
   /* el hielo quiebra la losa rajada */
   const q=[Math.floor(x-hw+.08),Math.floor(x+hw-.08)].find(c=>Z.cel(c,bajo)==='~'&&!rota.has(c+','+bajo));if(piso&&f===0&&q!==undefined){pes+=dt;if(pes>.45){pes=0;for(const s of[-1,1])for(let c=q;Z.cel(c,bajo)==='~';c+=s){if(rota.has(c+','+bajo))continue;rota.add(c+','+bajo);Z.losas[c+','+bajo].ver=false;ch([Z.X(c),Z.Y(bajo),.4],14,{c:[214,160,64],v:2.4,g:9,r:.08})}FX.quiebra();cam.tem=.25}}else{pes=0;if(piso&&f===1&&q!==undefined)dice('La losa está rajada, pero el agua no pesa como un bloque.'+(n===2?' Espera en la escarcha.':''))}
   /* la placa */
   if(Z.pl&&c===Z.pl[0]&&r===Z.pl[1]&&piso){if(f===0&&!ab){ab=.01;FX.piedra();Z.placa.M=M.tras(Z.X(Z.pl[0]),Z.Y(Z.pl[1])-.55,0);anima(1,k=>{ab=k;Z.puerta.forEach(o=>o.M=M.tras(...(()=>{const p=[o.x0??=o.M[12],o.y0??=o.M[13]];return[p[0],p[1],-1.9*k]})()))});dice('La placa cedió y la compuerta se abre.')}else if(f===1&&!ab)dice('El agua se escurre sobre la placa sin hundirla.')}
   /* brasas y escarcha */
   const z=Z.nz.find(q=>q[0]===c&&q[1]===r);if(z){cal+=dt;if(cal>.55){cal=-.45;const d=z[2]==='h'?1:-1;if(clamp(f+d,0,2)!==f)cambia(d)}}else cal=0;
   const dm=hip(x-Z.meta[0],y-Z.meta[1]);if(dm<.62){if(f===1){fina=.001;FX.luz()}else dice(DIC[f])}
   if(f===2&&vy===0&&!ex){agu+=dt;if(agu>4&&n<2)dice('El vapor se queda arriba. Enfríalo para bajar.')}else agu=0;
   Z.px=clamp((x-8)/5,-1,1);Z.muestra(x,y,FORMA[f],vx,vy,t,esc)}}});

/* ---------------- ANAXIMANDRO: que ningún contrario se imponga ---------------- */
const ESTAC=[['Invierno',-1,-1,'avanzan lo frío y lo húmedo'],['Primavera',1,-1,'avanzan lo caliente y lo húmedo'],['Verano',1,1,'avanzan lo caliente y lo seco'],['Otoño',-1,1,'avanzan lo frío y lo seco']];
const jCosmos=()=>juega({id:'cosmos',t:'Que ningún contrario se imponga',s:'Empuja la esfera contra la estación que avanza. Mantén el equilibrio 32 segundos.',pal:true,b:TACTIL?[]:[IZQ,ARR,ABA,DER]},fin=>{
 let x=0,y=0,vx=0,vy=0,t=0,ini=2.2,cai=0,fue=0,rx=0,rz=0,ar=null,es=-1,f0=0;const D=E.dis;for(const [a,c,n] of[[-4.0,0,'Frío'],[4.0,0,'Caliente'],[0,-4.0,'Seco'],[0,3.9,'Húmedo']])rotula([a,.15,c],n,'n gr',{centro:true});
 return{ver:()=>[x,y,vx,vy,t,cai],baja(x,y){ar=[x,y]},mueve(x,y){if(ar)ar=[x,y]},sube(){ar=null},
  paso(dt){if(fue>0){fue-=dt;x+=vx*dt*1.6;y+=vy*dt*1.6;f0+=dt*dt*0;D.pon(x,y,rx,rz,0);if(fue<=0){x=y=vx=vy=0;ini=1.4;t=Math.max(0,t-6)}return}
   if(ini>0)ini-=dt;else t+=dt;const i=Math.floor(t/5.3)%4,s=ESTAC[i],m=t/5.3%1,ex=m>.72;if(i*2+(ex?1:0)!==es){if(es>=0)FX.brisa();es=i*2+(ex?1:0);if(!ex)FX.tambor(.6)}
   const f=ini>0?0:(.34+t*.012)*Math.pow(.78,Math.max(0,cai-1))*(.7+.5*Math.sin(t*1.7))*.82*(ex?1.42:1);let [jx,jy]=ejes();if(ar&&!palanca.on){const q=proyecta([x*2.72,.3,-y*2.72]),u=(ar[0]-q[0])/110,v=(q[1]-ar[1])/110,l=Math.max(1,hip(u,v));jx=u/l;jy=v/l}
   vx+=(s[1]*f+jx*1.5-vx*1.3)*dt;vy+=(s[2]*f+jy*1.5-vy*1.3)*dt;x+=vx*dt;y+=vy*dt;rz=cerca(rz,-x*.17-s[1]*f*.05,5,dt);rx=cerca(rx,-y*.17-s[2]*f*.05,5,dt);D.pon(x,y,rx,rz,0);
   ponMeta_(ini>0&&!cai?null:`${s[0]}: ${s[3]}${ex?' con exceso':''}`,Math.floor(t/4));
   if(hip(x,y)>1){cai++;fue=1.1;es=-1;const l=hip(vx,vy)||1;vx=vx/l*1.4;vy=vy/l*1.4;FX.mal();FX.piedra(.6);cam.tem=.3;const q=Math.abs(x)>Math.abs(y)?(x>0?'Lo caliente':'Lo frío'):(y>0?'Lo seco':'Lo húmedo');ponMeta('Que ningún contrario se imponga',`${q} se impuso. El tiempo lo hará retroceder.`,Math.floor(Math.max(0,t-6)/4),8);ult_=''}
   if(t>=32)fin(notaL(cai,0,2))}}});
let ult_='';const ponMeta_=(s,n)=>{if(s===null)return;const k=s+n;if(k===ult_)return;ult_=k;ponMeta('Que ningún contrario se imponga',s,n,8)};

/* ---------------- ANAXÍMENES: el aire se espesa y se afina ---------------- */
const ESTADO=['Fuego','Aire','Viento','Nube','Agua','Tierra','Piedra'],ALTA=[5.0,4.3,3.0,5.2,4.4,1.7,1.1];
const OBRAS=[{x:-8.2,r:2.4,m:2,t:'La nave no avanza',s:'Su vela cuelga. ¿Qué forma del aire necesita?',q:{1:'Aire quieto: está, pero no empuja.',3:'Una nube da sombra, no impulso.',4:'Eso la moja, no la mueve.'}},
 {x:4.4,r:1.7,m:4,t:'El huerto está seco',s:'¿Qué forma del aire le devuelve la vida?',q:{3:'La nube promete, pero todavía no llueve.',2:'El viento lo seca más.',5:'Tierra sobre tierra: no era eso.'}},
 {x:-3.5,r:1.5,m:6,t:'Las olas castigan el bote',s:'¿Qué forma del aire puede detenerlas?',q:{5:'La tierra se deshace con la primera ola.',4:'Agua contra agua: no la detiene.'}},
 {x:9.6,r:1.5,m:0,t:'Anochece y el faro está apagado',s:'¿Qué forma del aire alumbra?',q:{1:'El aire solo no alumbra. Afínalo más.',2:'El viento apaga, no enciende.'}}];
const formaA=(s,q,t)=>{const [a,b,c,d,e]=q;switch(s){
 case 0:{const k=(d+t*(.8+b*.5))%1;return[Math.cos(a)*.62*(1-k)*e+Math.sin(t*5+a)*.07,-.75+k*2.1,Math.sin(a)*.3*(1-k),.24*(1-k)+.05,255,196-110*k,84-50*k,.62*(1-k)]}
 case 1:return[Math.cos(a+t*.25)*2.0*e,(b-.5)*2.2*e+Math.sin(t*.7+a)*.16,(c-.5)*1.2,.045+.03*d,236,245,255,.62];
 case 2:{const k=(d+t*(.9+.5*b))%1;return[(.5-k)*5.4,(b-.5)*1.8+Math.sin(k*9+a)*.17,(c-.5)*1.2,.065,242,249,255,.85*Math.sin(k*Math.PI)]}
 case 3:return[Math.cos(a)*1.4*e,(b-.45)*.95*e+.16*Math.cos(a*2),(c-.5)*1.0,.34+.20*d,250,250,253,.36];
 case 4:{const k=(d+t*(1.0+b*.4))%1;return[Math.cos(a)*1.2*e,.8-k*4.9,(b-.5)*1.5,.055+.03*b,128,204,244,.95*Math.min(1,(1-k)*6)]}
 case 5:return[Math.cos(a)*.66*e,(b-.5)*.95*e,Math.sin(a)*.5*e,.17+.10*d,146,100,60,.85];
 default:return[Math.cos(a)*.5*e,(b-.5)*.6*e,Math.sin(a)*.35*e,.14,158,160,166,.22]}};
const jAire=()=>juega({id:'aire',t:OBRAS[0].t,s:OBRAS[0].s,b:[IZQ,{k:'u',t:'Rarificar',h:'↑'},{k:'d',t:'Condensar',h:'↓'},DER]},fin=>{
 const z=azar(12),Q=Array.from({length:230},()=>[z()*TAU,z(),z(),z(),Math.cbrt(z())]),A=E.chispas(230,{modo:0,suma:false}),F=E.chispas(60,{modo:0,suma:true}),pm=new Malla();pm.de('roca',{brillo:50});pm.roca(0,0,0,.62,4,'#8d9198',{sy:.8});const pi=E.pon(pm);pi.ver=false;
 let x=.5,y=5,d=1,obj=null,ar=false,k=0,pr=0,mal=0,err=0,fi=0,ui=-1,av=0,t=0,vis=1,pie=0;
 const pon=(s,forzar)=>{const o=OBRAS[k];if(!o)return;ponMeta(o.t,s||o.s,k,4);const e=document.createElement('div');e.className='esc';e.innerHTML=ESTADO.map((n,i)=>`<i class="${i===Math.round(d)?'on':''}">${n}</i>`).join('');meta.append(e);ui=Math.round(d)};pon();
 const hecho=()=>{const i=k;FX.bien();if(i===0){const n=E.nave,x0=n.x,z0=n.z;FX.brisa();anima(9,q=>{n.x=x0-26*q;n.z=z0-16*q;n.g=.12+.35*Math.min(1,q*3)},'entra')}if(i===2){anima(1.4,q=>E.golpe=1-q);const b=E.bote;b.k=2.6;anima(1.6,q=>b.k=2.6*(1-q)+.7*q)}if(i===3)FX.fuego();k++;pr=0;mal=0;if(k===3)luzA(TARDE,4);if(k<4)anima(1.1,()=>{}).then(()=>pon());else ponMeta('Todo eso era aire','Más denso o más sutil, pero aire.',4,4)};
 return{baja(x_,y_){ar=true;obj=aPlanoZ(x_,y_,1.5)?.[0]??null},mueve(x_,y_,e){if(ar||e.pointerType==='mouse')obj=aPlanoZ(x_,y_,1.5)?.[0]??null},sube(){ar=false},rueda(v){d=clamp(d+v*.0035,0,6)},
  paso(dt){t+=dt;if(k>=4){fi+=dt;if(fi>3.4)fin(notaL(err,1,4))}
   const ex=(puls.has('r')?1:0)-(puls.has('l')?1:0),dd=(puls.has('d')?1:0)-(puls.has('u')?1:0);if(ex){obj=null;x+=ex*6.4*dt}else if(obj!==null)x+=clamp((obj-x)*4,-7.5,7.5)*dt;x=clamp(x,-10.4,11);if(dd)d=clamp(d+dd*1.75*dt,0,6);else d+=clamp(1-d,-.10,.10)*dt;
   const b=Math.floor(Math.min(5.999,d)),u=suave(.15,.85,d-b),g=Math.max(hCab(x,1.5),-.5);y=cerca(y,g+lerp(ALTA[b],ALTA[b+1],u),5,dt);E.pn=clamp(x/9,-1,1);
   for(let i=0;i<230;i++){const p=formaA(b,Q[i],t),q=formaA(b+1,Q[i],t),r=p.map((v,j)=>lerp(v,q[j],u));A.pon(i,x+r[0],Math.max(g-.1,y+r[1]),1.5+r[2],r[3],r[4],r[5],r[6],r[7])}
   const cal=suave(.9,.15,d);for(let i=0;i<60;i++){const p=formaA(0,Q[i],t*1.2);F.pon(i,x+p[0],y+p[1],1.5+p[2],p[3]*1.5,255,150,54,p[7]*cal*1.2)}
   const ks=suave(5.35,5.95,d);pi.ver=ks>.02;pi.M=M.cad(M.tras(x,y,1.5),M.ry(t*.25),M.esc(Math.max(.01,ks)));
   const e=Math.round(d);if(e!==ui&&k<4){ui=e;meta.querySelectorAll('.esc i').forEach((n,i)=>n.className=i===e?'on':'');[FX.fuego,FX.brisa,FX.brisa,FX.vapor,FX.gota,()=>FX.piedra(.25),()=>FX.piedra(.5)][e]()}
   const o=OBRAS[k];if(!o)return;const en=Math.abs(x-o.x)<o.r;if(en&&e===o.m){mal=0;pr=Math.min(1,pr+dt/1.9);if(k===1)E.brotes.forEach((q,i)=>q.crece(FACIL.sale(clamp(pr*3-i))));if(k===2){E.piedras.forEach((q,i)=>q.cae(FACIL.entra(clamp(pr*7-i))));const n=Math.floor(pr*7);if(n>pie){pie=n;FX.piedra(.6);cam.tem=.12}}if(k===3){E.fu.ver=true;E.fu.e=1.9*pr}if(pr>=1)hecho()}
   else{if(k===3&&E.fu.ver){pr=Math.max(0,pr-dt*.3);E.fu.e=1.9*pr}if(en&&t>av){mal+=dt;if(mal>1.8){mal=0;av=t+2.5;if(e!==1)err++;pon(o.q[e]||(e<o.m?'Todavía es muy sutil: condensa.':'Está demasiado denso: rarifica.'))}}else mal=Math.max(0,mal-dt)}}}});

/* ---------------- HERÁCLITO: cruzar al compás del río ---------------- */
const jRio=ida=>juega({id:null,t:ida?'Cruza al compás del río':'El mismo río, por segunda vez',s:ida?'Las piedras asoman y se hunden al ritmo del tambor. Salta cuando la próxima esté arriba.':'La corriente cambió y el compás también. Vuelve a mirar antes de saltar.',b:[{...IZQ,a:'Saltar adelante, a la izquierda'},{...ARR,a:'Saltar adelante'},{...DER,a:'Saltar adelante, a la derecha'}]},fin=>{
 const f=FIG['Tú'],BE=1.15,di=ida?1:-1,g=ida?Math.PI:0,z0=ida?6.95:-6.95,C0=ida?3:1,fila=R=>ida?R:FILAS-1-R,X=C=>PXs(C),fas=(k,R,C)=>(((k+R+di*C)%4)+4)%4,pas=(R,C)=>E.pas[fila(R)*5+C];
 let R=-1,C=C0,t=0,be=-1,sal=null,cai=0,hun=0,listo=false,gana=0;const he=FIG['Heráclito'];if(he)he.p=ida?[-3.4,hRio(-3.4,7.9),7.9]:[3.5,hRio(3.5,-7.8),-7.8];f.mira(null);f.gesto('reposo');anda(f,X(C0),z0,{v:2.6,g,suelo:hRio}).then(()=>{listo=true;f.p[1]=hRio(f.p[0],f.p[2])});
 dire.sigue=dt=>{const v=ancho_()?0:1.4,x=f.p[0],z=f.p[2],p=[x*.55,3.2+v*.7,z+di*(5.6+v)],m=[x*.5,-.15,z-di*3.8],q=dt?1-Math.exp(-dt*3.4):1;cam.p=vmez(cam.p,p,q);cam.m=vmez(cam.m,m,q);cam.fov=lerp(cam.fov,ancho_()?.80:1.0,q);cam.giro=0;cam.enf=[7,12,.5,.85];E.foco=m;E.amb.somR=21};
 const salta=dc=>{if(!listo||sal||hun||gana)return;const nc=C+dc*di,nr=R+1;if(nr>=FILAS){const x=X(C)+dc*di*.6;let z=-z0;while(hRio(x,z)<.14&&Math.abs(z)<8.6)z-=di*.08;/* la orilla es irregular: se cae en tierra firme */sal={t:0,a:[...f.p],b:[x,hRio(x,z),z],fin:true};R=nr}else{if(nc<0||nc>=COLS){FX.clic();return}sal={t:0,a:[...f.p],b:[X(nc),0,PZ(fila(nr))],R:nr,C:nc}}f.giroT=Math.atan2(sal.b[0]-f.p[0],sal.b[2]-f.p[2]);FX.salto()};
 const cae=()=>{hun=1.25;cai++;FX.chapuzon();E.salpica(f.p[0],f.p[2],1.7);ponMeta(ida?'Cruza al compás del río':'El mismo río, por segunda vez',cai<2?'El río no espera. Escucha el tambor y salta justo cuando la piedra asoma.':'Las piedras que brillan estarán arriba cuando llegues.')};
 return{ver:()=>({R,C,t,BE,fas,libre:listo&&!sal&&!hun&&!gana,di}),tecla(k){if(k==='l')salta(-1);if(k==='r')salta(1);if(k==='u'||esGo(k)&&document.activeElement?.tagName!=='BUTTON')salta(0)},baja(x){const q=proyecta(f.p),d=x-q[0];salta(Math.abs(d)<W*.09?0:d<0?-1:1)},
  paso(dt){t+=dt;const k=Math.floor(t/BE),fr=t/BE-k;if(k!==be){be=k;FX.tambor(k%4===0?.8:.45,k%2);if(k%4===0)FX.gota()}
   for(let r=0;r<FILAS;r++)for(let c=0;c<COLS;c++){const s=pas(r,c),p=fas(k,r,c),on=p<2;s.y=cerca(s.y,on?-.38:-1.7,on?11:7,dt);const te=p===1&&fr>.55?Math.sin(t*46)*.03:0;s.o.M=M.pon(s.x+te,s.y,s.z,s.g,1);let br=0;if(cai>=2&&!sal&&!hun&&r===R+1&&Math.abs(c-C)<2){const u=(t+.42)/BE,ku=Math.floor(u),q=fas(ku,r,c);if(q===0||q===1&&u-ku<.55)br=.16+.05*Math.sin(t*9)}s.o.ext[1]=cerca(s.o.ext[1],br,10,dt)}
   if(hun>0){hun-=dt;f.p[1]-=dt*3;f.visible=f.p[1]>-1.2;if(hun<=0){R=-1;C=C0;f.p=[X(C0),hRio(X(C0),z0),z0];f.g=f.giroT=g;f.visible=true;f.salto=0}return}
   if(sal){sal.t+=dt/.42;const q=Math.min(1,sal.t),b=sal.b;if(!sal.fin)b[1]=pas(sal.R,sal.C).y+.34;f.p=[lerp(sal.a[0],b[0],q),lerp(sal.a[1],b[1],q)+Math.sin(q*Math.PI)*.95,lerp(sal.a[2],b[2],q)];f.salto=Math.sin(q*Math.PI);if(q>=1){f.salto=0;if(sal.fin){gana=.01;FX.paso();f.gesto('alza',1.6).animo('rie');f.p[1]=hRio(f.p[0],f.p[2])}else{R=sal.R;C=sal.C;E.salpica(b[0],b[2],.35);if(fas(k,R,C)>=2){sal=null;cae();return}FX.paso()}sal=null}}
   else if(gana){gana+=dt;if(gana>1.7)fin(notaL(cai,0,2))}
   else if(R>=0){const s=pas(R,C);f.p=[s.x,s.y+.34,s.z];if(fas(k,R,C)>=2)cae()}},libera(){f.visible=true;f.salto=0;f.vel=0}}});

/* ---------------- DEMÓCRITO: doce átomos y el vacío ---------------- */
const marco7=(w,h)=>{const m=new Malla();m.de('bronce',{brillo:190,luz:30});const x=w/2,y=h/2;for(const [a,b] of[[[-x,-y],[x,-y]],[[x,-y],[x,y]],[[x,y],[-x,y]],[[-x,y],[-x,-y]]])m.tubo([[...a,0],[...b,0]],.013,7,'#e0b050');for(const a of[-x,x])for(const b of[-y,y])m.bola(a,b,0,.03,'#f3cf6a',{n:7});return m};
const jAtomos=()=>juega({id:'atomos',t:'Un bloque lleno',s:'Doce átomos y ningún hueco. Toma uno e intenta moverlo.',b:[IZQ,ARR,ABA,DER,{k:'go',t:'Tomar',h:'Espacio'}]},fin=>{
 const B=E.at,NOM=['un árbol','el fuego','un ave'],DI=['El árbol no salió de la nada: doce átomos se ordenaron.','Se quemó el árbol, no los átomos. Son los mismos doce.','Ni uno más, ni uno menos. Cambió el orden y ahora vuela.'],m1=E.pon(marco7(PASO7*3.12,PASO7*4.12),{x:0,y:Y7(2.5),z:Z7}),m2=E.pon(marco7(PASO7*7.1,PASO7*7.1),{x:0,y:Y7(3),z:Z7});m2.ver=false;
 const cu=new Malla();cu.de('liso',{luz:230});cu.tubo(Array.from({length:33},(_,i)=>[Math.cos(i/32*TAU)*.145,Math.sin(i/32*TAU)*.145,0]),.009,5,'#ffffff',{tapa:false});const co=E.pon(cu,{som:false});co.ver=false;const ru=E.chispas(40,{modo:0,suma:true});
 let voló=false,fase=0,fg=0,sel=-1,mov=0,inten=0,te=null,cur=[3,2],ar=null,t=0,ocup=true;const en=(c,r)=>B.findIndex(a=>a.c===c&&a.r===r),dentro=(c,r)=>fase?c>=0&&c<7&&r>=0&&r<7:c>=2&&c<=4&&r>=1&&r<=4;
 B.forEach((a,i)=>{a.c=2+i%3;a.r=1+(i/3|0);a.cam=null;const p0=[...a.p],e0=a.esc,q=[X7(a.c),Y7(a.r),Z7];anima(.7+i*.05,k=>{a.p=vsum(vmez(p0,q,k),[0,Math.sin(k*Math.PI)*.25,0]);a.esc=lerp(e0,1,k)}).then(()=>{if(i===11)ocup=false})});FX.luz();const yo=FIG['Tú'],de=FIG['Demócrito'];anda(yo,1.36,.90,{v:2,g:-2.3});anda(de,-1.72,-.75,{v:1.6,g:.9});for(const q of[yo,de])q.mira(()=>[0,1.8,Z7]);
 const bot=s=>{const b=mando.querySelector('[data-k=go]');if(b)b.firstChild.textContent=s},pone=s=>ponMeta(`Forma ${NOM[fg]}`,s||`Movimientos: ${mov}. Átomos creados: 0. Destruidos: 0.`,fg,3);
 /* solo hay camino si hay vacío */
 const ruta=(i,c,r)=>{const a=B[i],v=new Map([[a.c+a.r*7,null]]),q=[[a.c,a.r]];while(q.length){const [x,y]=q.shift();if(x===c&&y===r){const o=[];let k=x+y*7;while(k!==null){o.unshift([k%7,k/7|0]);k=v.get(k)}return o}for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,k=X+Y*7;if(!dentro(X,Y)||v.has(k)||en(X,Y)>=0)continue;v.set(k,x+y*7);q.push([X,Y])}}return null};
 const elegir=i=>{B.forEach(a=>a.sel=false);sel=i;if(i>=0){B[i].sel=true;FX.gota()}bot(i>=0?'Soltar':'Tomar')};
 const abre=async()=>{ocup=true;elegir(-1);ponMeta('Hace falta el vacío','Donde todo está lleno, nada se mueve. Abrámosle espacio.');FX.luz();m2.ver=true;await anima(1.2,k=>{E.ab=k;m2.M=M.cad(M.tras(0,lerp(Y7(2.5),Y7(3),k),Z7),M.esc(lerp(.46,1,k),lerp(.6,1,k),1));m1.M=M.cad(M.tras(0,Y7(2.5),Z7),M.esc(1+k*1.2));m1.dis=k});m1.ver=false;fase=1;E.huecos[0].ver=true;await pausa(.9);ocup=false;pone('Lleva los átomos a los círculos. Solo pasan por donde hay vacío.')};
 const intenta=(c,r)=>{const a=B[sel];if(!a)return;if(a.c===c&&a.r===r)return;if(!fase){inten++;FX.mal();te={a,t:.4};ponMeta('Un bloque lleno',inten<2?'No hay adónde ir: cada lugar ya está ocupado. Prueba con otro.':'Lleno por todas partes.');elegir(-1);if(inten>=2){ocup=true;anima(1,()=>{}).then(abre)}return}
  if(!dentro(c,r))return;const o=en(c,r);if(o>=0){elegir(o);return}const u=ruta(sel,c,r);if(!u){FX.mal();te={a,t:.4};pone('No hay un camino vacío hasta ahí.');return}a.cam=u;a.k=0;a.c=c;a.r=r;mov++;FX.brisa();elegir(-1);pone()};
 const celda=(x,y)=>{const q=aPlanoZ(x,y,Z7);if(!q)return null;return[Math.round(q[0]/PASO7+3),Math.round(3-(q[1]-1.80)/PASO7)]};
 const vive=async()=>{ocup=true;const i=fg;E.huecos[i].ver=false;FX.bien();E.agita=1;ponMeta(NOM[i][0].toUpperCase()+NOM[i].slice(1),DI[i],i+1,3);const e=k=>B.forEach(a=>a.esc=lerp(1,.38,k));
  if(i===0){await anima(1.5,k=>{E.arbol(FACIL.sale(k));e(k)},'lin');await pausa(2.4);FX.fuego();await anima(.7,k=>{E.arbol(1-k);e(1-k)})}
  if(i===1){FX.fuego();await anima(1.0,k=>{E.llama(k);e(k)});await pausa(2.6);await anima(.7,k=>{E.llama(1-k);e(1-k)})}
  if(i===2){const c=[0,Y7(2.6),Z7+.05];await anima(.8,k=>{E.ave([c[0],c[1]+Math.sin(k*3)*.04,c[2]],0,0,k*.95,Math.sin(k*20)*.6);B.forEach(a=>a.esc=lerp(1,.01,k))});FX.brisa();const P=curva([c,[.55,2.25,1.0],[1.2,2.55,.2],[.2,2.75,-1.6],[-2.0,2.80,-.9],[-4.3,2.84,-.05],[-8,3.6,.4]],120);await anima(5,(_,q)=>{const n=Math.min(P.length-2,q*(P.length-1)|0),p=P[n],d=vres(P[n+1],p);E.ave(p,Math.atan2(d[0],d[2]),clamp(d[1]*6,-.5,.6),.95-.25*q,Math.sin(q*95)*.75)},'lin');E.ave([0,-9,0],0,0,0,0);voló=true;fin(notaL(mov,18,27));return}
  fg++;E.huecos[fg].ver=true;ocup=false;pone()};
 return{tecla(k,ev){if(ocup)return;const d={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[k];if(d){co.ver=true;const [c,r]=[cur[0]+d[0],cur[1]+d[1]];if(dentro(c,r)){cur=[c,r];FX.clic()}else if(!fase&&sel>=0)intenta(c,r)}else if(esGo(k)){if(ev?.type==='keydown'&&document.activeElement?.tagName==='BUTTON')return;co.ver=true;if(sel<0){const i=en(...cur);if(i>=0)elegir(i)}else intenta(...cur)}},
  baja(x,y){if(ocup)return;co.ver=false;const c=celda(x,y);if(!c)return;const i=en(...c);ar={c,i,s:sel};if(i>=0&&sel<0)elegir(i);if(dentro(...c))cur=c},
  sube(x,y){if(!ar||ocup){ar=null;return}const c=celda(x,y),m=c&&(c[0]!==ar.c[0]||c[1]!==ar.c[1]);if(sel>=0&&c&&(m||ar.s>=0)){if(!m&&ar.i===sel)elegir(-1);else intenta(...c)}ar=null},
  paso(dt){t+=dt;co.M=M.cad(M.tras(X7(cur[0]),Y7(cur[1]),Z7+.02),M.esc(1+.04*Math.sin(t*6)));let q=true;
   for(const a of B){if(a.cam){q=false;a.k+=dt*9;const n=a.cam.length-1,i=Math.min(n-1,a.k|0),u=Math.min(1,a.k-i),[c0,r0]=a.cam[i],[c1,r1]=a.cam[i+1];a.p=[X7(lerp(c0,c1,u)),Y7(lerp(r0,r1,u)),Z7];if(a.k>=n){a.cam=null;a.p=[X7(a.c),Y7(a.r),Z7];FX.piedra(.12)}}else if(!ocup)a.p=[X7(a.c)+(te?.a===a?Math.sin(te.t*60)*.03:0),Y7(a.r),Z7+(a.sel?.06:0)]}
   if(te){te.t-=dt;if(te.t<=0)te=null}for(let i=0;i<40;i++){const a=B[i%12],k=(t*.5+i*.13)%1;ru.pon(i,a.p[0]+Math.cos(i*2.4+t)*.17*k,a.p[1]+Math.sin(i*2.4+t)*.17*k,a.p[2],.012,255,220,150,a.sel?.8*(1-k):0)}
   if(fase&&!ocup&&q&&celdas7(fg).every(([c,r])=>en(c,r)>=0))vive()},libera(){/* los marcos se van; si no hubo ave, los átomos vuelven a la mesa */E.huecos.forEach(h=>h.ver=false);m1.ver=m2.ver=co.ver=false;for(let i=0;i<40;i++)ru.pon(i,0,-9,0,0,0,0,0,0);if(!voló){E.arbol(0);E.llama(0)}B.forEach(a=>{a.sel=false;if(voló){a.o.ver=false;return}const p0=[...a.p],e0=a.esc;anima(.9,k=>{a.p=vsum(vmez(p0,a.mesa,k),[0,Math.sin(k*Math.PI)*.2,0]);a.esc=lerp(e0,.62,k)})})}}});
