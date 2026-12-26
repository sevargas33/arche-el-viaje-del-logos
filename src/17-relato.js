/* ============ RELATO: puesta en escena de las once paradas ============
   Los textos viven en 15-contenido y 16-guion. Aquí se decide dónde ocurre cada cosa, cómo se filma y qué hace el jugador.
   Sin 3D, E acepta cualquier pedido y no hace nada: el mismo relato corre solo con diálogos y preguntas. */
const TARJ=[
 ['Mileto, hacia el 590 a. C.','Cinco caminos','Eres aprendiz de escriba. Tu maestra te entregó un papiro en blanco y un encargo extraño: “No copies historias. Averigua por qué, justo aquí, la gente empezó a hacer otras preguntas”.'],
 ['Dídima, 585 a. C.','El día en que el sol se apagó','A mitad de una batalla, el día se volvió noche. Los ejércitos dejaron caer las armas. Heródoto contará que un hombre de Mileto, llamado Tales, lo había anticipado.'],
 ['Samos, hacia el 570 a. C.','Lo que sostiene','La generación siguiente recibió tu papiro. En Samos levantan un templo inmenso, y su arquitecta mira los cimientos más que las columnas.'],
 ['Mileto, hacia el 560 a. C.','Todo es agua','Un anciano mira el puerto en silencio. Dicen que una noche, por observar las estrellas, se cayó a un pozo. Dicen también que nadie calcula como él.'],
 ['Mileto, hacia el 555 a. C.','Lo que no tiene límites','Un discípulo que contradice a su maestro: quizás eso sea lo más nuevo de todo.'],
 ['Mileto, hacia el 540 a. C.','El mismo aliento','Tercera generación. La pregunta ya no es solo qué es el principio, sino cómo llega a convertirse en todo lo demás.'],
 ['Éfeso, hacia el 500 a. C.','Dos veces, no','Lo llaman “el Oscuro”. Depositó su libro en el templo de Ártemis y no se molesta en explicarlo. Pero al leer tu papiro sonríe apenas.'],
 ['Elea, hacia el 475 a. C.','Cierra los ojos','Un largo viaje al oeste. Tu papiro llega a una colonia griega en Italia, donde alguien va a pedirte algo difícil: que confíes más en un argumento que en lo que ves.'],
 ['Abdera, hacia el 420 a. C.','Átomos y vacío','El papiro está gastado y lleno de tachaduras. Entre el río de Heráclito y la esfera de Parménides parece no haber salida. En Abdera, un hombre se ríe.'],
 ['Un ágora fuera del tiempo','Heráclito contra Parménides','Nunca sabremos si se encontraron. Pero los argumentos no necesitan ser contemporáneos para enfrentarse. Hoy la asamblea los escucha, y uno de los dos hablará con tu voz.'],
 ['Hoy','El papiro restaurado','Después de veinticinco siglos, el papiro está en tus manos. El mar borró partes. Solo quien hizo el viaje puede reconstruirlas.']];

const irA=(i,lugar,o={})=>llega(...TARJ[i],lugar,o);
/* dos que conversan, vistos de costado */
const juntos=(a,b,lado)=>()=>{careo(a,b,lado);planoDos()};
const citaS=(n,mas='')=>cita(SABIOS[n].q,SABIOS[n].s+mas);
const narra=t=>di('|'+t);
/* si un desafío se omitió, el relato cuenta lo que ahí se descubría */
const siFalta=(r,t)=>r?null:narra(t);

/* el jugador camina hasta quedar frente a alguien */
async function acerca(n,d=1.5){const yo=FIG['Tú'],b=FIG[n];if(!yo||!b)return;const g=b.g0??=b.g;
 b.haciaP(yo.p).mira(yo);yo.mira(b);
 await anda(yo,b.p[0]+Math.sin(g)*d,b.p[2]+Math.cos(g)*d,{v:2.5,g:g+Math.PI,suelo:SIN3D?null:E.suelo});careo('Tú',n)}

