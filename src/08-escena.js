/* ============ ESCENA: bucle, dirección de cámara, diálogo, preguntas y desafíos ============ */
let E=null,T=0,ult=0,turno=0,velo=1,nCua=0,FIG={};
const dial=$('#dial'),panel=$('#panel'),meta=$('#meta'),mando=$('#mando'),carta=$('#carta'),etq=$('#etq'),dlg=$('#dlg'),citaE=$('#cita');
const avisoGrafico=()=>{carta.className='lleno';carta.hidden=false;carta.innerHTML='<h2>La imagen se detuvo</h2><p>El equipo soltó la tarjeta gráfica. Tu avance está guardado: vuelve a cargar la página para seguir.</p><div class="pie"><button class="go" onclick="location.reload()">Volver a cargar</button></div>'};

/* --- tiempo: todo lo que espera depende del turno; al salir de un capítulo, lo pendiente no se resuelve nunca --- */
function espera(f){const mio=turno;return new Promise(ok=>f(v=>{if(mio===turno)ok(v)}))}
let TW=[];
const anima=(dur,f,e='ambos')=>espera(ok=>{const w={t:0,d:Math.max(dur,1e-4),f,e:FACIL[e],ok};f(w.e(0),0);TW.push(w)});
const pausa=s=>anima(calm?Math.min(s,.25):s,()=>{});
const respira=(ms=16)=>new Promise(r=>setTimeout(r,ms));
function avanza(dt){nCua++;T+=dt;fondo(dial.hidden?1:.55);musica();sueltos(T);if(dlg.open)return;
 for(const w of[...TW]){w.t+=dt;const k=clamp(w.t/w.d);w.f(w.e(k),k);if(k>=1){const i=TW.indexOf(w);if(i>=0)TW.splice(i,1);w.ok()}}
 if(E){E.t+=dt;for(const f of E.act)f(dt);let i=0;for(const k of E.figs){i++;if(!k.ver)continue;const l=vdis(k.p,cam.p)>14;if(l&&(i+nCua)&1)continue;k.paso(l?dt*2:dt)}}
 juego?.paso?.(dt);dirige(dt);avanzaLinea(dt);if(!SIN3D&&W){mideCam(T);colocaEtq()}}
/* si la escena tarda en estar lista, una línea lo avisa en el lugar donde va a aparecer */
const ESPERA=$('#espera');let demora=0;
/* en un equipo lento el tiempo avanza en varios pasos por cuadro: se ven menos cuadros, nunca cámara lenta. Un tirón suelto no cuenta */
let lentoA=0,lentoB=0;
function bucle(ms){const d=ms-ult;ult=ms;mideRitmo(d);demora=!SIN3D&&velo>.98&&carta.hidden&&!dlg.open?demora+d:0;ESPERA.hidden=demora<350;let r=Math.min(d,250,Math.max(50,Math.min(d,lentoA,lentoB)))/1000||0;lentoB=lentoA;lentoA=d;do avanza(Math.min(.05,r));while((r-=.05)>.002);if(E&&!SIN3D&&!dlg.open&&!carta.classList.contains('lleno')){E.fun[3]=velo;revela(E,T)}requestAnimationFrame(bucle)}
/* calidad automática: manda el ritmo real de los cuadros. El tiempo de la tarjeta engaña, porque ella baja su velocidad cuando le sobra.
   Cada cambio es un ensayo: si subir corta el movimiento, o si bajar no ayuda, se deshace. Primero cede resolución; el nivel, al final */
const TOPE=[19.4,19.4,19.4,19.4,19.4,24,24,29,31,31,31,1e9];
let rit=0,nr=0,tarde=0,espR=4,suaves=0,malas=0,vanas=0,iniB=0,noBaja=0,ensayo=null,veto={},tirones=0,conEsc=0,tregua=60;
const esculpiendo=()=>{for(const k in enCurso)return true;return false};
function ponIes(n,e=null){ensayo=e;ies=n;niv=ESCALA[n][0];S.nit=n;guarda();espR=1;armaRT()}
function mideRitmo(ms){
 /* un cuadro larguísimo es un tirón; tres seguidos ya son un equipo que no da abasto */
 if(S.grafica!=='auto'||document.hidden||velo>.98||dlg.open||carta.classList.contains('lleno')||ms>400&&++tirones<3){rit=nr=tarde=conEsc=0;if(velo>.9){espR=3;ensayo=null;veto={}}return}
 if(ms<=400)tirones=0;if(velo>.05||esculpiendo())conEsc=1;
 /* cuarenta cuadros, o segundo y medio si son lentos. Con el velo a medias o mientras se esculpe, solo cuenta la lentitud grave */
 rit+=ms;if(ms>25)tarde++;if(++nr<40&&(nr<5||rit<1500))return;const m=rit/nr,t=tarde/nr,u=ensayo,grave=m>55,sucio=conEsc;rit=nr=tarde=conEsc=0;if(sucio&&!grave)return;if(espR>0){espR-=m>150?3:grave?2:1;return}ensayo=null;
 if(u?.sube&&m>TOPE[ies]-1){const v=veto[ies]||[0,45];veto[ies]=[T+v[1],v[1]*3];ponIes(u.de);return}
 if(u&&!u.sube){if(m>Math.min(31,TOPE[ies])&&m>u.m*.93){if((vanas+=u.n>3?2:1)>2||ies>=ESCALA.length-1){vanas=0;noBaja=T+tregua;tregua*=3;ponIes(iniB);return}}else{vanas=0;tregua=60}}
 if(m>TOPE[ies]){suaves=0;if(T>noBaja&&(++malas>1||m>32)){malas=0;if(!vanas)iniB=ies;const k=Math.min(ESCALA.length-1,ies+(m>150?6:m>80?4:m>50?3:m>30?2:1));ponIes(k,{m,n:k-ies})}}
 else{malas=0;if(m<17.9&&t<.04){if(++suaves>6&&ies>0&&!((veto[ies-1]||[0])[0]>T)){suaves=0;ponIes(ies-1,{sube:true,de:ies})}}else suaves=0}}
addEventListener('resize',()=>{mide();acomoda()});

