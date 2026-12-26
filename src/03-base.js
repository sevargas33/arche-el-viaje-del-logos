/* ============ BASE: utilidades, avance guardado, entrada ============ */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
/* --- avance guardado (se conservan las claves de la primera versión) --- */
const KEY='arche-viaje-1';
const S={hechos:{},resp:{},notas:{},libre:false,son:true,visto:false,nombre:'',cara:0,modo:{asombro:0,duda:0,rigor:0},dicho:{},laurel:{},hallado:{},camino:{},grafica:'auto'};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
/* movimiento: sigue la preferencia del equipo hasta que la persona elija (S.mov) en la portada o en Ajustes */
const POCO=matchMedia('(prefers-reduced-motion:reduce)');let calm=false;
const ponCalma=()=>{calm=S.mov?S.mov==='reducido':POCO.matches;document.documentElement.classList.toggle('calma',calm)};
ponCalma();POCO.addEventListener?.('change',ponCalma);
const guarda=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
/* se registra solo el primer intento: es la evidencia de aprendizaje */
function anota(id,concepto,intentos){if(!S.resp[id]){S.resp[id]={c:concepto,n:intentos};guarda()}}
/* laureles de un desafío: se guarda el mejor resultado (1 a 3) */
function laurel(id,n){if((S.laurel[id]||0)<n){S.laurel[id]=n;guarda()}}

/* --- entrada: teclado, puntero y palanca táctil terminan en el mismo sitio --- */
const TEC={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'u',w:'u',W:'u',ArrowDown:'d',s:'d',S:'d',r:'x',R:'x'};
const puls=new Set(), palanca={x:0,y:0,on:false};
let juego=null;                                                    // minijuego o paseo que recibe la entrada
const escribiendo=e=>/TEXTAREA|INPUT/.test(e.target.tagName)||$('dialog[open]');
addEventListener('keydown',e=>{if(escribiendo(e))return;const k=TEC[e.key];
 if(k){puls.add(k);if(juego)e.preventDefault()}
 if(!e.repeat)juego?.tecla?.(k||e.key,e)});
addEventListener('keyup',e=>{const k=TEC[e.key];if(k)puls.delete(k)});
addEventListener('blur',()=>puls.clear());
/* dirección pedida por teclado o palanca, en [-1,1] */
const ejes=()=>{let x=(puls.has('r')?1:0)-(puls.has('l')?1:0),y=(puls.has('u')?1:0)-(puls.has('d')?1:0);if(palanca.on){x=palanca.x;y=palanca.y}const l=hip(x,y);return l>1?[x/l,y/l]:[x,y]};