/* ---------------- la tablilla: sin vocales, quien lee tiene que ponerlas ----------------
   hallazgos: otras palabras griegas que también caben; no cuentan como error */
const tablilla=(id,letras,sol,hallazgos,ex)=>espera(ok=>{const V=['Α','Ε','Ο','Υ'],L=[...letras],hu=L.map((c,i)=>c==='_'?i:-1).filter(i=>i>=0);let n=0,fin=false;
 pinta(`<h3>Escriba</h3><p class="q">¿Qué palabra griega de este viaje se esconde aquí?</p><div class="letras" role="img"></div><p class="cu">Elige una vocal para cada hueco.</p><div class="voc">${V.map(v=>`<button class="claro" lang="el">${v}</button>`).join('')}</div><div class="res"></div>`);
 const el=panel.querySelector('.letras'),res=panel.querySelector('.res'),bs=[...panel.querySelectorAll('.voc button')];
 const ver=()=>{el.innerHTML=L.map((c,i)=>`<span${hu.includes(i)?' class="hu"':''}>${c==='_'?'':c}</span>`).join('');el.setAttribute('aria-label',L.map(c=>c==='_'?'hueco':c).join(' '))};ver();
 bs.forEach((b,j)=>b.onclick=()=>{if(fin)return;if(!L.includes('_')){hu.forEach(i=>L[i]='_');res.innerHTML=''}
  L[L.indexOf('_')]=V[j];FX.piedra(.2);ver();if(L.includes('_'))return;const p=L.join('');
  if(p===sol){fin=true;n++;FX.bien();anota(id,'Factores del origen',n);reac('Escriba',true);bs.forEach(x=>x.disabled=true);res.innerHTML=`<div class="fb"><h4>Escriba</h4>${ex}</div>`;siguePie(res,ok);return}
  if(hallazgos[p]){FX.luz();S.hallado[p]=1;guarda();res.innerHTML=`<div class="fb"><h4>Escriba</h4>Encontraste otra palabra griega: ${p}, ${hallazgos[p]}. Sin vocales, las dos caben. Busca la palabra clave de esta unidad.</div>`}
  else{n++;FX.mal();res.innerHTML='<div class="fb mal"><h4>Escriba</h4>Podría ser: sin vocales hay que adivinar. Pero busca la palabra clave de esta unidad.</div>'}baja_()});
 bs[0].focus({preventScroll:true})}).then(cierra);

/* ---------------- la cuenta del día: cada condición libera horas y el sol vuelve a subir ---------------- */
async function horas(){const F=[['Llega trigo por mar: no hay que cultivarlo todo.',2],['La polis organiza mercado, defensa y oficios.',2],['Personas esclavizadas hacen el trabajo de la casa y el campo.',5]],on=[0,0,0];let lib=0,k=1,cie=null;
 if(!SIN3D){const alto=E.amb,bajo=ambiente({...alto,sol:[-.80,.10,.50],cSol:[3.7,1.5,.62],cCie:[.34,.36,.64],cen:[.04,.10,.40],hor:[1.35,.62,.40],nie:[.85,.48,.42],nieS:[2.2,1.0,.45],gr:[.50,1.05,.42,.50]});
  const f=E.cada(dt=>{k=cerca(k,lib/9,2.4,dt);const r=E.amb.somR;E.amb=mezclaAmb(bajo,alto,k);E.amb.somR=r});cie=()=>{E.act=E.act.filter(x=>x!==f);const r=E.amb.somR;E.amb=alto;E.amb.somR=r}}
 await espera(ok=>{pinta(`<h3>Anciana</h3><p class="q">Un día tiene doce horas de luz y todas se van en sobrevivir. ¿Qué tendría que ocurrir para que alguien pudiera pensar?</p><div class="horas" role="img">${'<i></i>'.repeat(12)}</div><p class="cu"></p><div class="ops"></div><div class="res"></div>`);
  const ho=panel.querySelector('.horas'),cu=panel.querySelector('.cu'),res=panel.querySelector('.res'),c=panel.querySelector('.ops');
  const ver=()=>{[...ho.children].forEach((e,i)=>e.className=i<lib?'l':'');ho.setAttribute('aria-label',`${lib} de 12 horas libres`);cu.textContent=`${lib} horas libres para estudiar, discutir y reflexionar`;res.innerHTML='';if(lib===9)siguePie(res,ok,'Seguir','Las horas repartidas son un modelo simple, no un dato histórico.');else res.innerHTML='<p class="cu" style="margin-top:12px">Activa las tres condiciones.</p>'};
  F.forEach((f,i)=>{const b=opcion(f[0],i);b.setAttribute('aria-pressed','false');b.onclick=()=>{on[i]=1-on[i];b.classList.toggle('si',!!on[i]);b.setAttribute('aria-pressed',!!on[i]);lib=on.reduce((a,v,j)=>a+v*F[j][1],0);on[i]?FX.luz():FX.clic();ver()};c.append(b)});ver();c.firstChild.focus({preventScroll:true})});
 cierra();cie?.()}