/* --- cámara: tomas con corte o movimiento, y un avance lento que las mantiene vivas --- */
const dire={a:null,b:null,t:0,dur:0,tc:0,emp:.03,der:[0,0,0],sigue:null,ux:0,uy:0};
/* lo que tapa la cámara (el bastón de quien está de espaldas) se esconde mientras dura la toma */
const OCULTO=[],SINSOM=[],destapa=()=>{for(const b of OCULTO.splice(0))b.ver=true;for(const b of SINSOM.splice(0))b.som=true},guarda_=f=>{for(const b of[f.cu,f.ca,...f.prop.map(q=>q[0])])if(b.ver){b.ver=false;OCULTO.push(b)}};
/* quien no participa en la toma no puede quedar pegado a la camara ni, si se mira a alguien, delante de esa persona. p: camara, c: lo que se mira */
function aparta(p,c,li){for(const f of E?.figs||[]){if(!f.ver||!f.cu.ver||f===FIG[PAR.a]||f===FIG[PAR.b]||f===dire.b?.de)continue;const x=f.p[0]-p[0],z=f.p[2]-p[2],X=c[0]-p[0],Z=c[2]-p[2],L=hip(X,Z)||1,t=(x*X+z*Z)/(L*L),al=f.p[1]+1.8*f.esc;if(hip(f.p[0]-c[0],f.p[2]-c[2])<.8||p[1]>al+.7)continue;if(t>-.05&&hip(x,z)<1.25||li&&t>0&&t<.85&&Math.abs(x*Z-z*X)/L<.36&&lerp(p[1],c[1],t)<al)guarda_(f)}}
/* el recorrido entre dos tomas debe ser limpio: si pasa junto a una cabeza, gira demasiado o va muy rápido, conviene un corte */
const rumbo=(p,m)=>{const d=vres(m,p),l=hip(...d)||1;return[Math.atan2(d[0],d[2]),Math.asin(clamp(d[1]/l,-1,1)),l]},vuelta=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
function limpio(p,m){if(Math.abs(vuelta(rumbo(p,m)[0]-rumbo(cam.p,cam.m)[0]))>1.75)return false;const d=vres(p,cam.p),L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1;for(const f of E?.figs||[]){if(!f.ver)continue;const h=[f.p[0],f.p[1]+1.55*f.esc,f.p[2]],q=vres(h,cam.p),t=clamp((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/L);if(t>.02&&t<.98&&vdis(h,vsum(cam.p,vesc(d,t)))<.62)return false}return true}
function toma(p,m,{fov=.62,dur=0,giro=0,foco=null,prof,dof=1,ao=.85,emp=.03,der=[0,0,0],de=null}={}){const d=vdis(p,foco||m);if(calm||dur&&(vdis(p,cam.p)/dur>7||!limpio(p,m)))dur=0;destapa();dire.sigue=null;dire.a=dur?{p:[...cam.p],m:[...cam.m],fov:cam.fov,giro:cam.giro,enf:[...cam.enf]}:null;
 dire.b={p:[...p],m:[...m],foco,fov,giro,de,enf:[d,prof??Math.max(.28,d*.24),dof,ao]};dire.t=dire.tc=0;dire.dur=dur;dire.emp=calm?0:emp;dire.der=calm?[0,0,0]:der;if(!dur)dirige(0);return dur?pausa(dur):Promise.resolve()}
const SOMR=[5,8,13,21,34,52];
function dirige(dt){if(dire.sigue)dire.sigue(dt);else if(dire.b){const b=dire.b;dire.tc+=dt;dire.t=Math.min(dire.dur,dire.t+dt);const q=(1-Math.exp(-dire.tc*dire.emp))*.5;let p=vsum(vmez(b.p,b.m,q),vesc(dire.der,dire.tc)),m=vsum(b.m,vesc(dire.der,dire.tc*.6)),f=b.fov,g=b.giro,e=b.enf;
  if(dire.a&&dire.t<dire.dur){const k=FACIL.ambos(dire.t/dire.dur),a=dire.a;const A=rumbo(a.p,a.m),B=rumbo(p,m),y=A[0]+vuelta(B[0]-A[0])*k,c=lerp(A[1],B[1],k),l=lerp(A[2],B[2],k);p=vmez(a.p,p,k);m=vsum(p,[Math.sin(y)*Math.cos(c)*l,Math.sin(c)*l,Math.cos(y)*Math.cos(c)*l]);f=lerp(a.fov,f,k);g=lerp(a.giro,g,k);e=vmez(a.enf,e,k)}
  Object.assign(cam,{p,m,fov:f,giro:g,enf:e});if(E){aparta(p,b.foco||b.m,b.foco&&dire.t>=dire.dur);E.foco=m;const R=vdis(p,m)*1.5+1;E.amb.somR=SOMR.find(v=>v>=R)||52}}
 const k=dt?1-Math.exp(-dt*5):0;cam.dx=lerp(cam.dx,dire.ux,k);cam.dy=lerp(cam.dy,dire.uy,k);cam.tem=Math.max(0,cam.tem-dt*1.1)}
/* encuadre que asegura ver un rectángulo de ancho w y alto h; si la pantalla es angosta, recorre el ancho siguiendo a pan() (de -1 a 1) */
/* en pantallas bajas el título y los mandos ocupan más: la cámara retrocede lo justo para que no tapen el juego */
const aire_=()=>mando.hidden?1:clamp(.72*H/Math.max(60,H-(H<560?175:210)),1,1.4);
/* c puede ser una función, y cer acerca la cámara: sirven para abrir el cuadro durante un desafío */
function marco(c_,w,h,{fov=.62,el=.10,la=0,wmin=w,pan=null,dof=0,prof=8,ao=.6,vel=6,cer=null}={}){let ya=0;const f=dt=>{const c=typeof c_==='function'?c_():c_,a=W/H,t=Math.tan(fov/2),ux=1-Math.abs(dire.ux)*.98,uy=1-Math.abs(dire.uy)*.98,d=Math.max(h/2/(t*uy),wmin/2/(t*a*ux))*(cer?cer():1)*aire_(),vis=2*t*a*ux*d,q=pan&&vis<w?pan()*(w-vis)/2:0,m=[c[0]+q,c[1],c[2]],k=vesc(vnor([la,el,1]),d),p=vsum(m,k),v=ya?1-Math.exp(-dt*vel):1;ya=1;cam.p=vmez(cam.p,p,v);cam.m=vmez(cam.m,m,v);cam.fov=lerp(cam.fov,fov,v);cam.giro=0;cam.enf=[d,prof,dof,ao];E.foco=m;E.amb.somR=SOMR.find(r=>r>=d*.95)||52};destapa();dire.sigue=f;f(0)}
/* la imagen se corre para dejar sitio a la interfaz */
const ancho_=()=>W>599&&W/H>1.1;
function acomoda(){let x=0,y=0;if(!panel.hidden){if(ancho_())x=-panel.offsetWidth/W*.80;else y=Math.min(.62,panel.offsetHeight/H)}else if(!dial.hidden)y=clamp((dial.offsetHeight-90)/H*.75,0,.42);else if(!$('#map').hidden){if(ancho_())x=-$('#lista').offsetWidth/W;else y=.56}else if(!$('#home').hidden){if(ancho_())x=.30;else y=.30}
 dire.ux=x;dire.uy=y;ESPERA.style.left=50+x*50+'%';ESPERA.style.top=50-y*50+'%';document.body.classList.toggle('cine',!dial.hidden||!citaE.hidden);const t=SIN3D&&$('#tondo svg');if(t){t.style.left=50+x*50+'%';t.style.top=(ancho_()?50-y*50:Math.max(19,50-y*75))+'%'}}
if(window.ResizeObserver){const ro=new ResizeObserver(acomoda);ro.observe(panel);ro.observe(dial)}

/* --- quiénes conversan y cómo se los filma --- */
const PAR={a:null,b:null,ult:'',k:0,lado:1,libre:false};
function careo(a,b,lado=1){const A=FIG[a],B=FIG[b];if(A&&B){A.haciaP(B.p).mira(B);B.haciaP(A.p).mira(A)}Object.assign(PAR,{a,b,ult:'',k:0,lado,libre:false})}
const TIPO={primer:[1.28,.42,.03,-.05,.50],busto:[1.62,.62,.0,-.13,.54],medio:[2.05,.85,-.04,-.26,.56],entero:[4.4,1.8,-.15,-.70,.60],bajo:[1.7,.55,-.55,.02,.60],alto:[1.9,.7,.75,-.12,.58]};
/* si quien escucha, de espaldas, le hace sombra a quien habla, en esa toma no proyecta: una cabeza sobre la tunica se lee como una mancha */
function daSombra(a,b){const L=E.amb.sol,h=L[0]*L[0]+L[2]*L[2],x=b.p[0]-a.p[0],z=b.p[2]-a.p[2],t=-(x*L[0]+z*L[2])/(h||1);return t>0&&hip(x+L[0]*t,z+L[2]*t)<.62&&a.p[1]+1.8*a.esc-L[1]*t>b.p[1]+.05}
function plano(n,tipo='busto',o={}){const f=typeof n==='string'?FIG[n]:n;if(!f)return Promise.resolve();const g=f.giroT??f.g,e=f.esc,c=[f.p[0],f.p[1]+1.6*e-(f.sien||0)*.36,f.p[2]],d=[Math.sin(g),0,Math.cos(g)],r=[Math.cos(g),0,-Math.sin(g)],esA=f===FIG[PAR.a],otro=esA?FIG[PAR.b]:FIG[PAR.a],l=(o.lado??PAR.lado)*(esA?1:-1);
 const listo=r=>{if(otro&&otro!==f&&tipo!=='entero')for(const b of[...otro.prop.map(q=>q[0]),...(tipo==='hombro'?[]:[otro.cu,otro.ca])])if(b.ver){b.ver=false;OCULTO.push(b)}if(otro&&otro!==f&&tipo==='hombro'&&daSombra(otro,f))for(const b of[otro.cu,otro.ca])if(b.som){b.som=false;SINSOM.push(b)}return r};
 if(tipo==='hombro'&&otro&&otro!==f){const q=[otro.p[0],otro.p[1]+1.6*otro.esc-(otro.sien||0)*.36,otro.p[2]],v=vnor([c[0]-q[0],0,c[2]-q[2]]),s=[v[2],0,-v[0]];return listo(toma(vsum(vsum(q,vesc(v,-.95)),vsum(vesc(s,-.56*l),[0,.16,0])),vsum(vmez(q,c,.84),[0,-.10,0]),{fov:.58,foco:c,prof:.5,...o}))}
 const P=TIPO[tipo]||TIPO.busto;return listo(toma(vsum(vsum(c,vesc(d,P[0]*e)),vsum(vesc(r,P[1]*l*e),[0,P[2]*e,0])),vsum(c,[0,P[3]*e,0]),{fov:P[4],foco:c,...o}))}
/* por sobre el hombro izquierdo: se lee lo mismo que está leyendo */
function planoHoja(n,o={}){const f=typeof n==='string'?FIG[n]:n;if(!f)return Promise.resolve();const g=f.giroT??f.g,e=f.esc,P=(x,y,z)=>[f.p[0]+(Math.cos(g)*x+Math.sin(g)*z)*e,f.p[1]+y*e,f.p[2]+(Math.cos(g)*z-Math.sin(g)*x)*e];const an=W/H<.8,q=o.punto,c=q?P(.1333-q[0]*.000409,1.198-q[1]*.000431,.4105-q[1]*.000161):P(.02,1.15,.34);/* dónde queda cada trazo de la hoja cuando ya está abierta */return toma(P(.50,1.62,.10),c,{fov:q?(an?.50:.36):an?.74:.56,foco:q?c:P(0,1.13,.31),prof:.34,emp:.02,de:f,...o})}
/* los dos de costado; si la pantalla es angosta, en diagonal y por detrás de uno, para que quepan */
function planoDos(o={}){const A=FIG[PAR.a],B=FIG[PAR.b];if(!A||!B)return Promise.resolve();const al=Math.abs(A.p[1]-B.p[1]),m=vmez(A.p,B.p,.5),v=vnor([B.p[0]-A.p[0],0,B.p[2]-A.p[2]]),s=[v[2],0,-v[0]],L=vdis(A.p,B.p),d=Math.max(2.7+al*2,L*1.55);
 if(W/H<.95){const g=.60,q=Math.max(3.4,(L/2*Math.sin(g)+.50)/(Math.tan(.40)*W/H)+L/2*Math.cos(g)),p=vsum(m,vsum(vsum(vesc(s,q*Math.sin(g)*PAR.lado),vesc(v,-q*Math.cos(g))),[0,1.85+al*.3,0])),j=E.caja;if(j){p[0]=clamp(p[0],j[0],j[1]);p[2]=clamp(p[2],j[2],j[3])}return toma(p,vsum(m,[0,1.12+al*.12,0]),{fov:.80,prof:3,emp:.04,...o})}
 return toma(vsum(m,vsum(vesc(s,d*PAR.lado),vsum([0,1.45,0],vesc(v,-.5)))),vsum(m,[0,1.28+al*.12,0]),{fov:.60,prof:1,emp:.04,...o})}
function encuadra(n){if(PAR.libre||!FIG[n])return;const nu=PAR.ult!==n,k=PAR.k++;PAR.ult=n;if(k===0){planoDos({dur:1.1});return}if(nu)plano(n,n==='Tú'?(k%3?'hombro':'busto'):['hombro','busto','hombro','primer'][k%4]);else if(k%2)plano(n,'primer')}

/* --- reparto en escena --- */
function pers(n,o={}){const d=ELENCO[n]||{},f=new Figura(E,{...d,...o,color:{...d.color,...o.color}});f.n=n;f.voz=d.voz;f.base=o.gesto||d.gesto||'reposo';E.figs.push(f);if(!o.extra)FIG[n]=f;return f}

/* --- línea de diálogo: las palabras aparecen al ritmo de la voz --- */
const LIN={w:[],n:0,t:0,v:0,ok:null,f:null};
function palabras(el){const tw=document.createTreeWalker(el,4),L=[],o=[];let n;while(n=tw.nextNode())L.push(n);for(const t of L){const fr=document.createDocumentFragment();for(const p of t.data.split(/(\s+)/)){if(!p)continue;if(!p.trim()){fr.append(p);continue}const s=document.createElement('s');s.textContent=p;fr.append(s);o.push(s)}t.replaceWith(fr)}return o}
function linea(nom,tx,f,ok){const h=dial.querySelector('h3'),p=dial.querySelector('.tx');h.textContent=nom;h.hidden=!nom;p.hidden=false;p.innerHTML=tx;dial.querySelector('p.sr').textContent=(nom?nom+': ':'')+p.textContent;dial.querySelector('.repl').hidden=true;dial.querySelector('.pie').hidden=false;LIN.w=palabras(p);LIN.n=0;LIN.t=.12;LIN.v=0;LIN.f=f;LIN.ok=ok;dial.hidden=false;if(calm)sigueLinea();acomoda();dial.querySelector('.sig').focus({preventScroll:true})}
function avanzaLinea(dt){if(!LIN.ok||LIN.n>=LIN.w.length)return;LIN.t-=dt;LIN.v-=dt;if(LIN.v<0&&LIN.f){LIN.v=.098;silaba(LIN.f.voz)}
 while(LIN.t<=0&&LIN.n<LIN.w.length){const s=LIN.w[LIN.n++],x=s.textContent;s.className='v';LIN.t+=(x.length+1)/40+(/[.?!…:]["”»)]*$/.test(x)?.30:/[,;]$/.test(x)?.13:0)}if(LIN.n>=LIN.w.length)LIN.f?.habla(false)}
function sigueLinea(){if(!LIN.ok)return;if(LIN.n<LIN.w.length){LIN.w.forEach(s=>s.className='v');LIN.n=LIN.w.length;LIN.f?.habla(false);return}const o=LIN.ok;LIN.ok=null;FX.clic();o()}
dial.addEventListener('click',e=>{if(!e.target.closest('.op'))sigueLinea()});
const TOMAS={primer:n=>plano(n,'primer'),busto:n=>plano(n,'busto'),medio:n=>plano(n,'medio'),entero:n=>plano(n,'entero'),hombro:n=>plano(n,'hombro'),bajo:n=>plano(n,'bajo'),alto:n=>plano(n,'alto'),dos:()=>planoDos(),hoja:n=>planoHoja(n)};
/* guion: "Nombre:gesto:ánimo|Texto"; "@toma quién" mueve la cámara; "@lugar" usa una toma propia del sitio; "@pausa s" deja mirar; "@corte s toma quién" cambia de toma a mitad de la línea que sigue */
async function di(...L){for(const l of L){if(typeof l==='function'){const r=l();if(r?.then)await r;continue}
  if(l[0]==='@'){const [t,...q]=l.slice(1).split(' '),f=TOMAS[t]||E?.tomas?.[t];if(t==='libre'){PAR.libre=true;continue}if(t==='careo'){PAR.libre=false;continue}if(t==='pausa'){dial.hidden=true;acomoda();await anima(calm?1:+q[0],()=>{});continue}if(t==='corte'){PAR.corte=q;continue}f?.(q.join(' '));PAR.fija=true;continue}
  const [,cab,tx]=l.match(/^([^|]*)\|([^]*)$/)||[,'',l],[n,ge,an]=cab.split(':'),f=FIG[n];if(PAR.fija){PAR.fija=false;PAR.ult=n;PAR.k++}else encuadra(n);if(f){if(ge)f.gesto(ge);if(an)f.animo(an);f.habla(true)}
  const co=PAR.corte,mio=turno,tc=co&&setTimeout(()=>{if(mio===turno&&LIN.ok)(TOMAS[co[1]]||E?.tomas?.[co[1]])?.(co.slice(2).join(' '))},co[0]*1000);PAR.corte=null;await espera(ok=>linea(n==='Tú'?(S.nombre||'Tú'):n,tx,f,ok));clearTimeout(tc);if(f){f.habla(false);/* si en seguida vuelve a leer, no suelta el papiro */if(ge&&!(ge==='lee'&&L.slice(L.indexOf(l)+1,L.indexOf(l)+3).some(q=>typeof q==='string'&&q.startsWith(n+':lee'))))f.gesto(f.base)}}
 dial.hidden=true;acomoda()}

const GRI=['α','β','γ','δ'];
const opcion=(t,i)=>{const b=document.createElement('button');b.className='op';b.dataset.m=GRI[i];const s=document.createElement('span');s.innerHTML=t;b.append(s);return b};
/* réplicas del jugador: no hay correcta; dejan ver un modo de preguntar. ops=[[modo,texto,respuesta[]]] */
async function replica(id,ops){const i=await espera(ok=>{const r=dial.querySelector('.repl');dial.querySelector('h3').textContent=S.nombre||'Tú';dial.querySelector('h3').hidden=false;dial.querySelector('.tx').hidden=true;dial.querySelector('.pie').hidden=true;r.hidden=false;r.innerHTML='';ops.forEach((o,k)=>{const b=opcion(o[1],k);b.onclick=e=>{e.stopPropagation();FX.clic();ok(k)};r.append(b)});dial.hidden=false;if(FIG['Tú']){PAR.ult='Tú';PAR.k++;if(!PAR.libre)plano('Tú','busto')}acomoda();r.firstChild.focus({preventScroll:true})});
 if(!(id in S.dicho)){S.dicho[id]=i;S.modo[ops[i][0]]=(S.modo[ops[i][0]]||0)+1;guarda()}FIG['Tú']?.gesto('ofrece',1.2);await di(...ops[i][2]);return i}

/* --- panel de trabajo --- */
function pinta(h){panel.hidden=false;panel.innerHTML=h;panel.scrollTop=0;panel.style.animation='none';panel.offsetWidth;panel.style.animation='';acomoda()}
const cierra=()=>{panel.hidden=true;panel.innerHTML='';acomoda()};
const baja_=()=>{panel.scrollTo?.({top:panel.scrollHeight,behavior:calm?'auto':'smooth'})};
function siguePie(c,ok,t='Seguir',nota=''){const d=document.createElement('div');d.className='pie';d.innerHTML=`<span>${nota}</span><button class="go">${t}</button>`;c.append(d);const b=d.lastChild;b.onclick=()=>{FX.clic();ok()};b.focus({preventScroll:true});baja_();return b}
const reac=(n,si)=>{const f=FIG[n];if(!f)return;if(si){f.animo('sonrie').gesto('abre',2.2);f.asiente=true;setTimeout(()=>f.asiente=false,900)}else f.animo('duda').gesto('niega',1.6)};
/* pregunta con respuesta razonada. ops=[[texto,correcta,explicación]] */
async function pregunta(id,concepto,q,ops,quien='',o={}){let n=0;if(quien&&FIG[quien]){if(!o.toma)plano(quien,'busto',{lado:PAR.lado});FIG[quien].animo('sereno')}o.toma?.();const an=FIG[quien]?.nan;
 await espera(ok=>{pinta(`${quien?`<h3>${quien}</h3>`:''}<p class="q">${q}</p><div class="ops"></div><div class="res"></div>`);const c=panel.querySelector('.ops'),res=panel.querySelector('.res');
  mezcla(ops).forEach(([t,si,ex],i)=>{const b=opcion(t,i);c.append(b);b.onclick=()=>{n++;const fb=`<div class="fb${si?'':' mal'}">${quien?`<h4>${quien}</h4>`:''}${ex}</div>`;reac(quien,si);o.alElegir?.(si,n);
    if(si){FX.bien();anota(id,concepto,n);b.classList.add('si');c.querySelectorAll('.op').forEach(x=>{x.disabled=true;if(x!==b)x.hidden=true});res.innerHTML=fb;siguePie(res,ok)}
    else{FX.mal();b.classList.add('no');b.disabled=true;res.innerHTML=fb;baja_()}}});c.firstChild.focus({preventScroll:true})});
 FIG[quien]?.animo(an||'sereno');cierra();return n}
/* elección abierta */
async function elige(q,ops,quien=''){const v=await espera(ok=>{pinta(`${quien?`<h3>${quien}</h3>`:''}<p class="q">${q}</p><div class="ops"></div>`);const c=panel.querySelector('.ops');ops.forEach((t,i)=>{const b=opcion(t,i);b.onclick=()=>{FX.clic();ok(i)};c.append(b)})});cierra();return v}
/* clasificar: piezas=[[texto,grupo,explicación]]; alPoner(grupo,k) puede devolver una promesa con la animación */
async function clasifica(id,concepto,titulo,grupos,piezas,o={}){let k=0,fallas=0;for(const [t,gr,ex] of piezas){let n=0;k++;if(k<=(o.desde||0))continue;await o.antes?.(k-1);
  await espera(ok=>{pinta(`<p class="cu">${titulo} <b style="white-space:nowrap">· ${k} de ${piezas.length}</b></p><p class="pieza">${t}</p><div class="bins"></div><div class="res"></div>`);const c=panel.querySelector('.bins'),res=panel.querySelector('.res');
   grupos.forEach((g,i)=>{const b=document.createElement('button');b.className='claro';b.innerHTML=g;c.append(b);b.onmouseenter=b.onfocus=()=>o.mira?.(i);b.onclick=async()=>{n++;if(i===gr){anota(id+'-'+k,concepto,n);c.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x!==b)x.hidden=true});b.className='si';FX.bien();res.innerHTML=`<div class="fb">${ex}</div>`;baja_();await o.alPoner?.(gr,k-1);siguePie(res,ok)}
     else{fallas++;FX.mal();b.disabled=true;b.className='claro no';o.alFallar?.(i);res.innerHTML='<div class="fb mal">Ahí no encaja. Vuelve a leer y fíjate en qué está afirmando exactamente.</div>';baja_()}}})})}
 cierra();return fallas}
/* unir: pares=[[nombre,pieza]] */
async function une(id,concepto,titulo,pares,o={}){let fallas=0;await espera(ok=>{let sel=null,q=pares.length;const n={};pinta(`<p class="q">${titulo}</p><div class="fichas"></div><div class="casa"></div><div class="res"></div>`);const f=panel.querySelector('.fichas'),c=panel.querySelector('.casa'),res=panel.querySelector('.res');
  for(const p of mezcla(pares)){const b=document.createElement('button');b.className='claro';b.textContent=p[1];b.setAttribute('aria-pressed','false');f.append(b);b.onclick=()=>{FX.clic();sel={p,b};f.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));res.innerHTML='';if(panel.scrollHeight>panel.clientHeight+8)c.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})}}
  pares.forEach((p,i)=>{const b=document.createElement('button');b.innerHTML=`<b>${p[0]}</b><span>…</span>`;c.append(b);b.onmouseenter=b.onfocus=()=>o.mira?.(i);b.onclick=()=>{if(!sel){res.innerHTML='<div class="fb">Primero elige un fragmento de arriba y después su lugar.</div>';baja_();return}n[i]=(n[i]||0)+1;
    if(sel.p[1]===p[1]){FX.bien();anota(id+'-'+i,concepto,n[i]);const d=document.createElement('div');d.innerHTML=`<b>${p[0]}</b><span></span>`;d.lastChild.textContent=p[1];b.replaceWith(d);sel.b.remove();sel=null;res.innerHTML='';o.alUnir?.(i);if(!--q){res.innerHTML='<div class="fb">Fragmento restaurado.</div>';siguePie(res,ok)}else if(panel.scrollHeight>panel.clientHeight+8)panel.scrollTo({top:0,behavior:calm?'auto':'smooth'})}
    else{fallas++;FX.mal();res.innerHTML=`<div class="fb mal">“${sel.p[1]}” no corresponde a ${p[0]}.</div>`;baja_()}}})});cierra();return fallas}
