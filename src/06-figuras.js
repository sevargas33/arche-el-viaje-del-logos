/* ============ FIGURAS: esqueleto, gestos, mirada y rostro ============ */
/* --- taller: varios hilos esculpen a la vez; si no se puede, se esculpe aquí mismo --- */
const TALLER=(()=>{const src=$('#puro')?.textContent,esp={},hilos=[];let id=0,k=0;
 if(src)try{const u=URL.createObjectURL(new Blob([src+`\nonmessage=e=>{const {id,t,o,f}=e.data,r=t==='c'?datosCabeza(o,f):datosCuerpo(o,f);postMessage({id,r},[r.p,r.n,r.c,r.m,r.b,r.w,r.i].map(a=>a.buffer))}`],{type:'text/javascript'}));
  for(let i=0;i<clamp((navigator.hardwareConcurrency||2)-1,1,4);i++){const w=new Worker(u);w.onmessage=e=>{esp[e.data.id]?.(e.data.r);delete esp[e.data.id]};w.onerror=()=>{hilos.length=0;for(const q in esp){esp[q](null);delete esp[q]}};hilos.push(w)}}catch{}
 return Object.assign((t,o,f)=>hilos.length?new Promise(ok=>{esp[++id]=ok;hilos[k++%hilos.length].postMessage({id,t,o,f})}):Promise.resolve(null),{hay:()=>hilos.length>0})})();
const enCurso={};
const sube1=(kk,d)=>{const g=subeMalla(d);g.hb=d.hb;return ALMACEN[kk]=g};
const mallaCabeza=(o,f=1)=>{const k=claveC(o,f);return ALMACEN[k]||sube1(k,datosCabeza(o,f))}, mallaCuerpo=(o,f=1)=>{const k=claveK(o,f);return ALMACEN[k]||sube1(k,datosCuerpo(o,f))};
/* prepara las figuras de una lista: primero los niveles livianos, que bastan para abrir la escena; el fino llega después y se cambia solo */
const pideMalla=(t,q,f)=>{const k=(t==='c'?claveC:claveK)(q,f);return ALMACEN[k]?0:enCurso[k]??=TALLER(t,q,f).then(d=>{if(!ALMACEN[k])sube1(k,d||(t==='c'?datosCabeza(q,f):datosCuerpo(q,f)));delete enCurso[k]})};
function preparaFiguras(L){const p=(o,f)=>[pideMalla('k',o.cuerpo||{},f),pideMalla('c',o.cabeza||{},f)],a=Promise.all(L.flatMap(o=>[...p(o,-1),...p(o,0)])),fi=L.filter(o=>o.fino!==0);if(E)E.finas=Promise.all([...fi.map(o=>pideMalla('c',o.cabeza||{},FINO)),...fi.map(o=>pideMalla('k',o.cuerpo||{},FINO))]);return a}
/* va esculpiendo desde antes a quienes vienen; solo si hay hilos, para no trabar la pantalla */
const adelanta=L=>{if(TALLER.hay())for(const f of[-1,0])for(const k of L){const o=ELENCO[k];pideMalla('k',o.cuerpo||{},f);pideMalla('c',o.cabeza||{},f)}};
/* niveles de una figura, del fino al lejano */
/* de cerca, y si el equipo lo permite, una escultura más fina todavía */
const FINO=(navigator.hardwareConcurrency||4)>5&&niv>0?2:1,nivelesDe=o=>[FINO,0,-1].map(f=>[claveK(o.cuerpo||{},f),claveC(o.cabeza||{},f)]);
/* ---------- gestos: manos en coordenadas del pecho; palma y dedos dan la orientación ---------- */
const GESTO={
 reposo:{D:{m:[-.245,.885,.055]},I:{m:[.245,.885,.055]}},
 atento:{D:{m:[-.13,1.02,.20],p:[.6,0,-.8],d:[.8,-.1,.5]},I:{m:[.12,1.00,.21],p:[-.6,0,-.8],d:[-.8,-.1,.5]}},
 ofrece:{D:{m:[-.23,1.10,.35],p:[.15,1,-.1],d:[-.1,.12,1]},I:{m:[.235,.90,.07]}},
 abre:{D:{m:[-.37,1.12,.27],p:[.25,.95,.15],d:[-.55,.1,.85]},I:{m:[.37,1.10,.27],p:[-.25,.95,.15],d:[.55,.1,.85]}},
 arriba:{D:{m:[-.21,1.50,.27],p:[.35,0,-.9],d:[0,1,.12],h:2},I:{m:[.22,.95,.12]}},
 indica:{D:{m:[-.15,1.30,.47],p:[0,-1,0],d:[.1,-.05,1],h:2},I:{m:[.235,.90,.07]}},
 piensa:{D:{m:[-.045,1.395,.205],p:[.2,.3,-.9],d:[.35,.9,-.15],h:1},I:{m:[-.06,1.10,.215],p:[0,.3,-1],d:[-1,.05,.1]}},
 pecho:{D:{m:[-.05,1.245,.185],p:[.1,.05,-1],d:[.93,.28,0]},I:{m:[.235,.90,.07]}},
 cuenta:{D:{m:[-.075,1.20,.315],p:[.4,-.5,-.6],d:[.85,.1,.4],h:2},I:{m:[.095,1.165,.31],p:[-.3,.9,-.2],d:[-.45,.1,.9]}},
 niega:{D:{m:[-.25,1.28,.37],p:[.1,.1,1],d:[-.05,1,.05]},I:{m:[.22,.94,.11]}},
 cruza:{D:{m:[.09,1.13,.215],p:[0,.1,-1],d:[1,.15,.05]},I:{m:[-.10,1.09,.235],p:[0,.1,-1],d:[-1,.12,.05],h:1}},
 lejos:{D:{m:[-.42,1.36,.34],p:[.1,-1,.1],d:[-.6,.15,.8]},I:{m:[.235,.90,.07]}},
 alza:{D:{m:[-.32,1.62,.17],p:[.3,.2,.9],d:[-.12,1,.1]},I:{m:[.32,1.60,.17],p:[-.3,.2,.9],d:[.12,1,.1]}},
 lee:{D:{m:[-.165,1.10,.30],p:[1,0,-.10],d:[.12,-.42,.90],h:1},I:{m:[.165,1.10,.30],p:[-1,0,-.10],d:[-.12,-.42,.90],h:1}},
 sopla:{D:{m:[-.04,1.40,.33],p:[.1,.45,-.9],d:[.3,.85,.35]},I:{m:[.235,.90,.07]}},
 lanza:{D:{m:[-.30,1.33,.10],h:1,p:[1,0,0],d:[0,-1,0]},I:{m:[.235,.90,.07]}},
 carga:{D:{m:[-.13,1.08,.29],p:[.5,.8,0],d:[.4,.1,.9]},I:{m:[.13,1.08,.29],p:[-.5,.8,0],d:[-.4,.1,.9]}}};