/* ================= 1. MILETO ================= */
const CAMINOS=[['puerto','Mercader fenicia','la mercader fenicia'],['letras','Escriba','el escriba'],['agora','Ciudadano','el ciudadano'],['ocio','Anciana','la anciana'],['templo','Viajera','la viajera']];
const ENC={
 async puerto(){const G=GUION.c1;await di(...G.puerto);E.tomas.puerto();
  await clas('c1-puerto',{mira:i=>E.tomas[['egipto','babilonia','fenicia'][i]]()});
  juntos('Tú','Mercader fenicia')();await preg('c1-comercio');await di(...G.puerto2);await replica('r1',G.replica1)},
 async letras(){const G=GUION.c1;await di(...G.letras);E.tomas.letras();
  await tablilla('c1-vocal1','Λ_Γ_Σ','ΛΟΓΟΣ',{ΛΑΓΟΣ:'“liebre”',ΛΥΓΟΣ:'“mimbre”'},'Con ómicron, Λ-Ο-Γ-Ο-Σ: logos. Razón, palabra, discurso argumentado.');
  await tablilla('c1-vocal2','Μ_Θ_Σ','ΜΥΘΟΣ',{ΜΟΘΟΣ:'“fragor de batalla”'},'Con ípsilon y ómicron, Μ-Υ-Θ-Ο-Σ: mythos. Relato, narración.');
  juntos('Tú','Escriba')();await di(...G.letras2);await preg('c1-escritura')},
 async agora(){const G=GUION.c1,yo=FIG['Tú'];await di(...G.agora);
  /* el jugador sube a la tribuna y la asamblea reacciona a lo que dice */
  if(!SIN3D){FIG['Ciudadano'].mira(yo);yo.mira(null);E.tomas.tribuna();await anda(yo,.72,-15.35,{v:2,g:0,suelo:E.suelo});E.asamblea.forEach(f=>f.mira(yo))}
  await preg('c1-asamblea',{toma:()=>E.tomas.tribuna(),alElegir:si=>{if(SIN3D)return;yo.gesto('ofrece',1.6);si?FX.aplauso():FX.murmura();E.asamblea.forEach((f,i)=>setTimeout(()=>{f.animo(si?'sonrie':'duda').gesto(si?(i%2?'alza':'abre'):(i%2?'niega':'cruza'),2.2)},i*110))}});
  if(!SIN3D){const c=FIG['Ciudadano'];E.asamblea.forEach(f=>f.mira(()=>c.cabeza).animo('neutro'));await anda(yo,.36,-14.05,{v:2,suelo:E.suelo})}
  juntos('Tú','Ciudadano')();await di(...G.agora2)},
 async ocio(){const G=GUION.c1;await di(...G.ocio);E.tomas.jardin();await horas();await preg('c1-schole');juntos('Tú','Anciana')();await di(...G.ocio2);await replica('r1b',G.replica2)},
 async templo(){const G=GUION.c1;await di(()=>{FX.trueno()},...G.templo);await preg('c1-mito')}};