/* respuesta escrita: queda en el papiro */
async function escribe(id,q,ayuda='',o={}){const yo=FIG['Tú'];if(yo&&!o.toma){PAR.libre=false;yo.papT=hojaViva(enCap+1,S.notas[id]);yo.gesto('lee').mira(()=>yo.hojaC||vsum(yo.manoP.D,[0,.02,.1]));planoHoja(yo)}o.toma?.();
 await espera(ok=>{pinta(`<h3>Tu papiro</h3><p class="q">${q}</p>${ayuda?`<p class="cu">${ayuda}</p>`:''}<textarea id="ta-${id}" aria-label="Tu respuesta" placeholder="Escribe aquí tu respuesta"></textarea>`);const ta=panel.querySelector('textarea');ta.value=S.notas[id]||'';let tm=0;ta.oninput=()=>{S.notas[id]=ta.value;guarda();/* lo que se escribe aparece también en la hoja */if(yo?.papT){clearTimeout(tm);tm=setTimeout(()=>hojaViva(enCap+1,ta.value),70)}};const b=siguePie(panel,ok,'Seguir','Se guarda en este dispositivo. Puedes corregirla después en el papiro.');b.blur();panel.scrollTop=0;if(!matchMedia('(pointer:coarse)').matches)ta.focus({preventScroll:true})});
 cierra();if(yo){yo.papT=null;yo.gesto(yo.base).mira(null)}}