/* ánimos del rostro: cejas (alto, inclinación), sonrisa, apertura de ojos */
const ANIMO={neutro:[0,0,0,0],sonrie:[.25,-.1,.8,-.05],rie:[.55,-.2,1.25,-.35],severo:[-.55,.75,-.45,-.12],duda:[.35,.35,-.2,.05],asombro:[1.1,-.35,.05,.6],triste:[.15,-.85,-.7,-.1],sereno:[.05,-.1,.28,-.22],ironia:[.45,.4,.55,-.18],intenso:[-.35,.5,-.05,.25]};
/* con bastón, la mano derecha lo sostiene derecho y el gesto pasa a la izquierda */
const BASTON={m:[-.30,1.10,.20],p:[1,0,0],d:[0,-.12,1],h:1};const ESP=new Map(),espejo=g=>{let e=ESP.get(g);if(!e)ESP.set(g,e=g.m[0]>0&&!g.p?g:{m:[Math.abs(g.m[0])<.16&&g.m[0]>0?-g.m[0]:Math.abs(g.m[0]),g.m[1],g.m[2]],p:g.p&&[-g.p[0],g.p[1],g.p[2]],d:g.d&&[-g.d[0],g.d[1],g.d[2]],h:g.h===2?0:g.h});return e};
const HUESO=(A,B,X,a0,fi=0)=>{/* fi: cuanto se inclina ese hueso en reposo, para que su punta caiga justo en B */const y=vnor(vres(A,B)),z=vnor(vcru(X,y)),x=vcru(y,z);let m=M.base(x,y,z,A);if(fi)m=M.por(m,M.rx(fi));const q=M.dir(m,a0);m[12]=A[0];m[13]=A[1];m[14]=A[2];m[12]-=q[0];m[13]-=q[1];m[14]-=q[2];return m};
const codo=(S,H,l1,l2,P)=>{const v=vres(H,S),L=vlen(v),d=clamp(L,Math.abs(l1-l2)+.01,l1+l2-.002),u=vesc(v,1/(L||1)),c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),q=vnor(vres(P,vesc(u,vdot(P,u))));return[vsum(vsum(S,vesc(u,c*l1)),vesc(q,Math.sqrt(1-c*c)*l1)),vsum(S,vesc(u,d))]};
const ANCHOM=c=>(c.manto===undefined||c.manto==='hombro'?.050:c.manto==='capa'?.012:.018)+((c.talle||1)-1)*.16+((c.hombros||.168)-.168)*.7;let NFIG=0;const ONDA={rizos:1,apretado:1.2,ondas:.8,largo:.35,recogido:-.12,trenza:-.12,calvo:.5};
class Figura{
 constructor(E,o={}){this.o=o;this.E=E;this.s=NFIG++*7.31;this.niv=nivelesDe(o);this.nmin=o.fino===0?1:0;if(!ALMACEN[this.niv[1][0]])mallaCuerpo(o.cuerpo||{},0);if(!ALMACEN[this.niv[1][1]])mallaCabeza(o.cabeza||{},0);this.gc=ALMACEN[this.niv[1][0]];this.gh=ALMACEN[this.niv[1][1]];this.esc=o.e||1;this.eh=(o.cabezon||1)*.286;
  this.p=[o.x||0,o.y||0,o.z||0];this.g=o.g||0;this.hu=new Float32Array(54*4);const c={piel:'#b97b50',tunica:CL.cal,manto:CL.rojo,pelo:'#2a1a14',filete:CL.ocre,cuero:'#5d3a22',labio:'#9c4a3c',iris:'#3a2415',cinta:null,...o.color};
  const pl=(...v)=>{const f=new Float32Array(24);v.forEach((q,i)=>f.set(linC(q),i*3));return f};const linea='#2a1712';c.tunica=mezC(c.tunica,'#5a4a3a',.14);this.palK=pl(c.piel,c.tunica,c.manto,c.cuero,c.filete,c.labio,c.iris,linea);this.palC=pl(c.piel,c.tunica,c.cinta||c.manto,c.pelo,c.filete,c.labio,c.iris,linea);
  const b={g:this.gc,M:M.id(),P:'figura',hu:this.hu,pal:this.palK,tela:[1,this.s,0,ONDA[o.cabeza?.pelo||'rizos']??.2],greca:o.greca??0,capa:o.capa||0,dis:0,disK:.6,disY:0,ext:[0,0,o.marmol||0,o.cabeza?.edad||0],som:o.som!==false,ver:true,centro:[0,1,0]};this.cu=b;this.ca={...b,g:this.gh,P:'cara',pal:this.palC,cara:[0,0,0,0],cara2:[0,o.cabeza?.mujer?.80:1.30+(o.cabeza?.edad?.35:0),1,1],ges:[0,0,0,0],som:o.som!==false};E.objs.push(this.cu,this.ca);
  this.ge=GESTO[o.gesto||'reposo'];this.nge=o.gesto||'reposo';this.base=o.gesto||'reposo';this.an=[...ANIMO[o.animo||'sereno']];this.am=ANIMO[o.animo||'sereno'];this.nan=o.animo||'sereno';
  this.anc=ANCHOM(o.cuerpo||{});/* lleva manto cruzado: el brazo derecho descansa por fuera de la tela */this.mh=((o.cuerpo||{}).manto??'hombro')==='hombro'?1:0;this.R={};for(const l of['D','I'])this.R[l]={m:[...GESTO[this.base][l].m],v:[0,0,0],p:[l==='D'?1:-1,0,0],d:[0,-1,0]};
  this.cab=[0,0,0];this.ojo=[0,0];this.par=1+Math.random()*3;this.pest=0;this.boca=0;this.hab=0;this.t=Math.random()*20;this.fase=0;this.vel=0;this.velS=0;this.inc=0;this.giroT=null;this.col=0;this.colV=0;this.salto=0;this.sien=0;this.ver=true;this.mirar=null;this.prop=[];this.manoM={};
  if(o.baston)this.lleva(utilBaston(),'D');if(o.papiro)this.lleva(utilRollo(),typeof o.papiro==='string'?o.papiro:'I');if(o.rama)this.lleva(utilRama(),'D');this.paso(0)}
 /* nivel de detalle según el tamaño en pantalla; de cerca la sombra usa la misma malla, para que no se manche sola */
 detalle(){const d=vdis(this.p,cam.p)*Math.tan(cam.fov/2)*2/this.esc,n=Math.max(this.nmin,d<4.6?0:d<13?1:2),b=(i,k)=>{for(let j=i;j<3;j++){const g=ALMACEN[this.niv[j][k]];if(g)return g}return ALMACEN[this.niv[1][k]]};this.cu.g=b(n,0);this.ca.g=b(n,1);const s=n===1&&d<9.5?1:n?2:0;this.cu.gs=b(s,0);this.ca.gs=b(s,1)}
 /* objeto en la mano */
 lleva(g,l,o={}){const b=this.E.pon(g,{som:this.o.som!==false,capa:this.o.capa||0,...o});this.prop.push([b,l]);if(l==='D')this.puD=1;else this.puI=1;return b}
 suelta(){this.prop.forEach(([b])=>b.ver=false);this.prop=[];this.puD=this.puI=0}
 gesto(n,t){this.nge=n;this.ge=GESTO[n]||GESTO.reposo;clearTimeout(this.gt);if(t)this.gHasta=this.t+t;else this.gHasta=0;return this}
 animo(n){this.nan=n;this.am=ANIMO[n]||ANIMO.neutro;return this}
 mira(q){this.mirar=q;return this}
 habla(v){this.hablando=v;return this}
 gira(a){this.giroT=a;return this}
 haciaP(p){this.giroT=Math.atan2(p[0]-this.p[0],p[2]-this.p[2]);return this}
 get cabeza(){return M.punto(this.raiz,[this.cab[0]*.0,1.60,.06])}
 set marmol(v){this.cu.ext[2]=v;this.ca.ext=this.cu.ext;this.ca.cara2[3]=1-v}
 get marmol(){return this.cu.ext[2]}
 disuelve(v){this.cu.dis=this.ca.dis=v;this.prop.forEach(([b])=>b.dis=v)}
 set visible(v){this.ver=v;this.cu.ver=this.ca.ver=v;this.prop.forEach(([b])=>b.ver=v)}
 paso(dt){this.t+=dt;this.detalle();const t=this.t,s=this.s,H=this.gc.hb;if(this.gHasta&&t>this.gHasta){this.gHasta=0;this.gesto(this.base)}
  if(this.giroT!==null){let d=((this.giroT-this.g+Math.PI)%TAU+TAU)%TAU-Math.PI;this.g+=d*(1-Math.exp(-dt*7))}
  this.velS=cerca(this.velS,this.vel,9,dt);const A=clamp(this.velS/2.1),co=clamp((this.velS-1.6)/2);this.fase+=dt*(this.velS*(2.75-.35*co)+0);
  this.raiz=M.pon(this.p[0],this.p[1],this.p[2],this.g,this.esc);
  /* rostro */
  this.hab=cerca(this.hab,this.hablando?1:0,10,dt);const si=Math.sin(t*10.7+s)*.5+Math.sin(t*16.3+s*2)*.3+Math.sin(t*4.1)*.35;this.boca=cerca(this.boca,this.hab*clamp(si*.75+.32),24,dt);this.an=this.an.map((v,i)=>cerca(v,this.am[i],6,dt));
  this.par-=dt;if(this.par<0){this.par=2+Math.random()*3.8;this.pest=1}this.pest=Math.max(0,this.pest-dt*6.5);const pe=Math.sin(Math.min(1,this.pest)*Math.PI);
  /* hacia dónde mira: primero los ojos, después la cabeza */
  let ty=Math.sin(t*.31+s)*.10,tx=Math.sin(t*.23+s*2)*.03;const q=this.hojaC&&this.nge==='lee'&&this.papK>.6&&Math.sin(t*.75)>(this.mirar?-.25:-2)?this.hojaC:typeof this.mirar==='function'?this.mirar():this.mirar?.cabeza||this.mirar;if(q){const I=M.inv(this.raiz),l=M.punto(I,q),dz=l[2]-.06,dx=l[0],dy=l[1]-1.62;ty=clamp(Math.atan2(dx,Math.max(.02,dz)),-1.05,1.05);tx=clamp(-Math.atan2(dy,hip(dx,dz)),-.55,.55)}
  this.ojo[0]=cerca(this.ojo[0],clamp((ty-this.cab[1])*2.4,-1,1),18,dt);this.ojo[1]=cerca(this.ojo[1],clamp(-(tx-this.cab[0])*2.2,-1,1),18,dt);
  const en=this.hab;this.cab[1]=cerca(this.cab[1],ty+en*Math.sin(t*1.9+s)*.07,5,dt);this.cab[0]=cerca(this.cab[0],tx+en*(Math.sin(t*3.3+s)*.05+si*.03)+(this.nan==='triste'?.18:0)+(this.asiente?Math.sin(t*9)*.12:0),6,dt);this.cab[2]=cerca(this.cab[2],(this.nan==='duda'?.14:this.nan==='ironia'?-.10:0)+Math.sin(t*.7+s)*.03+en*Math.sin(t*1.3)*.04,4,dt);
  const c=this.ca;c.cara[0]=this.ojo[0]+Math.sin(t*.9+s)*.05;c.cara[1]=this.ojo[1];c.cara[2]=clamp(pe-Math.min(0,this.an[3])*.5);c.cara[3]=this.an[0]+en*si*.12;c.cara2[0]=this.an[1];c.ges[0]=clamp(this.boca*(this.nan==='rie'?1.15:.9)+(this.nan==='asombro'&&!en?.28:0));c.ges[1]=this.an[2];c.ges[3]=Math.max(0,this.an[3]);
  /* cadera y pecho */
  const f=this.fase,re=Math.sin(t*1.55+s)*.006,rie=this.nan==='rie'?Math.abs(Math.sin(t*11))*.012*(1-A):0,bal=Math.sin(t*.43+s)*.012*(1-A),hy=-Math.abs(Math.cos(f))*.028*A-.012*A+(this.salto||0)*0-this.sien*.36;
  const Hi=M.cad(M.tras(bal,hy,0),M.ry(Math.sin(f)*.10*A),M.rz(Math.cos(f)*.02*A+bal*1.4));const inc=this.inc+.05*A+.10*co;
  const Pe=M.cad(Hi,M.tras(0,.98,0),M.rx(inc+(this.ge===GESTO.piensa?.05:0)),M.ry(-Math.sin(f)*.16*A+en*Math.sin(t*1.1+s)*.05+this.cab[1]*.16),M.rz(-bal*2.2),M.tras(0,re+rie,0),M.esc(1+re*.9,1,1+re*2.2),M.tras(0,-.98,0));
  /* piernas */
  const pie=(l,ph)=>{const z=Math.sin(ph)*(.27+.16*co)*A+(this.salto?(l>0?.16:-.20)*this.salto:0)+(this.sien?.34*this.sien:0),y=PI_.ty+Math.max(0,Math.cos(ph))*(.10+.14*co)*A+(this.salto?(l>0?.20:.06)*this.salto:0);return[l*.088,y,z-.012]};
  const pone=(k,m)=>{const h=this.hu,o=k*12;h[o]=m[0];h[o+1]=m[4];h[o+2]=m[8];h[o+3]=m[12];h[o+4]=m[1];h[o+5]=m[5];h[o+6]=m[9];h[o+7]=m[13];h[o+8]=m[2];h[o+9]=m[6];h[o+10]=m[10];h[o+11]=m[14]},W=this.raiz,W2=m=>M.por(W,m);
  pone(0,W2(Hi));pone(1,W2(Pe));for(const [l,a,b,ph] of[[1,2,3,f],[-1,4,5,f+Math.PI]]){const S=M.punto(Hi,[l*.088,PI_.hy,0]),T=pie(l,ph),[K,F]=codo(S,T,PI_.hy-PI_.ry,PI_.ry-PI_.ty,[l*.05,.0,1]),X=[1,0,0];pone(a,W2(HUESO(S,K,X,[l*.088,PI_.hy,0])));pone(b,W2(HUESO(K,F,X,[l*.088,PI_.ry,.012])))}
  /* brazos */
  for(const [l,n] of[[1,'I'],[-1,'D']]){const bas=this.o.baston,g=bas?(n==='D'?(bas.m?bas:BASTON):espejo(this.ge.D.p?this.ge.D:this.ge.I)):this.ge[n],r=this.R[n],andar=A*(this.nge==='reposo'||!g.p?1:.25);let m=[...g.m];if(!g.p){m[0]+=l*(this.anc+(l<0?this.mh*.018:0));m[2]+=.02}if(this.puI&&n==='I'&&!g.p)m=[.17,1.05,.25];m[2]+=-Math.sin(f)*l*.24*andar*(this.o.baston&&n==='D'?.25:1);m[1]+=Math.abs(Math.sin(f))*.04*andar;m[0]+=l*.02*andar;
   /* con las dos manos ocupadas en lo mismo, se mueven juntas */const jun=this.nge==='lee'||this.nge==='carga',J=jun?.4:1,lj=jun?0:l;if(en>.05&&g.p&&!(bas&&n==='D')){m[0]+=Math.sin(t*2.3+lj+s)*.030*en*J;m[1]+=(Math.sin(t*3.1+lj*2+s)*.026+si*.012)*en*J;m[2]+=Math.sin(t*2.7+s)*.026*en*J}else m[1]+=Math.sin(t*1.55+s)*.004;if(this.salto){m[0]+=l*.16*this.salto;m[1]+=.34*this.salto;m[2]+=.10*this.salto}
   const k=95,cz=17,n2=Math.max(1,Math.ceil(dt/.012)),h=dt/n2;for(let i=0;i<n2;i++)for(let j=0;j<3;j++){r.v[j]+=((m[j]-r.m[j])*k-r.v[j]*cz)*h;r.m[j]+=r.v[j]*h}
   const S=M.punto(Pe,[l*H,BR.hy,-.008]),T=M.punto(Pe,r.m),[C,Q]=codo(S,T,BR.hy-BR.cy,BR.cy-BR.my,(cx=>[l*(.55+.4*Math.max(0,r.m[1]-1.25)+cx*.7+(l<0?this.mh*.5*suave(1.1,.95,r.m[1]):0)),-.75,-.55+cx*.95])(suave(.06,-.10,r.m[0]*l)));let X=vcru(vres(S,C),vres(Q,C));X=vlen(X)<.004?[1,0,0]:vnor(vsum(vnor(X),[.02,0,0]));
   const u=l>0?6:10;pone(u,W2(HUESO(S,C,X,[l*H,BR.hy,-.008],-.0227)));pone(u+1,W2(HUESO(C,Q,X,[l*H,BR.cy,-.014],.0569)));
   const an=vnor(vres(Q,C)),dd=g.d?vnor(vsum(vesc(g.d,1),vesc(an,.25))):vnor(vsum(an,[0,-.25,.05])),pp=g.p||[-l,0,-.15];r.d=vcerca(r.d,dd,9,dt);r.p=vcerca(r.p,pp,9,dt);const y=vesc(vnor(r.d),-1);let px=vnor(vres(r.p,vesc(y,vdot(r.p,y))));px=vesc(px,-l);const z=vcru(px,y),mm=M.base(px,y,z,Q),q0=M.dir(mm,[l*H,BR.my,0]);mm[12]-=q0[0];mm[13]-=q0[1];mm[14]-=q0[2];
   const forma=(n==='D'?this.puD:this.puI)?1:(g.h||0),cero=[0,0,0,0,0,0,0,0,0,0,0,0,Q[0],Q[1],Q[2],1];if(l>0){pone(8,W2(forma===0?mm:cero));pone(9,W2(forma?mm:cero))}else{pone(12,W2(forma===0?mm:cero));pone(13,W2(forma===1?mm:cero));pone(14,W2(forma===2?mm:cero))}this.manoM[n]=M.por(W2(mm),M.tras(l*H,BR.my,0));this.manoP=this.manoP||{};this.manoP[n]=M.punto(W,Q)}
  /* punta del manto: péndulo */
  this.colV+=(-this.col*60-this.colV*5-(this.velS-(this.vp||0))/Math.max(dt,.004)*.5+Math.sin(t*2.1+s)*.8*(.3+A))*dt;this.vp=this.velS;this.col=clamp(this.col+this.colV*dt,-.5,.5);pone(15,W2(M.cad(Pe,M.tras(.140,1.40,-.12),M.rx(-this.col*.6+.16*A),M.rz(this.col*.12),M.tras(-.140,-1.40,.12))));
  /* cabeza */
  const nu=M.punto(Pe,[0,1.478,-.012]),R=M.cad(M.ry(this.cab[1]),M.rx(this.cab[0]*.9+inc*.4),M.rz(this.cab[2]));const Ca=M.cad(M.tras(...nu),R,M.tras(0,.126*this.eh/.262,.020),M.esc(this.eh));pone(16,W2(Ca));pone(17,W2(M.cad(Pe,M.tras(0,1.478+.126*this.eh/.262,.008),M.esc(this.eh))));this.ca.cabM=this.cabM=W2(Ca);
  this.cu.centro=this.ca.centro=M.punto(W,[0,.95,0]);
  this.papel(dt);for(const [b,l] of this.prop)if(l!=='M')b.M=l==='D'?M.por(this.manoM.D,b.L||M.id()):l==='I'?M.por(this.manoM.I,this.papK>.01?M.esc(1-this.papK):b.L||M.id()):W}
 /* lo que se sostiene entre las dos manos: el papiro abierto cuando lee, o la carga */
 papel(dt){const lee=this.nge==='lee'&&!this.o.baston;this.papK??=0;if(!lee&&!this.hoja&&!this.bulto)return;const a=M.punto(this.manoM.D,[PUX,PUY,0]),b=M.punto(this.manoM.I,[-PUX,PUY,0]),X=vres(b,a),w=vlen(X)||1,x=vesc(X,1/w),c=vmez(a,b,.5),e=this.esc;
  if(this.bulto){const z=vnor(vcru(x,[0,1,0]));this.bulto.M=M.base(vesc(x,e),[0,e,0],vesc(z,e),c)}if(!lee&&!this.hoja)return;
  if(lee){const n=this.papT?'v':this.papN??(this.n==='Escriba'?'c':Math.max(0,enCap));if(!this.hoja){this.hoja=this.E.pon(mallaPapel(),{tex:this.papT||hojaTex(n),capa:this.o.capa||0});this.hoja.ver=false;this.prop.push([this.hoja,'M']);this.hojaN=n}else if(this.hojaN!==n||!this.papT&&!TEXH.has(n)){this.hoja.tex=this.papT||hojaTex(n);this.hojaN=n}}
  const up=vsum(M.dir(this.manoM.D,[0,0,1]),M.dir(this.manoM.I,[0,0,1])),y=vnor(vres(up,vesc(x,vdot(up,x)))),z=vcru(x,y),L=w/e/HOJA_A,k=this.papK=cerca(this.papK,lee&&L>.72&&L<1.35&&y[1]>.5?1:0,lee?11:20,dt);this.hojaC=vsum(c,vesc(y,.03*e));this.hoja.ver=k>.03&&this.cu.ver;if(k>.03)this.hoja.M=M.base(vesc(x,w/HOJA_A*k),vesc(y,e*k),vesc(z,e*k),c)}
}
/* utensilios que se llevan en la mano (dedos hacia -y, pulgar a +z). El hueco del puño queda en PUX, PUY: a +x en la derecha, a -x en la izquierda */
const PUX=.0235,PUY=-.0735,util=(k,f)=>()=>ALMACEN[k]??=subeMalla(f(new Malla()));
const utilBaston=util('baston',m=>{const P=[];for(let i=0;i<=28;i++){const t=i/28,z=lerp(.62,-1.12,t),q=1-Math.exp(-z*z/.02);P.push([PUX+.006*Math.sin(t*9)*q,PUY+.008*Math.sin(t*13)*q,z])}m.de('liso',{brillo:90});m.tubo(P,t=>.0115+.0055*(1-t)+.0022*Math.sin(t*47)*Math.sin(t*19)-.004*Math.exp(-(((t-.356)/.05)**2)),12,t=>tono('#6b4429',.80+.4*ruido3(t*31,2,5)));m.bola(PUX,PUY,.628,.025,'#5a371f',{n:14});return m});
const utilRollo=util('rollo',m=>{m.de('liso',{brillo:40});const r=.0148;m.con(M.cad(M.tras(-PUX,PUY,-.125),M.rx(Math.PI/2)),k=>{k.torno(0,0,0,[[.001,.004,'#8a6a3a'],[r*.3,.002,'#c9a96a'],[r*.55,.003,'#a88a55'],[r*.8,.001,'#d8c08c'],[r,0,'#ead9ae'],[r,.28,'#ead9ae'],[r*.8,.279,'#d8c08c'],[r*.55,.277,'#a88a55'],[r*.3,.278,'#c9a96a'],[.001,.276,'#8a6a3a']],18,'#ead9ae');k.torno(0,0,0,[[r*1.03,.001],[r*1.14,.001],[r*1.14,.279],[r*1.03,.279]],12,'#e2cf9f',{a0:.6,a1:3.6});for(const y of[.062,.205])k.torno(0,y,0,[[r*1.05,-.0055],[r*1.24,-.004],[r*1.24,.004],[r*1.05,.0055]],18,CL.rojo)});return m});
const utilRama=util('rama',m=>{m.de('madera');m.tubo([[PUX,PUY,-.12],[PUX,PUY,.1],[PUX+.01,-.07,.34],[PUX+.03,-.05,.58]],t=>.0085*(1-.5*t),6,'#5c4a2c');const z=azar(5);m.de('liso',{viento:20,brillo:70});for(let i=0;i<34;i++){const t=.12+i*.0135*1.05,a=i*2.4;hojita(m,[PUX+t*.03,-.072+t*.02,t*1.05-.02],vnor([Math.cos(a)*.8,Math.sin(a)*.8,.75]),vnor([-Math.sin(a),Math.cos(a),.3]),.085,.016,mezC('#3f6a35','#86a052',z()),.9)}return m});
const utilCesto=util('cesto',m=>{m.de('tela',{brillo:20});m.torno(0,-.02,.03,[[.001,.012],[.10,0],[.118,.02],[.150,.13],[.158,.17],[.148,.172],[.138,.13],[.105,.03],[.001,.03]],26,'#b98d54',{f:a=>1+.012*Math.sin(a*26)});m.de('liso',{brillo:20});m.tubo(Array.from({length:27},(_,i)=>{const a=i/26*TAU;return[Math.cos(a)*.155,.150,.03+Math.sin(a)*.155]}),.010,8,'#8f6a3a');const z=azar(9);for(let i=0;i<9;i++)m.bola((z()-.5)*.17,.115+z()*.035,.03+(z()-.5)*.17,.034+z()*.016,mezC('#d8cdb8','#b9ab92',z()),{n:7});return m});
/* --- el papiro abierto, entre las dos manos. Empieza en blanco y, parada a parada, se llena de letras, tachaduras y manchas: es el mismo que al final está en la vitrina --- */
const HOJA_A=.268,TEXH=new Map();
const dibPapel=(g,n,vivo)=>{let z=azar(11);const AN=640,AL=512,ink='#3a2412',gas=n==='c'?.2:clamp(n/9);let G=g.createLinearGradient(0,0,AN,0);[[0,'#c9a466'],[.09,'#e3c98f'],[.5,'#efdcab'],[.91,'#e3c98f'],[1,'#c9a466']].forEach(q=>G.addColorStop(...q));g.fillStyle=G;g.fillRect(0,0,AN+6,AL);g.fillStyle='#e0c78f';g.fillRect(AN+6,0,1024,AL);
 g.globalAlpha=.10;for(let i=0;i<560;i++){g.fillStyle=z()>.5?'#7a5424':'#fff2cc';g.fillRect(z()*1100-60,z()*AL,60+z()*280,1.4)}for(let i=0;i<300;i++){g.fillStyle=z()>.4?'#7a5424':'#fff2cc';g.fillRect(z()*1024,z()*600-80,1.4,50+z()*180)}g.globalAlpha=1;
 /* uso: bordes oscuros, roces y gotas */for(let i=0;i<10+60*gas;i++){const x=z()*AN,y=z()>.5?z()*34:AL-z()*34,r=8+z()*34;G=g.createRadialGradient(x,y,1,x,y,r);G.addColorStop(0,'rgba(120,78,30,'+(.10+.16*gas).toFixed(3)+')');G.addColorStop(1,'rgba(120,78,30,0)');g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)}
 const linea=(P,c=ink,a=.85,l=2.4)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.globalAlpha=1};
 const escrito=(x,y,l,h=11)=>{const x1=x+l;while(x<x1){const k=z(),q=4+z()*6;if(k<.24)linea([[x,y],[x,y-h]]);else if(k<.42)linea([[x,y],[x+q*.5,y-h],[x+q,y]]);else if(k<.56)linea([[x,y],[x,y-h],[x+q,y-h],[x+q,y]]);else if(k<.68)linea([[x+q*.5,y],[x+q*.5,y-h]]),linea([[x,y-h],[x+q,y-h]]);else if(k<.82){g.strokeStyle=ink;g.lineWidth=2.2;g.globalAlpha=.85;g.beginPath();g.ellipse(x+q*.5,y-h*.5,q*.55,h*.48,0,0,TAU);g.stroke();g.globalAlpha=1}else linea([[x+q,y-h],[x,y-h*.5],[x+q,y]]);x+=q+4.5}};
 const tacha=(x,y,l)=>{const P=[];for(let i=0;i<=9;i++)P.push([x-4+(l+8)*i/9,y-5+(z()-.5)*5]);linea(P,'#2a1408',.92,3.2)};
 if(n==='c'){for(let c=0;c<2;c++)for(let r=0;r<13;r++)escrito(56+c*278,62+r*33,(r===12?.45:.86+z()*.14)*244);}
 else if(vivo){/* un tramo nuevo de la hoja: a la izquierda asoma lo ya escrito y el resto espera lo que anote quien juega */z=azar(31);if(n>1)for(let r=0;r<13;r++)escrito(-160,62+r*33,(r===12?.42:.90+z()*.10)*262)}
 else{/* primero los apuntes del viaje; después, una respuesta por parada. Cada tramo conserva siempre la misma letra */const R=[['',1],['ΥΔΩΡ',4],['ΑΠΕΙΡΟΝ',5],['ΑΗΡ',6],['ΠΥΡ',7]];let y=58,x=54,t=0;R.forEach(([p,d],i)=>{if(n<d)return;z=azar(31+i*7);if(i===3){x=346;y=58}if(p){const X=i===2?x+48:x;/* más adentro: ahí va el pulgar */g.fillStyle=ink;g.globalAlpha=.92;g.font='600 27px Alegreya,Georgia,serif';g.fillText(p,X,y);g.globalAlpha=1;if(n>d&&i<4){tacha(X,y-4,g.measureText(p).width);t++}y+=30}const f=i?[0,3,3,4,3][i]:Math.min(4,1+n);for(let r=0;r<f;r++){const l=(r===f-1?.55:.88+z()*.12)*236;escrito(x,y,l);if(n>=4&&t<Math.min(15,(n-3)*3)&&(r+i)%3!==2){tacha(x+l*(z()*.35),y,l*(.35+z()*.25));t++}y+=27}y+=16});
  if(n>=7){for(let k=0;k<3;k++)linea(Array.from({length:40},(_,i)=>[340+i*5.6,312+k*12+7*Math.sin(i*.52+k*.7)]),'#28506e',.8,3)}
  if(n>=8){while(t<15){tacha(346+z()*60,96+((t*27)%170),70+z()*90);t++}const pal=(p,x,y)=>{g.fillStyle=ink;g.globalAlpha=.92;g.font='600 25px Alegreya,Georgia,serif';g.fillText(p,x,y);g.globalAlpha=1};pal('ΤΟ ΕΟΝ',346,368);g.strokeStyle=ink;g.lineWidth=3;g.globalAlpha=.9;g.beginPath();g.arc(396,416,37,0,TAU);g.stroke();for(let i=-3;i<4;i++){const q=Math.sqrt(37*37-(i*9.6)**2);linea([[396+q*.25,416+i*9.6],[396+q*.96,416+i*9.6]],ink,.32,2)}g.globalAlpha=1;
   /* los átomos, distintos en forma, orden y posición */if(n>=9){pal('ΑΤΟΜΑ',346,490);[[474,0],[500,4],[526,3],[552,0],[578,6]].forEach(([x,l],i)=>{const P=[];if(l)for(let k=0;k<=l;k++){const a=k/l*TAU+.4+i;P.push([x+Math.cos(a)*9,482+Math.sin(a)*9])}else for(let k=0;k<=18;k++){const a=k/18*(i?TAU*.72:TAU);P.push([x+Math.cos(a)*(8+i),482+Math.sin(a)*(8+i)])}linea(P,ink,.9,2.6)})}
   /* vino: el aro que deja una copa al levantarla, cortado por el borde de la hoja, y unas gotas */g.lineCap='round';for(let i=0;i<70;i++){const a=i/70*TAU,q=.5+.5*Math.sin(a*1+2.2)*Math.sin(a*3+.6),w=1.6+5.2*q*q;g.strokeStyle=`rgba(104,18,44,${(.10+.34*q).toFixed(3)})`;g.lineWidth=w;g.beginPath();g.ellipse(598,398,47-w*.3,44-w*.3,.3,a,a+TAU/70*1.15);g.stroke()}for(const [a,b,r,o] of[[528,346,5,.42],[519,360,2.6,.42],[536,456,3.4,.36],[612,334,7,.30],[622,349,3,.36]]){g.fillStyle=`rgba(104,18,44,${o})`;g.beginPath();g.ellipse(a,b,r,r*.84,a,0,TAU);g.fill()}}}
 /* canto del rollo: las vueltas de la hoja */g.fillStyle='#d9bf85';g.fillRect(652,382,128,128);const V=[];for(let i=0;i<=230;i++){const a=i/230*TAU*5,q=60*(1-i/250);V.push([716+Math.cos(a)*q,446+Math.sin(a)*q])}linea(V,'#6b4a22',.85,3.4)};