CAPS[0].run=async()=>{const G=GUION.c1,ya=()=>CAMINOS.filter(c=>S.camino[c[0]]).length,ayuda=TACTIL?'Camina con la palanca o toca el suelo. Arrastra para mirar.':'Camina con las flechas o WASD. Arrastra para mirar.';
 await irA(0,'mileto',{hora:'dia'});if(!ya())await di(...G.abre);
 const visita=async c=>{await ENC[c.id]();S.camino[c.id]=1;guarda()};
 if(SIN3D){for(const [id] of CAMINOS)if(!S.camino[id])await visita({id})}
 else if(ya()<5)await espera(ok=>{const pon=()=>ponMeta('Conversa con cinco personas',ayuda,ya(),5);
  const e=paseo({f:FIG['Tú'],suelo:E.suelo,cols:E.cols,tras:E.tras,lim:E.lim,g0:Math.PI,puntos:CAMINOS.map(([id,n,quien])=>({id,f:FIG[n],n,quien,hecho:!!S.camino[id]})),alLlegar:async c=>{juego=null;await acerca(c.n);
   if(c.hecho)await di(GUION.c1[c.id][0]);else{await visita(c);c.hecho=true;e.marca(c.id,true);FX.triunfo()}
   FIG[c.n].mira(null).animo('neutro').gesto('reposo');if(ya()===5){e.libera();ok();return}juego=e;e.sigue();pon()}});
  CAMINOS.forEach(([id])=>S.camino[id]&&e.marca(id,true));juego=e;e.sigue();pon()});
 oculta();await di(...G.cierra);await nota('n1');S.camino={};guarda()};

/* ================= 2. DÍDIMA ================= */
CAPS[1].run=async()=>{const G=GUION.c2;await irA(1,'didima',{hora:'eclipse'});careo('Tú','Sacerdotisa');await di(...G.abre);
 const ls=[];for(const [id,t,mito,logos] of FEN){await cambia(id,{entrada:()=>{E.pan=()=>E.lente?clamp(E.lente.x/W*2-1,-1,1):0;E.entrada()}});
  const r=await jLente('lente-'+id,t);if(r)ls.push(r);await dosMiradas(t,mito,logos);
  if(id==='rayo')await preg('c2-causa');if(id==='serpientes')await preg('c2-valor')}
 if(ls.length===4)laurel('lente',Math.round(ls.reduce((a,b)=>a+b)/4));
 await cambia('didima',{hora:'dia',entrada:juntos('Tú','Sacerdotisa')});await di(...G.vuelve);
 E.tomas.balanza();await clas('c2-voz',{alPoner:g=>E.bal?.pon?.(g)});
 E.tomas.tabla();await une(...UNE_['c2-tabla']);
 juntos('Tú','Sacerdotisa')();await di(...G.cierra);await replica('r2',G.replica);await di(...G.fin);await nota('n2')};

/* ================= 3. SAMOS ================= */
CAPS[2].run=async()=>{const G=GUION.c3,id='c3-col',[,concepto,,grupos,piezas]=CLAS_[id];await irA(2,'samos');careo('Tú','Arquitecta');await di(...G.abre);await preg('c3-sentido');await di(...G.obra);
 E.tomas.obra();
 /* si se omite la grúa, las piezas que faltan se clasifican en el panel y los tambores caen solos */
 if(!await jGrua(grupos,piezas,id,concepto)){E.tomas.obra();await clas(id,{desde:SIN3D?0:E.puestas||0,alPoner:async g=>{if(SIN3D)return;const c=E.obra[g],y=E.fus+c.n*TAMB,tb=E.tambor(),gi=c.n*1.3;c.n++;c.tam.push(tb);await anima(.7,(_,q)=>{tb.M=M.pon(COLX[g],y+(1-FACIL.rebota(q))*3,COLZ,gi,1)},'lin');FX.piedra();if(c.n===3){E.corona(g);FX.bien()}}})}
 careo('Tú','Arquitecta');await di(...G.cierra);careo('Tú','Arquitecta');await replica('r3',G.replica);await di(...G.fin);await nota('n3')};