/* cita a pantalla completa */
async function cita(t,f){dial.hidden=true;await espera(ok=>{citaE.innerHTML=`<div><blockquote class="${t.length>110?'l':''}">“${t}”</blockquote><cite>${f}</cite><button class="go">Seguir</button></div>`;citaE.hidden=false;acomoda();soplo(12,.05,3);soplo(19,.03,3,.4);citaE.onclick=()=>{FX.clic();ok()};citaE.querySelector('button').focus({preventScroll:true})});citaE.hidden=true;acomoda()}

/* --- etiquetas ancladas a un punto del mundo --- */
const ETQ=new Set();
function rotula(p,html,cls='n',o={}){const el=document.createElement(o.clic?'button':'div');el.className=cls;el.innerHTML=html;if(o.clic)el.onclick=e=>{e.stopPropagation();o.clic()};if(o.aria)el.setAttribute('aria-label',o.aria);etq.append(el);const q={p,el,o,ver:true,quita(){el.remove();ETQ.delete(q)}};ETQ.add(q);return q}
function colocaEtq(){const caj=[];for(const q of ETQ){const p=typeof q.p==='function'?q.p():q.p,r=p?proyecta(p):[0,0,-1];let [x,y,w]=r,pego=false;if(q.o.borde&&p&&(w<=0||x<30||x>W-30||y<120||y>H-24)){pego=true;if(w<=0)x=x<W/2?W:0;x=clamp(x,30,W-30);y=w<=0?H*.42:clamp(y,120,H-24);w=1}if(q.o.tope&&w>0){const m=(q.m||=q.el.offsetWidth/2)+5;if(x<m||x>q.o.tope()-m)w=-1}const v=q.ver&&w>0&&x>-120&&x<W+120&&y>(W<700&&!q.o.clic&&!q.o.dentro?70:-60)&&y<H+90&&(!q.o.max||w<q.o.max);if(q.v!==v){q.v=v;q.el.style.visibility=v?'visible':'hidden'}if(!v)continue;if(q.o.clic||q.o.dentro){x=clamp(x,q.el.offsetWidth/2+8,W-q.el.offsetWidth/2-8);y=clamp(y,q.el.offsetHeight+66,H-(H<480&&!mando.hidden?84:12))}if(q.o.dentro||pego){const w2=q.el.offsetWidth/2,h=q.el.offsetHeight;for(const c of caj)if(Math.abs(c[0]-x)<c[2]+w2&&y-h<c[1]+6&&y>c[1]-c[3]-6)y=c[1]+h+7;caj.push([x,y,w2,h])}q.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${q.o.centro?'-50%':'-100%'})`}}
const quitaEtq=()=>{for(const q of[...ETQ])q.quita()};

/* --- desafíos: meta arriba, mandos abajo --- */
const FLE=Object.fromEntries(Object.entries({l:180,r:0,u:-90,d:90}).map(([k,a])=>[k,`<svg viewBox="0 0 24 24" width="24" height="24" style="display:block;margin:auto;rotate:${a}deg" fill="currentColor" aria-hidden="true"><path d="M7 4l12 8-12 8z"/></svg>`]));
function ponMeta(t,s='',n=-1,tot=0){meta.hidden=!t;meta.innerHTML=t?`<b>${t}</b>${s?`<span>${s}</span>`:''}${tot?`<div class="pts">${Array.from({length:tot},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`:''}`:''}
const TACTIL=matchMedia('(pointer:coarse)').matches;
function ponMandos(bs,om){mando.hidden=false;mando.innerHTML='';for(const b of bs){const e=document.createElement('button');e.innerHTML=(b.t||FLE[b.k])+(b.h?`<kbd>${b.h}</kbd>`:'');e.dataset.k=b.k;if(b.a)e.setAttribute('aria-label',b.a);mando.append(e);e.onpointerdown=v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch{}puls.add(b.k);juego?.tecla?.(b.k,v)};e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>puls.delete(b.k);e.onclick=v=>{if(!v.detail)juego?.tecla?.(b.k,v)}}
 if(om){const e=document.createElement('button');e.className='om';e.textContent=om[0];e.onclick=om[1];mando.append(e)}}
const pal=$('#pal');{const mv=e=>{const r=pal.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=hip(x,y);if(l>1){x/=l;y/=l}palanca.x=x;palanca.y=-y;palanca.on=true;pal.firstChild.style.transform=`translate(${x*38}px,${y*38}px)`},f=()=>{palanca.on=false;palanca.x=palanca.y=0;pal.firstChild.style.transform=''};
 pal.onpointerdown=e=>{e.preventDefault();pal.setPointerCapture(e.pointerId);mv(e)};pal.onpointermove=e=>{if(palanca.on)mv(e)};pal.onpointerup=pal.onpointercancel=f}
/* o: {id,t título,s ayuda,b botones,pal palanca táctil}. Devuelve laureles: 0 si se omitió */
async function juega(o,fabrica){if(SIN3D)return 0;const r=await espera(ok=>{let h=false;const fin=(n=1)=>{if(!h){h=true;ok(Math.round(n))}};ponMeta(o.t,o.s);ponMandos(o.b||[],['Omitir desafío',()=>{FX.clic();fin(0)}]);pal.hidden=!(o.pal&&TACTIL);cv.focus({preventScroll:true});destapa();juego=fabrica(fin)});
 const j=juego;juego=null;j?.libera?.();puls.clear();meta.hidden=mando.hidden=pal.hidden=true;palanca.on=false;if(r){if(o.id)laurel(o.id,r);FX.triunfo()}return r}
const LAU=`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" aria-hidden="true"><path d="M10 18C5 16 3 12 4 6M10 18c5-2 7-6 6-12"/><path fill="currentColor" stroke="none" d="M4 8C1 7 1 4 2 2c2 1 3 3 2 6zM5 12c-3 0-4-2-4-4 2 0 4 1 4 4zM7 15c-3 1-5 0-6-2 2-1 5 0 6 2zM16 8c3-1 3-4 2-6-2 1-3 3-2 6zM15 12c3 0 4-2 4-4-2 0-4 1-4 4zM13 15c3 1 5 0 6-2-2-1-5 0-6 2zM5 6c0-3 2-4 4-4 0 2-1 4-4 4zM15 6c0-3-2-4-4-4 0 2 1 4 4 4z"/></svg>`;
const laureles=(n,tot=3)=>`<span class="lau" role="img" aria-label="${n} de ${tot} laureles">${Array.from({length:tot},(_,i)=>`<span style="color:${i<n?'var(--lau,#ffc83d)':'#8886'}">${LAU}</span>`).join('')}</span>`;

/* --- puntero sobre la escena --- */
cv.addEventListener('pointerdown',e=>{if(!dial.hidden){sigueLinea();return}try{cv.setPointerCapture(e.pointerId)}catch{}juego?.baja?.(e.clientX,e.clientY,e)});
cv.addEventListener('pointermove',e=>juego?.mueve?.(e.clientX,e.clientY,e));
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>juego?.sube?.(e.clientX,e.clientY,e));
cv.addEventListener('wheel',e=>juego?.rueda?.(e.deltaY),{passive:true});
addEventListener('keydown',e=>{if(e.repeat||escribiendo(e))return;const v=!panel.hidden?panel:!dial.hidden?dial:null;if(!v)return;if(/^[1-4]$/.test(e.key)){const b=v.querySelectorAll('.op:not([hidden]):not(:disabled)')[e.key-1];if(b){e.preventDefault();b.click()}}else if((e.key==='Enter'||e.key===' ')&&v===dial&&document.activeElement?.tagName!=='BUTTON'&&LIN.ok){e.preventDefault();sigueLinea()}});