const hojaTex=n=>{let t=TEXH.get(n);if(!t){if(TEXH.size>2){const k=TEXH.keys().next().value;if(!SIN3D)gl.deleteTexture(TEXH.get(k));TEXH.delete(k)}TEXH.set(n,t=pintado(1024,512,g=>dibPapel(g,n)))}return t};
/* la hoja en que escribe quien juega: el fondo se guarda y, con cada cambio, solo se vuelve a pintar el texto */
const VIVA={t:null,n:-1};
function hojaViva(n,tx){if(SIN3D)return null;const V=VIVA,lz=()=>Object.assign(document.createElement('canvas'),{width:1024,height:512});V.fo??=lz();V.c??=lz();if(V.n!==n){V.n=n;dibPapel(V.fo.getContext('2d'),n,true)}
 const g=V.c.getContext('2d');g.drawImage(V.fo,0,0);tx=(tx||'').trim();if(tx){g.fillStyle='#8c1f2c';let f=42,L;do{f-=2;g.font=`500 italic ${f}px Alegreya,Georgia,serif`;L=renglones(g,tx,436)}while(L.length*f*1.18>436&&f>14);L.slice(0,26).forEach((t,i)=>g.fillText(t,152,40+f+i*f*1.18))}
 if(V.t)repinta(V.t,V.c);else V.t=pintado(1024,512,q=>q.drawImage(V.c,0,0));return V.t}