/* ================= 4. TALES ================= */
CAPS[3].run=async()=>{const G=GUION.c4;await irA(3,'mileto',{hora:'manana'});careo('Tú','Tales');await di(...G.abre);
 let suma=0,n=0;if(!SIN3D){for(;n<3;n++){await cambia('cisterna',{sala:n,deja:n===0});const r=await jSala(n);if(!r)break;suma+=r}if(n===3)laurel('gota',Math.round(suma/3));await regresa(juntos('Tú','Tales'))}
 await siFalta(n===3,'La gota fue hielo para pesar, agua para correr y vapor para subir. Nunca dejó de ser la misma gota.');
 await di(...G.vuelve);await preg('c4-uno');await di(...G.riesgo);await preg('c4-valor');await di(...G.cierra);await replica('r4',G.replica);
 await citaS('Tales','. Tales no dejó escritos: lo conocemos por otros.');await nota('n4')};

/* ================= 5. ANAXIMANDRO ================= */
CAPS[4].run=async()=>{const G=GUION.c5;await irA(4,'terraza');careo('Tú','Anaximandro');await di(...G.abre);await preg('c5-obj');await di(...G.apeiron);
 let r=0;if(!SIN3D){await cambia('cosmos',{deja:true});r=await jCosmos();await regresa(juntos('Tú','Anaximandro'))}
 await siFalta(r,'Cada estación, un contrario avanza y otro retrocede. Ninguno se queda con todo: a su turno, el tiempo le cobra.');
 await di(...G.vuelve);await preg('c5-just');await preg('c5-abs');await di(...G.cierra);await replica('r5',G.replica);await citaS('Anaximandro');await nota('n5')};

/* ================= 6. ANAXÍMENES ================= */
CAPS[5].run=async()=>{const G=GUION.c6;await irA(5,'cabo');careo('Tú','Anaxímenes');await di(...G.abre);
 E.tomas.cabo();const r=await jAire();careo('Tú','Anaxímenes');
 await siFalta(r,'El aire se hizo viento y movió la nave; se hizo lluvia y regó el huerto; se hizo piedra y detuvo las olas; se hizo fuego y encendió el faro.');
 await di(...G.vuelve);await preg('c6-orden');await preg('c6-aporte');await di(...G.cierra);await replica('r6',G.replica);await citaS('Anaxímenes');await nota('n6')};

/* ================= 7. HERÁCLITO ================= */
CAPS[6].run=async()=>{const G=GUION.c7;await irA(6,'rio',{hora:'ida'});careo('Tú','Heráclito');await di(...G.abre);
 const a=await jRio(true);await cambia('rio',{hora:'vuelta',entrada:juntos('Tú','Heráclito')});await di(...G.orilla);const b=await jRio(false);
 if(a&&b)laurel('rio',Math.round((a+b)/2));
 if(!SIN3D)await funde(()=>{const h=FIG['Heráclito'],y=FIG['Tú'];h.p=[-1.3,hRio(-1.3,8.2),8.2];y.p=[.4,hRio(.4,9.1),9.1];h.visible=y.visible=true;juntos('Tú','Heráclito')();h.g=h.giroT;y.g=y.giroT;planoDos()});
 await siFalta(a&&b,'Las piedras asoman y se hunden con un mismo compás. Quien lo escucha, cruza.');
 await preg('c7-logos');await preg('c7-fuego');await di(...G.cierra);await replica('r7',G.replica);
 await cita('No es posible entrar dos veces en el mismo río. Porque uno ya no es el mismo hombre, ni el río es el mismo.','Formulación tradicional de su pensamiento; véase DK 22 B12, B49a y B91');await nota('n7')};