/* --- pasear en tercera persona --- */
function paseo({f,suelo=()=>0,cols=[],tras=[],lim,puntos=[],alLlegar,g0=0,dist=4.4,alto=.20}){let cg=g0,ci=alto,di_=dist,dest=null,ar=null,cer=null,zan=0;const e={quieto:false,arr:0};const marcas=new Map();
 const choca=(x,z)=>{for(const c of cols){if(c.length===3){const dx=x-c[0],dz=z-c[1],d=hip(dx,dz);if(d<c[2]&&d>0){x=c[0]+dx/d*c[2];z=c[1]+dz/d*c[2]}}else if(x>c[0]&&x<c[2]&&z>c[1]&&z<c[3]){const m=[x-c[0],c[2]-x,z-c[1],c[3]-z],i=m.indexOf(Math.min(...m));if(i===0)x=c[0];else if(i===1)x=c[2];else if(i===2)z=c[1];else z=c[3]}}return[clamp(x,lim[0],lim[2]),clamp(z,lim[1],lim[3])]};
 /* tras: cosas por donde no se camina, pero que taparian la vista (velas y mastiles) */const tapa=(x,z)=>[...cols,...tras].some(c=>c.length===3?c[2]>1&&hip(x-c[0],z-c[1])<c[2]-.2:x>c[0]+.2&&x<c[2]-.2&&z>c[1]+.2&&z<c[3]-.2);
 const boton=rotula(()=>cer&&!e.quieto?vsum(cer.f?cer.f.cabeza:cer.p,[0,.42,0]):null,'','',{clic:()=>e.entra()});boton.ver=false;
 for(const p of puntos)marcas.set(p.id,rotula(()=>vsum(p.f?p.f.cabeza:p.p,[0,.46,0]),'<i>?</i>','m',{borde:true}));
 e.marca=(id,ya)=>{const m=marcas.get(id);if(m){m.el.className=ya?'m ya':'m';m.el.innerHTML=ya?'<i>✓</i>':'<i>?</i>'}};
 e.entra=()=>{if(e.quieto||!cer)return;const c=cer;FX.clic();e.quieto=true;f.vel=0;dest=null;puls.clear();boton.ver=false;marcas.forEach(m=>m.ver=false);mando.hidden=meta.hidden=pal.hidden=true;alLlegar(c)};
 e.sigue=()=>{e.quieto=false;cer=null;marcas.forEach(m=>m.ver=true);dire.sigue=camara;cg=f.g;pal.hidden=!TACTIL;e.alVolver?.()};
 e.tecla=(k,ev)=>{if((k==='Enter'||k===' '||k==='e'||k==='E')&&cer&&!e.quieto&&document.activeElement?.tagName!=='BUTTON'){ev?.preventDefault?.();e.entra()}};
 e.baja=(x,y)=>{if(!e.quieto)ar={x,y,cg,ci,m:0}};e.mueve=(x,y)=>{if(!ar)return;ar.m=Math.max(ar.m,hip(x-ar.x,y-ar.y));if(ar.m>7){cg=ar.cg-(x-ar.x)*.0052;ci=clamp(ar.ci+(y-ar.y)*.004,-.12,.85);e.arr=2.5}};
 e.sube=(x,y)=>{if(ar&&ar.m<=7&&!e.quieto){const q=aPlano(x,y,f.p[1]);if(q&&vdis(q,f.p)<60)dest=choca(q[0],q[2])}ar=null};e.rueda=d=>di_=clamp(di_+d*.004,2.6,8);
 let atas=0;
 e.paso=dt=>{e.arr=Math.max(0,e.arr-dt);if(e.quieto)return;let [ex,ey]=ejes(),dx=0,dz=0,v=0;if(ex||ey){dest=null;const s=Math.sin(cg),c=Math.cos(cg);dx=-ex*c+ey*s;dz=ex*s+ey*c;v=hip(ex,ey)*3.5}else if(dest&&!e.quieto){dx=dest[0]-f.p[0];dz=dest[1]-f.p[2];const d=hip(dx,dz);if(d<.12||atas>.6){dest=null;atas=0;dx=dz=0}else{v=Math.min(3.5,d*4);dx/=d;dz/=d}}
  if(v){const l=hip(dx,dz),x0=f.p[0],z0=f.p[2],[x,z]=choca(x0+dx/l*v*dt,z0+dz/l*v*dt),r=hip(x-x0,z-z0);atas=r<v*dt*.25?atas+dt:0;f.p[0]=x;f.p[2]=z;f.giroT=Math.atan2(dx,dz);f.vel=Math.min(v,r/dt+.2);zan-=dt*f.vel;if(zan<0){zan=1.05;FX.paso()}}else f.vel=0;
  f.p[1]=cerca(f.p[1],suelo(f.p[0],f.p[2]),14,dt);
  if(!e.quieto){let b=null,bd=2.5;for(const p of puntos){const q=p.f?p.f.p:p.p,d=hip(q[0]-f.p[0],q[2]-f.p[2]);if(d<(p.r||bd)&&d<bd){b=p;bd=d}}if(b!==cer){cer=b;boton.ver=!!b;marcas.forEach((m,id)=>m.ver=!b||id!==b.id);if(b){boton.el.textContent=b.hecho?`Volver a conversar`:`Conversar con ${b.quien}`;FX.clic();f.mira(b.f||null)}else f.mira(null)}}};
 const camara=dt=>{if(!e.arr&&f.vel>.5&&!ar){let d=((f.g-cg+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(d)<2.5)cg+=d*(1-Math.exp(-dt*(dest?1.5:.9)))}const F=[Math.sin(cg),0,Math.cos(cg)],h=vsum(f.p,[0,1.5,0]);let D=di_;for(let t=.3;t<=1;t+=.1)if(tapa(h[0]-F[0]*di_*t,h[2]-F[2]*di_*t)){D=Math.max(1.5,di_*(t-.12));break}
  const p=vsum(h,[-F[0]*D*Math.cos(ci),D*Math.sin(ci)+.18,-F[2]*D*Math.cos(ci)]);p[1]=Math.max(p[1],suelo(p[0],p[2])+.35);cam.p=vcerca(cam.p,p,dt>.2?99:7,dt);cam.m=vcerca(cam.m,vsum(h,vesc(F,1.1)),dt>.2?99:9,dt);cam.fov=cerca(cam.fov,.80,4,dt);cam.giro=0;cam.enf=[D+1,14,.55,.85];E.foco=vsum(f.p,vesc(F,7));E.amb.somR=21};
 e.camara=camara;e.libera=()=>{boton.quita();marcas.forEach(m=>m.quita())};pal.hidden=!TACTIL;return e}

/* --- llegar a un lugar: tarjeta, construcción y toma de presentación --- */
function oculta(){dial.hidden=panel.hidden=meta.hidden=mando.hidden=pal.hidden=citaE.hidden=true;$('#lente').hidden=true;LIN.ok=null;puls.clear();acomoda()}
/* sin 3D: una escena que acepta cualquier pedido y no hace nada, para que el relato siga igual */
const nada_=()=>Promise.resolve(),escenaVacia=()=>new Proxy({t:0,act:[],figs:[],amb:ambiente({}),fun:[0,0,0,0],foco:[0,0,0],lente:null,libera(){},tomas:new Proxy({},{get:()=>nada_})},{get:(o,k)=>k in o?o[k]:nada_});
async function monta(n,o={}){const L=LUGARES[n];quitaEtq();TW=[];juego=null;$('#lente').hidden=true;const vieja=E;FIG={};Object.assign(PAR,{a:null,b:null,ult:'',k:0,lado:1,libre:false,fija:false});dire.sigue=null;dire.b=null;
 if(SIN3D){E=escenaVacia();E.n=n}
 else{const mia=E=new Escena(L.amb||{});E.figs=[];E.tomas={};E.n=n;vieja?.libera();
  const lis=[...((typeof L.elenco==='function'?L.elenco(o):L.elenco)||[]),...(o.elenco||[])].map(k=>ELENCO[k]).filter(Boolean),pr=preparaFiguras(lis);await respira();await L.arma(mia,o);await pr;
  if(E!==mia){mia.libera();return new Promise(()=>{})}await L.puebla?.(mia,o)}
 musicaDe(L.mus||{});sonidos(L.son)}
const muestra_=o=>{(o?.entrada||E.entrada)?.();if(!SIN3D){dirige(0);mideCam(T);revela(E,T)}};
/* ir a otro lugar con un fundido; con deja:true se conserva el anterior para volver sin esperar */
const GUARDA=[];
async function cambia(n,o={}){const mio=turno;if(SIN3D){await monta(n,o);return}dial.hidden=true;acomoda();await anima(.4,k=>velo=k);if(o.deja){GUARDA.push({E,FIG});E=null}
 const t=setTimeout(()=>{if(mio!==turno)return;carta.className='lleno';carta.onclick=null;carta.innerHTML='<div class="pie"><span class="carga" role="status" aria-label="Preparando el lugar"><i></i></span></div>';carta.hidden=false},500);
 await monta(n,o);clearTimeout(t);if(mio!==turno)return new Promise(()=>{});carta.hidden=true;carta.classList.remove('lleno');muestra_(o);anima(.7,k=>velo=1-k)}
async function regresa(f){if(SIN3D){await f?.();return}dial.hidden=true;acomoda();await anima(.4,k=>velo=k);const g=GUARDA.pop();quitaEtq();TW=[];juego=null;$('#lente').hidden=true;E.libera();E=g.E;FIG=g.FIG;E.lente=null;dire.sigue=null;const L=LUGARES[E.n];musicaDe(L.mus||{});sonidos(L.son);await f?.();anima(.7,k=>velo=1-k)}
async function llega(fecha,titulo,texto,lugar,o={}){const mio=turno;oculta();velo=1;carta.className='lleno';carta.innerHTML=`<span class="f">${fecha}</span><h2>${titulo}</h2><p>${texto}</p><div class="pie"><span class="carga" role="status" aria-label="Preparando el lugar"><i></i></span></div>`;carta.hidden=false;await respira(40);
 if(lugar){await monta(lugar,o);if(mio!==turno)return new Promise(()=>{});muestra_(o);carta.classList.remove('lleno');anima(1.3,k=>velo=1-k)}
 await espera(ok=>{const p=carta.querySelector('.pie');p.innerHTML='<button class="go">Seguir</button>';const b=p.firstChild;b.focus({preventScroll:true});carta.onclick=()=>{FX.clic();ok()}});carta.hidden=true;velo=0}
/* fundido a negro, cambio, y vuelta */
async function funde(f,s=.45){await anima(s,k=>velo=k);await f?.();await anima(s,k=>velo=1-k)}
const luzA=(o,dur=2)=>{const a=E.amb,b=ambiente({...a,...o});return anima(dur,k=>{const r=a.somR;E.amb=mezclaAmb(a,b,k);E.amb.somR=r})};