const mallaPapel=util('papel',m=>{const W=HOJA_A,r=.0135,y0=-.110,y1=.126;m.de('liso',{brillo:12});
 const trozo=(nu,nv,f,U,ao=null)=>{const k=m.u.length;m.hoja(nu,nv,f,'#ffffff',{ao});for(let i=k;i<m.u.length;i+=2){m.u[i]=lerp(U[0],U[2],m.u[i]);m.u[i+1]=lerp(U[1],U[3],m.u[i+1])}},comba=(s,v)=>{const q=Math.sin(s*Math.PI);return-r+q*(.022+.004*Math.sin(s*9.4+v*2.4)-.006*Math.pow(Math.abs(v*2-1),4))};
 trozo(30,8,(u,v)=>[(.5-u)*W,lerp(y0,y1,v),comba(u,v)],[0,0,.625,1],u=>.55+.45*suave(0,.07,Math.min(u,1-u)));trozo(30,8,(u,v)=>[(u-.5)*W,lerp(y0,y1,v),comba(1-u,v)+.0012],[.637,.277,.996,1],u=>.45+.55*suave(0,.10,Math.min(u,1-u)));
 for(const s of[-1,1]){const X=s*W/2;trozo(20,3,(u,v)=>{const a=u*TAU,q=r*(1.05-.10*u);return[X+Math.sin(a)*q,lerp(y0,y1,v),Math.cos(a)*q]},[.65,.30,.80,.98]);for(const [y,g] of[[y1,1],[y0,-1]]){const k=m.p.length/3;m.hoja(20,2,(u,v)=>{const a=u*TAU*g,q=r*1.02*(1-v*.98);return[X+Math.sin(a)*q,y,Math.cos(a)*q]},'#ffffff');for(let i=k;i<m.p.length/3;i++){m.u[i*2]=.6992+(m.p[i*3]-X)/r*.058;m.u[i*2+1]=.129+m.p[i*3+2]/r*.116}
   const j=m.u.length,Y=y+(g>0?0:-.022);m.torno(X,Y,0,g>0?[[.0040,-.004],[.0040,.008],[.0076,.010],[.0088,.016],[.0070,.021],[.001,.022]]:[[.001,0],[.0070,.001],[.0088,.006],[.0076,.012],[.0040,.014],[.0040,.026]],12,'#7a4c2a');for(let i=j;i<m.u.length;i+=2){m.u[i]=.82+(i%40)*.002;m.u[i+1]=.6}}}
 return m});