/* ================= 8. PARMÉNIDES ================= */
CAPS[7].run=async()=>{const G=GUION.c8;await irA(7,'elea');careo('Tú','Parménides');await di(...G.abre);
 /* cada paso del argumento pone una losa y le quita algo al mundo que se ve */
 for(let k=0;k<4;k++){await preg('c8-'+(k+1),{toma:()=>E.tomas.paso(k),alElegir:si=>{si?E.losa(k):E.falsa(k)}});
  if(!SIN3D)await E.avanza(k);await E.etapa(k+1);if(k<3){careo('Tú','Parménides');await di(...G.pasos[k])}}
 await di(...G.esfera);await E.etapa(0,3);await di(...G.vuelve);await preg('c8-imp');careo('Tú','Parménides');await di(...G.cierra);await replica('r8',G.replica);await citaS('Parménides');await nota('n8')};

/* ================= 9. DEMÓCRITO ================= */
CAPS[8].run=async()=>{const G=GUION.c9;await irA(8,'abdera');careo('Tú','Demócrito',-1);await di(...G.abre);
 E.tomas.tablero();const r=await jAtomos();careo('Tú','Demócrito');
 await siFalta(r,'Los mismos doce átomos fueron primero un árbol, después el fuego que lo quemó y al final un ave.');
 await preg('c9-cambio');await preg('c9-sintesis');await preg('c9-vacio');await di(...G.cierra);await replica('r9',G.replica);await citaS('Demócrito');await nota('n9')};

/* ================= 10. EL DEBATE =================
   cuatro ataques; la asamblea camina de un bando a otro según lo que se responda */
async function debate(yo,otro){const D=DEBATE[yo],pre=GUION.c10.premisa[yo],A=FIG[yo],B=FIG[otro];let ap=40;
 for(let k=0;k<4;k++){const [ataque,ops]=D[k];let vio=false,dv=0;
  if(!SIN3D){E.miran=B.cabeza;B.mira(A).gesto('indica',2.6).animo('intenso').habla(true);A.mira(B).animo('severo');E.tomas.rival();setTimeout(()=>B.habla(false),2400)}
  await espera(ok=>{pinta(`<p class="cu">Turno ${k+1} de 4 · Apoyo de la asamblea</p><div class="apoyo" role="img" aria-label="Apoyo: ${ap} %. Se necesita 60 %."><i style="width:${ap}%"></i></div><h3>${otro}</h3><p class="q">“${ataque}”</p><div class="pre"><button class="claro">Examinar la premisa</button> <span class="cu">Revela el supuesto del ataque. El acierto valdrá 10 en vez de 15.</span></div><div class="ops"></div><div class="res"></div>`);
   const c=panel.querySelector('.ops'),res=panel.querySelector('.res'),pr=panel.querySelector('.pre');
   pr.firstChild.onclick=()=>{vio=true;FX.luz();pr.innerHTML=`<div class="fb">${pre[k]}</div>`};
   mezcla(ops).forEach(([t,v,ex],i)=>{const b=opcion(t,i);c.append(b);b.onclick=()=>{dv=v>0&&vio?10:v;ap=clamp(ap+dv,0,100);v>0?FX.bien():FX.mal();anota(`c10-${yo[0]}${k}`,'Heráclito y Parménides',v>0?1:2);
     c.querySelectorAll('.op').forEach(x=>{x.disabled=true;if(x!==b)x.hidden=true});b.classList.add(v>0?'si':'no');pr.hidden=true;panel.querySelector('.apoyo i').style.width=ap+'%';panel.querySelector('.apoyo').setAttribute('aria-label',`Apoyo: ${ap} %. Se necesita 60 %.`);
     if(!SIN3D){E.miran=A.cabeza;A.gesto(v>0?'ofrece':'piensa',2.4).animo(v>0?'intenso':'duda');E.tomas.orador();const e=E;setTimeout(()=>{if(E!==e)return;E.apoyo(ap);v>0?FX.aplauso():FX.murmura();B.animo(v>0?'duda':'ironia')},700)}
     res.innerHTML=`<div class="fb${v>0?'':' mal'}">${ex}</div>`;siguePie(res,ok,'Seguir',`La asamblea te apoya con un ${ap} %.`)}});c.firstChild.focus({preventScroll:true})});
  cierra();if(!SIN3D){E.tomas.publico();await pausa(1.7)}}
 return ap}
