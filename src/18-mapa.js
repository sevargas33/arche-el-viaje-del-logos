/* ============ PORTADA, MAPA, PAPIRO Y MENÚS ============ */
const HUD=$('#hud'),HOME=$('#home'),MAPA=$('#map'),LISTA=$('#lista');
let enCap=-1;                                                       // parada en curso; -1 en la portada y el mapa

/* --- cuánto se ha avanzado --- */
const DE=(i,id)=>id.startsWith(`c${i+1}-`);
const respDe=i=>Object.entries(S.resp).filter(([k])=>DE(i,k)).map(x=>x[1]);
const aciertos=i=>{const r=respDe(i);return r.length?`${r.filter(x=>x.n===1).length} de ${r.length} a la primera`:'Completado'};
/* laureles: los del desafío de la parada; si no hay o se omitió, los de las respuestas */
const LAURDE=[null,'lente','grua','gota','cosmos','aire','rio',null,'atomos','debate',null];
const laur=i=>{const v=S.laurel[LAURDE[i]];if(v)return v;const r=respDe(i);if(!r.length)return 1;const p=r.filter(x=>x.n===1).length/r.length;return p>=.85?3:p>=.6?2:1};
const ICO=['<path d="M22 6v20M10 10h24l-3 14H13zM6 30h32l-5 8H12z"/>','<path d="M25 4L11 25h10l-4 15 16-22H22z"/>','<path d="M4 16L22 5l18 11zM8 18h6v17H8zM19 18h6v17h-6zM30 18h6v17h-6zM5 36h34v4H5z"/>','<path d="M22 4c8 12 13 18 13 24a13 13 0 01-26 0C9 22 14 16 22 4z"/>','<path d="M22 23a3.500 3.500 0 117 0a7.500 7.500 0 11-15 0a11.500 11.500 0 1123 0a15.500 15.500 0 01-29 8" fill="none" stroke-width="4" stroke-linecap="round" stroke="currentColor"/>','<path d="M5 14h22a5 5 0 10-5-5M5 22h30M5 30h22a5 5 0 11-5 5" fill="none" stroke-width="4" stroke-linecap="round" stroke="currentColor"/>','<path d="M23 3c2 9 12 13 12 25a13 13 0 01-26 0c0-7 5-9 6-15 4 2 5 6 5 9 4-5 5-11 3-19z"/>','<circle cx="22" cy="22" r="17"/>','<circle cx="13" cy="14" r="7"/><circle cx="31" cy="14" r="7"/><circle cx="22" cy="31" r="7"/>','<path d="M4 7h22v16H15l-6 7v-7H4zM29 15h11v16h-4v7l-7-7H17v-5h12z"/>','<path d="M9 5h24v28a6 6 0 006 6H15a6 6 0 01-6-6zM14 12h14v3H14zM14 19h14v3H14zM14 26h9v3h-9z" fill-rule="evenodd"/>'];
const icono=i=>`<svg class="ic" viewBox="0 0 44 44" fill="currentColor" aria-hidden="true">${ICO[i]}</svg>`;