CAPS[9].run=async()=>{const G=GUION.c10;await irA(9,'agora');careo('Heráclito','Parménides');await di(...G.abre);
 for(;;){E.tomas.plaza();const i=await elige('¿A quién vas a defender?',['Heráclito: todo fluye, según una medida.','Parménides: el ser es, y no cambia.']),yo=['Heráclito','Parménides'][i],otro=['Parménides','Heráclito'][i];
  await cambia('agora',{yo,ap:40,entrada:()=>{careo(yo,otro);E.tomas.plaza()}});await di('@orador',...G.turno);
  const ap=await debate(yo,otro);careo(yo,otro);
  if(ap>=60){laurel('debate',ap>=90?3:ap>=75?2:1);await di(`@busto ${otro}`,`${otro}:piensa:sereno|${G.gana}`,'@publico',`Tú|La asamblea apoya con un ${ap} % la defensa de ${yo}.`);break}
  await di(`@busto ${otro}`,`${otro}:cruza:severo|${G.pierde}`);E.tomas.plaza();if(await elige(`Quedaste con un ${ap} % de apoyo y necesitas 60 %. ¿Qué haces?`,['Volver a debatir','Seguir adelante con lo aprendido'])===1)break}
 if(!SIN3D){const d=FIG['Demócrito'];E.miran=null;E.tomas.plaza();await anda(d,.35,-1.5,{v:2.2,g:0});careo('Tú','Demócrito');for(const n of['Heráclito','Parménides'])FIG[n].mira(d);E.gente.forEach(q=>q.f.mira(()=>d.cabeza))}
 await di(...G.cierra);await preg('c10-fil');await nota('n10')};

/* ================= 11. HOY ================= */
CAPS[10].run=async()=>{const G=GUION.c11,ns=Object.keys(SABIOS);await irA(10,'museo');await di(...G.abre);
 /* cada fragmento restaurado le devuelve un poco de color a su estatua */
 const pares=k=>ns.map(n=>[n,SABIOS[n][k]]);let paso=0;for(const [id,t,k] of[['c11-a','¿Cuál es el arché según cada uno?','a'],['c11-k','¿Qué idea clave aporta cada uno?','k'],['c11-e','¿Qué intenta explicar cada uno con su respuesta?','e']]){E.tomas.sala();const v=[.62,.28,0][paso++];await une(id,'Síntesis',t,pares(k),{mira:i=>E.tomas.sabio(i),alUnir:i=>{E.tomas.sabio(i);E.color(i,v)}})}
 await preg('c11-fin',{toma:()=>E.tomas.frente()});await di(...G.coro);
 const m=S.modo,mo=['asombro','duda','rigor'].reduce((a,b)=>(m[b]||0)>(m[a]||0)?b:a);await di(...G.modo[mo]);await di(...G.blanco);
 await nota('n11',{toma:()=>E.tomas.papiro()});if(!SIN3D){E.papel(S.notas.n11||'');toma([.62,1.98,2.05],[.60,.88,1.34],{fov:.52,prof:2,dur:1.8,emp:.02});FX.luz();await pausa(3.4);E.tomas.frente();await pausa(1.8)}};