/* sin gráficos 3D: una copa pintada con la figura de cada parada, y una greca alrededor */
const TON=$('#tondo');
function tondo(i){if(!SIN3D)return;const N=26,R=(k,x,y)=>{const a=(k+x)/N*TAU,r=38.6+y*7.2;return(50+Math.cos(a)*r).toFixed(2)+' '+(50+Math.sin(a)*r).toFixed(2)};let d='';for(let k=0;k<N;k++)d+='M'+[[0,0],[0,1],[.74,1],[.74,.36],[.37,.36],[.37,.66]].map(q=>R(k,...q)).join('L');
 TON.hidden=false;TON.innerHTML=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#cc6a34"/><circle cx="50" cy="50" r="48.200" fill="none" stroke="#1b1210" stroke-width=".7"/><circle cx="50" cy="50" r="38.300" fill="#17100d" stroke="#1b1210" stroke-width="1.200"/><path d="${d}" fill="none" stroke="#1b1210" stroke-width="1.250"/><circle cx="50" cy="50" r="35.600" fill="none" stroke="#cc6a34" stroke-width=".6"/><g transform="translate(50 50) scale(1.180) translate(-22 -22)" fill="#dd7f47" color="#dd7f47">${ICO[i]}</g></svg>`;acomoda()}

/* deja todo en cero antes de ir a otra parte: lo que esperaba una respuesta ya no continúa */
function limpia(){turno++;enCap=-1;const j=juego;juego=null;try{j?.libera?.()}catch{}while(GUARDA.length)GUARDA.pop().E.libera();HOME.hidden=MAPA.hidden=true;oculta();quitaEtq();TW=[];carta.hidden=true;carta.className='';carta.onclick=null;if(E&&!SIN3D)E.lente=null}
const barra=(t,donde)=>{HUD.hidden=false;$('#bMapa span').textContent=t;$('#bMapa').setAttribute('aria-label',t);$('#donde').textContent=donde};

/* --- portada --- */
async function inicio(){limpia();const mio=turno;velo=1;HUD.hidden=true;HOME.hidden=false;$('#bIni').textContent=Object.keys(S.hechos).length||Object.keys(S.camino).length?'Continuar el viaje':'Comenzar el viaje';$('#sin3d').hidden=!SIN3D;$('#poco').hidden=SIN3D||!POCO.matches||!!S.mov;acomoda();if(SIN3D){tondo(2);return}
 await monta('mileto',{hora:'portada'});if(mio!==turno)return;tomaPortada();anima(2.2,k=>velo=1-k).then(()=>{preparaResto();if(!Object.keys(S.hechos).length&&!Object.keys(S.camino).length)adelanta(LUGARES.mileto.elenco({}))})}
const tomaPortada=()=>toma([-.95,2.25,5.6],[2.15,1.95,11.6],{fov:.76,prof:60,dof:.3,emp:.03,der:[.03,.006,0]});

/* --- mapa en relieve y lista de paradas --- */
async function mapa(desde=-1){limpia();const mio=turno,sig=CAPS.findIndex((_,i)=>!S.hechos[i]),aqui=sig<0?10:sig;velo=1;barra('Portada','');MAPA.hidden=false;
 LISTA.innerHTML=`<h2>${sig<0?'Viaje completo':'Tu viaje'}</h2><p>${sig<0?'El papiro está completo. Ábrelo para revisar y copiar tu trabajo.':'Once paradas, del puerto de Mileto a tu propia respuesta.'}</p><ol></ol>`;
 const ol=LISTA.querySelector('ol');let navega=false;
 CAPS.forEach((c,i)=>{const ya=S.hechos[i],abre=S.libre||i<=aqui||ya,li=document.createElement('li'),b=document.createElement('button');b.id='cap-'+(i+1);b.disabled=!abre;b.className=i===sig?'sig':ya?'ya':'';
  b.innerHTML=`${icono(i)}<b>${c.n}</b><small>${ya?`${c.l}. ${aciertos(i)}`:abre?`${c.l}, ${c.f}`:'Se abre al terminar la parada anterior'}</small>${ya?laureles(laur(i)):''}`;
  b.onclick=()=>juegaCap(i);const ve=()=>{if(!SIN3D&&!navega&&E?.nv&&!TACTIL)E.mira_(DONDE[i],1.2)};b.onmouseenter=ve;b.onfocus=ve;li.append(b);ol.append(li)});
 acomoda();LISTA.scrollTop=0;const s=LISTA.querySelector('.sig');if(s&&aqui>3)LISTA.scrollTop=s.offsetTop-LISTA.clientHeight/2+30;if(SIN3D){tondo(aqui);return}
 await monta('mapa');if(mio!==turno)return;
 const a=desde>=0?DONDE[desde]:DONDE[aqui],b=DONDE[aqui];E.nv.p=LL(...muelle(a));E.mira_(sig<0&&a===b?'todo':a,0);
 /* un nombre se muestra solo si cabe entero junto a la lista */
 const cabe={tope:()=>ancho_()?LISTA.offsetLeft:W};
 for(let i=0;i<aqui;i++){const r=E.rutas[DONDE[i]+'-'+DONDE[i+1]];if(r&&!(i===desde&&a!==b))r.on=true}
 for(const n in LUG){const jo=JON.includes(n),p=vsum(E.hitos[n].p,[0,jo?.05:.36,0]);rotula(()=>!!E.zoom===jo?p:null,n,'n'+(n===b?' sol':''),cabe)}
 for(const [t,lo,la] of[['Jonia',27.9,38.2],['Asia Menor',32.6,39.2],['Egipto',29.6,31.35],['Fenicia',35.2,33.2]])rotula(()=>E.zoom?null:LL(lo,la,.5),t,t==='Jonia'?'n sol':'n le',cabe);
 anima(.9,k=>velo=1-k);if(a!==b){navega=true;await pausa(.7);FX.brisa();const j=[a,b].every(n=>JON.includes(n));if(!j)await E.mira_(b,2.2);await E.navega(a,b);navega=false;FX.gota()}}

/* --- jugar una parada de principio a fin --- */
async function juegaCap(i){limpia();const mio=turno,c=CAPS[i];audio();FX.clic();S.visto=true;enCap=i;barra('Mapa',c.n);tondo(i);
 try{await c.run()}catch(e){if(mio!==turno)return;console.error(e);limpia();enCap=i;await fallo();return}
 if(mio!==turno)return;S.hechos[i]=1;guarda();
 if(c.s){/* la hoja vuelve a lo ya escrito y muestra la palabra recién anotada */const yo=FIG['Tú'];if(yo&&!SIN3D){yo.papN=i+1;yo.gesto('lee').mira(()=>yo.hojaC);planoHoja(yo,{punto:[[110,185],[160,300],[390,70],[400,215],[404,392],[450,478]][i-3]})}await di(`|Queda escrito en tu papiro: <b>${c.s}: ${SABIOS[c.s].a.toLowerCase()}</b>.`)}oculta();FX.triunfo();const l=`${laureles(laur(i))}<br>${aciertos(i)}.`;
 if(i<10){await llega('Parada completa',c.n,`${l} Próximo destino: ${CAPS[i+1].l}.`);mapa(i)}
 else{await llega('Fin del viaje','La pregunta sigue abierta',`${l}<br>La filosofía no nació como un conjunto de respuestas, sino como una búsqueda con razones. Tu papiro guarda la tuya.`);mapa();papiro()}}
const fallo=()=>espera(ok=>{carta.className='lleno';carta.hidden=false;carta.innerHTML='<h2>Algo se detuvo</h2><p>Esta parada no pudo continuar. Tus respuestas están guardadas. Si se repite, elige una imagen más liviana en Ajustes.</p><div class="pie"><button class="go">Volver al mapa</button></div>';carta.querySelector('button').onclick=()=>{ok();mapa()}});

/* --- ventanas --- */
const abre=(t,h,alCerrar)=>{puls.clear();dlg.innerHTML=`<header><h2>${t}</h2><button id="cie">Cerrar</button></header><main>${h}</main>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.onclose=alCerrar||null;$('#cie').onclick=()=>dlg.close()};

/* retrato en 3D: una escena aparte con una sola figura, dibujada y copiada en el mismo instante para que no se note */
const RETR={};let filaR=Promise.resolve();
const retrato=(k,o,fondo)=>SIN3D?Promise.resolve(null):RETR[k]??=filaR=filaR.then(async()=>{await Promise.all([0,FINO].flatMap(f=>[pideMalla('k',o.cuerpo||{},f),pideMalla('c',o.cabeza||{},f)]));
 const E0=E,c0={...cam},F=E=new Escena({sol:[-.60,.42,.68],cSol:[3.1,2.6,1.95],cCie:[.52,.60,.80],cSue:[.44,.34,.28],cen:fondo,hor:fondo,halo:[0,0,0],nie:fondo,nieS:fondo,np:[0,0,0,0],nub:[0,.3,.05,0],gr:[.52,1.06,.40,.10],ray:0});F.figs=[];
 const e=o.e||1,cy=1.50*e;Object.assign(cam,{p:[.30,cy+.04,1.9],m:[0,cy+.035,0],fov:.262,giro:0,dx:0,dy:0,enf:[1.9,1,0,.8],tem:0});const f=new Figura(F,{...o,g:.42,baston:0,papiro:0,gesto:'reposo',animo:o.animo||'sereno'});f.mira(()=>[.5,cy+.1,3]);for(let i=0;i<26;i++)f.paso(.04);f.ca.cara[2]=0;
 F.foco=[0,cy,0];F.amb.somR=3;const c=aparte(396,504,()=>asienta(F,2,14));F.libera();E=E0;Object.assign(cam,c0);await respira();return c});
const FONDOS={Tales:'#14507e',Anaximandro:'#3b2a5c',Anaxímenes:'#2f7488',Heráclito:'#7c2a1e',Parménides:'#24272f',Demócrito:'#b07718'},linF=h=>linC(h).map(v=>v*.9);
const ponRetratos=()=>dlg.querySelectorAll('canvas[data-s]').forEach(async c=>{const k=c.dataset.s,r=await(k[0]==='y'?retrato(k,APRENDIZ[+k[1]],linF(['#1f5a78','#7a3524','#3d5a34','#6a3f63'][+k[1]])):retrato(k,{...ELENCO[k],animo:k==='Demócrito'?'rie':k==='Heráclito'||k==='Parménides'?'severo':'sereno'},linF(FONDOS[k])));if(r&&c.isConnected){c.width=r.width;c.height=r.height;c.getContext('2d').drawImage(r,0,0)}});

/* --- quién juega --- */
function quien(alSeguir){const ini=S.cara;abre(alSeguir?'¿Quién emprende el viaje?':'Tu personaje',`<section><p>Elige quién llevará el papiro.</p><div class="caras">${APRENDIZ.map((_,i)=>`<button aria-pressed="${i===S.cara}" aria-label="Aprendiz ${i+1}">${SIN3D?`<span style="display:block;padding:26px 10px;text-align:center">Aprendiz ${i+1}</span>`:`<canvas width="264" height="336" data-s="y${i}"></canvas>`}</button>`).join('')}</div><label for="nom">Tu nombre, si quieres que aparezca en los diálogos</label><input type="text" id="nom" maxlength="24" autocomplete="off"><p class="cu">Se guarda solo en este dispositivo.</p></section><div class="fila"><button class="go" id="va">${alSeguir?'Partir a Mileto':'Listo'}</button></div>`);
 const n=$('#nom');n.value=S.nombre||'';n.oninput=()=>{S.nombre=n.value.replace(/[<>&"]/g,'').trim();guarda()};n.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#va').click()}};
 const B=[...dlg.querySelectorAll('.caras button')];B.forEach((b,i)=>b.onclick=()=>{S.cara=i;guarda();FX.clic();B.forEach((x,j)=>x.setAttribute('aria-pressed',i===j))});ponRetratos();
 $('#va').onclick=()=>{dlg.close();if(alSeguir)alSeguir();else if(S.cara!==ini&&!HOME.hidden)inicio()}}

/* --- el papiro: lo aprendido y lo escrito --- */
const HALL={ΛΑΓΟΣ:'Liebre',ΛΥΓΟΣ:'Mimbre',ΜΟΘΟΣ:'Fragor de batalla'};
const porConcepto=()=>{const o={};for(const r of Object.values(S.resp)){(o[r.c]??=[0,0])[1]++;if(r.n===1)o[r.c][0]++}return o};
function papiro(){const n=Object.keys(S.hechos).map(Number),sab=CAPS.map((c,i)=>c.s&&S.hechos[i]?c.s:0).filter(Boolean),glo=GLOS.filter(x=>S.hechos[x[2]-1]),ha=Object.keys(S.hallado).filter(k=>HALL[k]),pc=Object.entries(porConcepto()),nt=Object.keys(PREGS).filter(k=>S.hechos[k.slice(1)-1]||k in S.notas),mo=S.modo,mt=(mo.asombro||0)+(mo.duda||0)+(mo.rigor||0);
 abre('Tu papiro',(!n.length&&!nt.length&&!pc.length?'<p>Todavía está en blanco. Cada parada del viaje escribirá aquí sus conceptos, sus filósofos y tus propias respuestas.</p>':'')+
 (nt.length?`<section><h3>Mis respuestas</h3>${nt.map(k=>`<div class="nota"><label for="ed-${k}">${PREGS[k]}</label><textarea id="ed-${k}" data-n="${k}"></textarea></div>`).join('')}</section>`:'')+
 (sab.length?`<section><h3>Los que preguntaron primero</h3>${sab.map(k=>{const s=SABIOS[k];return `<div class="sab${SIN3D?' sin':''}">${SIN3D?'':`<canvas width="264" height="336" data-s="${k}" role="img" aria-label="Retrato de ${k}"></canvas>`}<h4>${k}</h4><small>${s.l}, ${s.f}</small><p><b>Arché:</b> ${s.a}.</p><p><b>Qué explica:</b> ${s.e}</p><p><b>Idea clave:</b> ${s.k}.</p><q>${s.q}</q><small>${s.s}</small></div>`}).join('')}</section>`:'')+
 (glo.length||ha.length?`<section><h3>Palabras del viaje</h3><dl>${glo.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}${ha.map(k=>`<div><dt lang="el">${k}</dt><dd>${HALL[k]}. La encontraste en la tablilla del escriba: sin vocales, también cabía.</dd></div>`).join('')}</dl></section>`:'')+
 (pc.length?`<section><h3>Comprensión a la primera</h3>${pc.map(([c,[a,b]])=>`<div class="barra"><span>${c}</span><span>${a} de ${b}</span><div><i style="width:${a/b*100}%"></i></div></div>`).join('')}</section>`:'')+
 (mt?`<section><h3>Tu manera de preguntar</h3><p class="cu">Según lo que elegiste decir en las conversaciones. Ninguna es la correcta.</p>${[['asombro','Desde el asombro'],['duda','Desde la duda'],['rigor','Desde el rigor']].map(([k,t])=>`<div class="barra"><span>${t}</span><span>${mo[k]||0} de ${mt}</span><div><i style="width:${(mo[k]||0)/mt*100}%"></i></div></div>`).join('')}</section>`:'')+
 (nt.length||pc.length?'<div class="fila"><button class="go" id="cop">Copiar mi trabajo</button><span id="copm" role="status">Para pegarlo en un correo o documento.</span></div>':''));
 ponRetratos();dlg.querySelectorAll('textarea').forEach(t=>{t.value=S.notas[t.dataset.n]||'';t.oninput=()=>{S.notas[t.dataset.n]=t.value;guarda()}});
 const b=$('#cop');if(b)b.onclick=async()=>{const t=['ARCHÉ, EL VIAJE DEL LOGOS',...(S.nombre?[S.nombre]:[]),`Paradas completas: ${n.length} de 11`,'','COMPRENSIÓN A LA PRIMERA',...pc.map(([c,[a,q]])=>`- ${c}: ${a} de ${q}`),'','MIS RESPUESTAS',...nt.map(k=>`${PREGS[k]}\n${S.notas[k]?.trim()||'(sin responder)'}\n`)].join('\n');
  try{await navigator.clipboard.writeText(t);$('#copm').textContent='Copiado.'}catch{let a=$('#copt');if(!a){a=document.createElement('textarea');a.id='copt';a.readOnly=true;b.parentNode.after(a)}a.value=t;a.focus();a.select();$('#copm').textContent='Tu navegador no permitió copiar. Selecciona el texto de abajo y cópialo.'}}}

/* --- para la clase --- */
function docente(){abre('Para la clase',`<section><p>Cada parada cubre un contenido de la unidad y cierra con una pregunta abierta que queda escrita en el papiro. El papiro registra qué se comprendió al primer intento, por contenido, y se puede copiar para entregarlo.</p></section>
 <section><h3>Abrir todas las paradas</h3><p>Útil para proyectar o para trabajar una sola parada por clase.</p><p class="fila" style="margin-top:10px"><button id="lib" aria-pressed="${S.libre}">${S.libre?'Volver al orden del viaje':'Abrir todas las paradas'}</button></p></section>
 <section class="guia"><h3>Qué trabaja cada parada</h3>${CAPS.map(c=>`<div><b>${c.n}.</b> ${c.ob} <span>${c.ref}.</span></div>`).join('')}</section>
 <section><h3>Controles</h3><p>Todo se juega con mouse, pantalla táctil o teclado: flechas o WASD para moverse, Enter para conversar, números para elegir una respuesta. Cada desafío se puede omitir sin perder el contenido: el relato cuenta lo que ahí se descubría.</p></section>
 <section><h3>Laureles y réplicas</h3><p>Los laureles premian el desafío de cada parada o, donde no hay, las respuestas al primer intento. En las conversaciones aparecen réplicas para elegir: ninguna es la correcta. Muestran si cada estudiante tiende a preguntar desde el asombro, la duda o el rigor, y el final del viaje lo recoge.</p></section>
 <section><h3>Empezar de cero</h3><p>Borra el avance y las respuestas de este dispositivo. No se puede deshacer.</p><p class="fila" style="margin-top:10px"><button id="bor">Borrar mi avance</button></p></section>`);
 $('#lib').onclick=()=>{S.libre=!S.libre;guarda();docente();if(!MAPA.hidden)mapa()};
 let seg=false;$('#bor').onclick=e=>{if(!seg){seg=true;e.target.textContent='Sí, borrar todo';e.target.className='go';return}Object.assign(S,{hechos:{},resp:{},notas:{},libre:false,visto:false,nombre:'',cara:0,modo:{asombro:0,duda:0,rigor:0},dicho:{},laurel:{},hallado:{},camino:{}});guarda();dlg.close();inicio()}}

/* --- ajustes --- */
const son=()=>{$('#bSon').setAttribute('aria-pressed',S.son);$('#bSon').setAttribute('aria-label',S.son?'Silenciar':'Activar sonido')};
const cambiaSon=()=>{S.son=!S.son;guarda();audio();son()};
function ajustes(){abre('Ajustes',`${SIN3D?'<section><p>Este equipo o navegador no permite gráficos 3D. El viaje funciona con diálogos y preguntas.</p></section>':`<section><h3>Imagen</h3><p>Si el movimiento se siente cortado, elige una calidad más liviana.</p><div class="sel" style="margin-top:12px" role="group" aria-label="Calidad de imagen">${[['auto','Automática'],['liviana','Liviana'],['media','Media'],['alta','Alta']].map(([k,t])=>`<button data-g="${k}" aria-pressed="${S.grafica===k}">${t}</button>`).join('')}</div></section>`}
 <section><h3>Movimiento</h3><p>Reducido quita los desplazamientos de cámara, los temblores y las transiciones.</p><div class="sel" style="margin-top:12px" role="group" aria-label="Movimiento">${[['completo','Completo'],['reducido','Reducido']].map(([k,t])=>`<button data-m="${k}" aria-pressed="${(k==='reducido')===calm}">${t}</button>`).join('')}</div></section>
  <section><h3>Sonido</h3><div class="sel"><button id="ajS" aria-pressed="${S.son}">${S.son?'Activado':'Silenciado'}</button></div></section>
 <section><h3>Tu personaje</h3><div class="sel"><button id="ajP">Cambiar aspecto o nombre</button></div><p class="cu" style="margin-top:8px">El aspecto cambia al entrar a la siguiente escena.</p></section>
 <section><h3>Para la clase</h3><div class="sel"><button id="ajD">Ver la guía docente</button></div></section>`);
 dlg.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S.grafica=b.dataset.g;delete S.nit;delete S.cal;delete S.ies;ies=ESC0;niv=S.grafica==='auto'?ESCALA[ies][0]:NIVEL.findIndex(x=>x.n===S.grafica);veto={};ensayo=null;noBaja=0;guarda();armaRT();if(E?.objs?.length)asienta(E,T,10);dlg.querySelectorAll('[data-g]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 dlg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.mov=b.dataset.m;guarda();ponCalma();dlg.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('#ajS').onclick=e=>{cambiaSon();e.target.setAttribute('aria-pressed',S.son);e.target.textContent=S.son?'Activado':'Silenciado'};$('#ajP').onclick=()=>quien();$('#ajD').onclick=docente}

/* --- botones fijos --- */
$('#bIni').onclick=()=>{audio();FX.clic();const nue=!Object.keys(S.hechos).length&&!Object.keys(S.camino).length;if(S.libre||!nue)mapa();else quien(()=>juegaCap(0))};
$('#poco button').onclick=()=>{FX.clic();S.mov='completo';guarda();ponCalma();$('#poco').style.visibility='hidden';/* conserva su espacio: los botones no se corren */$('#bIni').focus({preventScroll:true});if(E?.objs?.length)tomaPortada()};
$('#bDoc').onclick=docente;$('#bPap').onclick=papiro;$('#bAju').onclick=ajustes;$('#bSon').onclick=cambiaSon;
$('#bMapa').onclick=()=>{if(!MAPA.hidden||enCap<0){inicio();return}
 abre('¿Dejar esta parada?',`<section><p>Tus respuestas ya están guardadas, pero la parada comenzará de nuevo${enCap===0?' desde los encuentros que te faltan':''}.</p></section><div class="fila"><button class="go" id="siS">Ir al mapa</button><button id="noS">Seguir aquí</button></div>`);$('#siS').onclick=()=>{dlg.close();mapa()};$('#noS').onclick=()=>dlg.close()};
