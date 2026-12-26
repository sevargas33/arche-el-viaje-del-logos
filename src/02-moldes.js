/* ============ MOLDES: cabezas, cuerpos vestidos, manos y pies, esculpidos por distancia ============
   La figura mira a +z y mide 1,75. Izquierda de la figura = +x. */
const pliego=t=>Math.abs(Math.sin(t*.5))*2-1;                       // lomo redondo, valle filoso: así caen los paños
const onda=t=>{const s=Math.sin(t*.5);return Math.sqrt(s*s+.03)*2.05-1.10}; // lo mismo, con el fondo del pliegue redondeado
const R2=(x,y)=>Math.sqrt(x*x+y*y), R3=(x,y,z)=>Math.sqrt(x*x+y*y+z*z), cuad=v=>v*v;

/* ---------- cabeza: 1 unidad ≈ alto del rostro con pelo; ojos en y≈0 ---------- */
function moldeCabeza(o,gr=0){const {pelo='rizos',barba=0,edad=0,mujer=0,cinta=0,velo=0,gorro='',nariz=1,ancho=1,bigote=barba>.15?1:0}=o;
 const n0=[0,.075,.332],n1=[0,-.105,.425*(.97+.03*nariz)],k0=[0,-.3,-.06],k1=[0,-1.02,-.13],an=(mujer?.243:.262)*ancho,qu=mujer?.72:1,cm=mujer?.80:1,xm=(mujer?.160:.185)*ancho;
 const piel=(x,y,z)=>{const a=Math.abs(x);let d=smin(dElip(x,y-.14,z+.05,.345,.40,.43),dElip(x,y+.12,z-.07,an,.335,.30),.14);
  d=smin(d,R3(a-.160,y+.055,z-.222)-.085,.12);d=smin(d,R3(a-xm,y+.25,z-.06)-.085*qu,.1);d=smin(d,dElip(x,y+.372,z-.225,.085*qu,.062,.068),.09);
  /* arco de las cejas y cuenca */
  const t=clamp((a-.04)/.16);d=smin(d,R3(a-(.04+.16*t),y-(.088-.022*t),z-(.332-.082*t))-(.035-.009*mujer),.055);
  d=smax(d,-dElip(a-.137,y-.008,z-.405,.090,.050,.075),.05);d=smin(d,R3(a-.137,y-.006,z-.250)-.0895,.014);
  /* nariz */
  d=smin(d,dCaps(x,y,z,n0,n1,.027,.041*nariz),.05);d=smin(d,R3(x,y+.112,z-.422)-.040*nariz,.03);d=smin(d,R3(a-.038*nariz,y+.128,z-.376)-.030*nariz,.028);
  /* boca */
  d=smin(d,dElip(x,y+.235,z-.288,.110,.074,.070),.05);d=smin(d,dElip(x,y+.221,z-.353,.080,.0165+.004*mujer,.024),.02);d=smin(d,dElip(x,y+.262,z-.345,.066,.021+.004*mujer,.027),.02);
  if(edad>0){d+=edad*.011*Math.exp(-(cuad(a-.17)*60+cuad(y+.13)*30))*suave(.1,.25,z);d=smin(d,R3(a-.15,y+.055,z-.30)-.03,.05)}
  /* oreja y cuello */
  if(a>.2){let e=dElip(a-.332,y+.012,z+.02,.028,.092,.058);e=smax(e,-dElip(a-.372,y,z+.01,.03,.062,.036),.02);d=smin(d,e,.02)}
  return smin(d,dCaps(x,y,z,k0,k1,.155*cm,.20*cm),.08)};
 const rizo=(x,y,z,f,a)=>a*(Math.sin(x*f+Math.sin(y*f*.6)*1.3)*Math.sin(y*f+Math.sin(z*f*.7)*1.3)*Math.sin(z*f+Math.sin(x*f*.8)*1.3));
 const ventana=(x,y,z)=>dElip(x,y+.115,z-.45,.285*ancho,.425,.40);
 const cabello=(x,y,z)=>{if(pelo==='calvo'){let d=dElip(x,y-.12,z+.07,.375,.41,.455)-rizo(x,y,z,34,.014);d=smax(d,y-.10-.25*Math.max(0,-z-.1),.04);d=smax(d,-ventana(x,y,z),.03);return smax(d,-(y+.27),.05)}
  const a=Math.abs(x);let d;
  if(pelo==='rizos'||pelo==='apretado'){const f=pelo==='rizos'?27:41,am=pelo==='rizos'?.022:.012;d=dElip(x,y-.155,z+.065,.385,.425,.465);d=smin(d,dElip(x,y+.08,z+.20,.30,.22,.27),.1)-rizo(x,y,z,f,am);d=smax(d,-ventana(x,y,z),.018);d=smax(d,-(y+.30),.05);
   if(pelo==='rizos'&&y>-.05&&z>-.1)for(let i=0;i<6;i++){const t=i/5,q=t*1.30;d=smin(d,R3(a-.315*Math.sin(q),y-(.335-.30*t*t),z-(.325*Math.cos(q)+.02))-.049,.012)}}
  else if(pelo==='ondas'){d=dElip(x,y-.15,z+.06,.385,.425,.465);const s=Math.atan2(x,z+.05);{const k=suave(.03,.24,R2(x,z+.05));d-=(.0095*onda(s*24+Math.sin(y*13+s*2)*1.9)+.006*Math.sin(y*26+s*5))*k}d=smin(d,dElip(x,y+.35,z+.25,.27,.42,.15)-.012*pliego(s*16+Math.sin(y*14)*1.5),.09);d=smax(d,-ventana(x,y,z),.02);d=smax(d,-(y+.72),.04)}
  else if(pelo==='recogido'||pelo==='trenza'){d=dElip(x,y-.145,z+.055,.378,.415,.455);const yk=y-(pelo==='trenza'?.0:.16),s=Math.atan2(x,yk),rv=ruido3(x*4+3,y*4,z*4)*1.7;d-=(.0088*onda(s*34+rv)+.0036*onda(s*83+rv*2.1))*suave(.04,.24,R2(x,yk));d=smax(d,-ventana(x,y,z),.018);d=smax(d,-(y+.22),.05);
   if(pelo==='recogido'){if(velo)return d;const r=R3(x,y-.17,z+.55);if(r<.4)d=smin(d,r-.155-.012*Math.sin(Math.atan2(y-.17,x)*3+r*50),.04)}else if(z<-.2){/* trenza: mechones que se cruzan en diagonal, con su punta amarrada */d=smin(d,dElip(x,y+.150,z+.365,.066,.105,.070),.035);d=smin(d,dCaps(x,y,z,[0,-.10,-.424],[0,-.92,-.455],.026,.017),.010);/* alma de la trenza: une los mechones */for(let i=0;i<10;i++){const q=i%2?1:-1,w=1-.045*i,X=x-q*.023*w,Y=y+.035+i*.082;d=smin(d,dElip(.80*X+.60*q*Y,-.60*q*X+.80*Y,z+.425+i*.003,.047*w,.084*w,.050*w),.009)}d=smin(d,dElip(x,y+.905,z+.455,.026+.010*suave(-.88,-.95,y),.075,.026),.014)}}
  else if(pelo==='largo'){d=dElip(x,y-.15,z+.06,.385,.42,.465);d=smin(d,dElip(x,y+.42,z+.23,.30,.60,.17),.12);d=smin(d,dElip(a-.27,y+.42,z-.03,.055,.42,.07),.05);{const s=Math.atan2(x,z+.06);d-=.0135*onda(s*20+Math.sin(y*17+s*2)*1.3)*suave(.03,.24,R2(x,z+.06))}d=smax(d,-ventana(x,y,z),.02)}
  else d=9;return d};
 /* bajo el ala del sombrero el pelo se termina */const melena=gorro==='petaso'?(x,y,z)=>smax(cabello(x,y,z),y-.325+.05*Math.cos(Math.atan2(x,z)*2),.02):cabello;
 const L=barba,b0=[.010,-.176,.402],b1=[.128,-.266,.338];
 const vello=(x,y,z,p)=>{if(!barba||y>.12)return 9;const a=Math.abs(x),at=suave(-.035,.10,z),s=Math.atan2(x,z+.05)*20+Math.sin(y*15+a*9)*1.9;let d=dElip(x,y+.19,z-.07,.272*ancho,.262+L*.05,.290);d=smin(d,dElip(x,y+.40+L*.26,z-.175,.185+L*.02,.12+L*.42,.135+L*.03),.09);
   /* una capa pareja sobre la piel, de la patilla al menton; hacia la oreja se adelgaza hasta perderse */
   d=Math.min(d,smax(p-(.006+.022*L)*at+.008*(1-at),-(y+.42),.03));d-=((.005+.013*L)*onda(s)+.007*Math.sin(y*30+x*20))*at;d=smax(d,-.012-z-.30*Math.min(0,y+.30),.02);
   d=smax(d,y-(-.290+Math.max(0,a-.062)*1.02),.045);d=smax(d,-dElip(x,y+.240,z-.42,.096,.046,.13),.012);if(bigote&&y>-.36)d=smin(d,dCaps(a,y,z,b0,b1,.027,.016)-.004*pliego(a*90+y*50),.010);return d};
 /* cinta, velo o gorro: se pinta con el color del manto */
 const hayToc=cinta||velo||gorro;
 const tocado=(x,y,z,dp)=>{if(!hayToc)return 9;let d=9;if(cinta){const w=y-(.262+.10*z);d=smax(Math.min(dp-.016,dElip(x,y-.155,z+.065,.40,.44,.48)),Math.abs(w)-.026,.01)}
  if(velo){const t=clamp((.13-y)/.95),s=Math.atan2(x,-(z+.05));let q=(R3(x/(.437+.085*t*t),Math.max(y-.13,0)/.475,(z+.09-.05*t)/(.505-.05*t))-1)*.42;q=smin(q,R3(x,y-.13,z+.46)-.19,.13);q-=.017*onda(s*15+Math.sin(s*3)*1.3+y*2.5)*suave(.16,-.55,y)+.006*onda(s*33+y*5+Math.sin(s*4)*2)*suave(.05,-.45,y);q=smax(q,-dElip(x,y+.16,z-.42,.325,.50,.46),.03);q=smax(q,z-.13-.25*Math.max(0,-y-.35),.03);q=smax(q,-(y+velo+.018*Math.sin(s*7)),.03);d=Math.min(d,q)}
  if(gorro==='cono'){let q=(R2(x/.40,(z+.05)/.46)-(1-suave(.18,.98,y)*.86))*.36;q=smax(q,y-.92,.08);q=smax(q,.17-y+.12*z,.02);q=smin(q,dElip(x,y-.20,z+.05,.425,.075,.485),.03);d=Math.min(d,q)}
  if(gorro==='petaso'){let q=smin(dElip(x,y-.40,z+.05,.374,.226,.428),smax((R2(x,z+.05)-.66)*.9,Math.abs(y-.36+.05*Math.cos(Math.atan2(x,z)*2))-.018-gr,.02),.05);d=Math.min(d,q)}
  return d};
 return{partes:(x,y,z)=>{const p=piel(x,y,z),c=Math.min(melena(x,y,z),vello(x,y,z,p));return[p,c,tocado(x,y,z,Math.min(p,c))]},
  f:(x,y,z)=>{const p=piel(x,y,z),c=Math.min(melena(x,y,z),vello(x,y,z,p));return hayToc?Math.min(smin(p,c,.008),tocado(x,y,z,Math.min(p,c))):smin(p,c,.008)},
  min:[-.72,-(velo?velo+.06:barba>.6||pelo==='largo'||pelo==='trenza'?1.04:.96),gorro==='petaso'?-.80:pelo==='recogido'?-.76:-.66],max:[.72,gorro==='cono'?.98:gorro?.74:.66,gorro==='petaso'?.70:.56]}}

/* ---------- cuerpo vestido ---------- */
/* gr engruesa las telas delgadas en los niveles livianos: una rejilla ancha las rompe */
function moldeCuerpo(o,gr=0){const {hombros=.168,talle=1,mujer=0,panza=0,torso='tunica',ruedo=.085,manto='hombro',vuelo=1,cinto=1,faldon=0}=o;
 const t0=[.02,1.468,-.022],t1=[hombros+.004,1.352,-.012],c0=[0,1.38,-.02],c1=[0,1.60,.004],tz=Math.sqrt(talle);
 const carne=(x,y,z)=>{const a=Math.abs(x);let d=smin(dElip(x,y-1.215,z,hombros*1.04+.008,.235,.126*tz),dCaps(a,y,z,t0,t1,.046,.053),.075);d=smin(d,dElip(x,y-1.0,z-.005,(mujer?.142:.160)*talle,.22,.120*talle),.1);d=smin(d,dElip(x,y-.86,z,.180*talle+.014*mujer,.2,.146*talle),.1);
  if(mujer)d=smin(d,R3(a-.072,y-1.225,z-.086)-.062,.05);if(panza)d=smin(d,R3(x,y-1.01,z-.07)-.12*panza,.1);
  if(torso!=='tunica'){d=smin(d,dElip(a-.078,y-1.268,z-.078,.092,.074,.044),.045);d=smin(d,dElip(a-.042,y-1.085,z-.104,.037,.095,.022),.03);const t=clamp(a/.15);d=smin(d,R3(a-.15*t,y-(1.392-.004*t),z-(.066-.050*t))-.012,.03)}
  return smin(d,dCaps(x,y,z,c0,c1,mujer?.044:.052),.05)};
 const falda=(x,y,z,e)=>{const t=clamp((1.02-y)/.94),rx=lerp(.176*talle,.250*vuelo,Math.pow(t,.8))+e,rz=lerp(.138*talle,.214*vuelo,Math.pow(t,.9))+e;return(R2(x/rx,z/rz)-1)*rz*.92};
 const sinTunica=torso==='desnudo'&&manto!=='nada'&&!faldon, hueco=(x,y,z)=>dElip(x,y-1.505,z-.030,.128,.128+(mujer||manto==='capa'?.014:0),.122);
 const tunica=(x,y,z,dc)=>{if(sinTunica)return 9;const an=Math.atan2(x,z),ba=suave(1.0,.55,y),a=Math.abs(x);let d=dc-.017+.010*suave(1.32,1.43,y);
  if(y<1.16){let f=falda(x,y,z,.006)+.14*suave(1.0,1.16,y);const g=an*13+1.5*Math.sin(an*2+1)+.9*Math.sin(an*3+2.2),w=ruido3(Math.cos(an)*1.6+4,y*1.7,Math.sin(an)*1.6+3)*2.6+Math.sin(y*4+an*2)*.4;f-=(.0040+.0175*ba)*(onda(g+w)*.74+onda(an*29+2.1*Math.sin(an*2+.4)+w*1.7)*.30*(1-.4*ba));d=smin(d,f,.06)}
  /* del hombro bajan pliegues en abanico, y entre los dos hombros la tela cuelga en curvas */
  if(y>1.0){const fi=Math.atan2(a-.098,1.462-y),k=suave(1.43,1.28,y)*suave(.99,1.06,y);d-=(.0066*onda(fi*15+Math.sin(an*2)*.9+y*2)*(.40+.60*suave(.03,.11,a))+.0012*onda(fi*33+y*5))*k;if(z>0&&a<.14)d-=.0026*Math.sin((y+3.6*x*x)*74+x*5)*suave(.135,.03,a)*suave(1.17,1.25,y)*suave(1.41,1.35,y)}
  if(cinto){const c=y-1.005-.03*Math.cos(an);d+=.014*Math.exp(-c*c*2600)-.012*Math.exp(-cuad(c+.045)*900)-.010*Math.exp(-cuad(c-.055)*900)}
  if(faldon&&y>.98){const b=1.035+.018*Math.sin(an*9)+.02*Math.cos(an*2);d=Math.min(d,smax(dc-.030+.012*suave(1.30,1.42,y)-.007*pliego(an*17+y*2)*suave(1.36,1.1,y),b-y,.012))}
  /* escote redondo, con su dobladillo */
  if(y>1.30){const h=hueco(x,y,z);d=smin(smax(d,-h,.008),R2(h-.004,dc-.0072)-.0092,.006);if(manto==='capa')d=smax(d,y-1.468+.40*z+.056,.006)}
  if(torso==='exomis'){const h=(y-1.13-(x+.20)*1.02)*.7;d=smin(smax(d,h,.010),smax(R2(h+.004,dc-.011)-.0090,R2(x,z)-.19,.01),.006)}
  return smax(d,ruedo-y+.010*Math.sin(an*5),.012)};
 /* manto: enrolla el cuerpo, sube al hombro izquierdo y suelta una punta en zigzag */
 const m0=[.120,1.412,-.080],m1=[.134,1.408,.076];
 /* pasado el costado el borde ya no baja: si siguiera la diagonal hacia afuera, el corte de la tela quedaría a la vista como una repisa */
 const linea=(x0,y,z)=>{const x=x0<-.09?-smin(-x0,.150,.06):x0;return(y-(.965+(x+.21)*1.42)+.05*Math.sin((x+.21)*7.4)*(.4+.6*suave(-.05,.05,z)))*.60};
 const orla=(x,z)=>{const an=Math.atan2(x,-(z-.02));return .755+.016*Math.sin(an*7+.8)-.045*suave(.9,1.4,Math.abs(an))};
 /* la punta que cuelga por la espalda: es un doblez apoyado sobre el manto, asi sigue la forma de cada cuerpo, y termina en zigzag */
 let uc=9;const zigzag=x=>.60+Math.abs(((x-.09)*26%2+2)%2-1)*.056, cola=(x,y,z,b)=>smax(smax(b-.045+.0062*pliego(x*92+Math.sin(y*6)*.7)*suave(1.44,1.22,y),Math.abs(x-.132)-.060-.018*suave(1.3,.7,y),.012),Math.max(z+.04,zigzag(x)-y,y-1.40),.006);
 const pano=(x,y,z,dc)=>{uc=9;
  if(manto==='capa'){const an=Math.atan2(x,-(z-.02)),q=Math.abs(x),k=Math.pow(clamp((1.42-y)/.66),.85),cu=.017+gr+.014*suave(1.39,1.47,y),v=(y-1.468+.40*z)*.93;let d=dc-cu;
   /* cae desde los hombros y se va abriendo: arriba queda dentro del cuerpo, así no se nota dónde se despega */
   if(y<1.42)d=smin(d,(R2(x/(.112+.193*k),(z+.03)/(.060+.182*k))-1)*(.055+.17*k),.05);
   const w=ruido3(an*1.3+7,y*1.5,2)*2.2;d-=(.0030+.0150*k)*(onda(an*11+w+1.2*Math.sin(an*2.1+.6))*.72+onda(an*25+w*1.6+y*3)*.26)*suave(1.42,1.26,y);
   if(y>1.10&&z<0)d-=.0034*Math.sin((y+2.6*x*x)*62+x*4)*suave(.15,.05,q)*suave(1.12,1.22,y)*suave(1.44,1.37,y);
   d=smax(d,z-.022+.045*suave(1.36,1.18,y)-.085*suave(1.33,1.40,y)*suave(.20,.08,q),.014);d=smax(d,orla(x,z)-y,.012);
   /* cuello suelto: un doblez alrededor de la nuca, más bajo adelante, con aire entre la tela y la piel */
   if(v>-.09)d=smax(d,(v+Math.max(0,cu-dc)*1.45/(1+gr*70))*.62,.006);
   return smin(d,smax(smax(R2(v+.004,dc-cu+.003)-.0125-gr*.7,z-.022-.085*suave(.20,.08,q),.01),1.30-y,.01),.008)}
  const u=linea(x,y,z),de=suave(-.09,.09,z);/* del pecho a la espalda los pliegues pasan de a poco, sin costura en el costado */let b=dc;if(y<1.16)b=smin(b,falda(x,y,z,.014)+.15*suave(1.0,1.16,y),.07);const hx=x-.148,hy=1.42-y,fi=Math.atan2(-hx,hy),r=R2(hx,hy);
  const pk=suave(.05,.34,r)*(1-.72*suave(.150,.075,Math.abs(x-.132))*suave(-.02,-.08,z)*suave(.46,.60,y));/* en la cintura, donde el brazo derecho descansa, la tela va más fina */const ci=suave(-.09,-.155,x)*suave(.84,.96,y);let d=b-.022+.010*ci-(1-.6*ci)*(.0190*pk*onda(fi*(17+3*de)+Math.sin(r*6)*.9+(de*2-1)*1.1)*(.72+.40*Math.sin(fi*5+r*3))+.0048*pk*onda(fi*43+Math.sin(r*9+fi*3)*1.4))-(.017-.009*ci)*Math.exp(-cuad(u+.022)*1100);
  d=smax(d,u,.016);d=smax(d,.30-.13*x+.022*Math.sin(Math.atan2(x,z)*6)-y,.012);
  if(x>.03){d=smin(d,dCaps(x,y,z,m0,m1,.047)-.004*pliego(x*150),.035);
   uc=cola(x,y,z,b);d=smin(d,uc,.008+.05*suave(1.12,1.36,y))}
  return d};
 return{ruedo,linea,hueco,orla,cola:()=>uc,zigzag,hayManto:manto,partes:(x,y,z)=>{const c=carne(x,y,z),t=tunica(x,y,z,c);return[c,t,manto==='nada'?9:pano(x,y,z,Math.min(c,t))]},
  f(x,y,z){const c=carne(x,y,z),q=tunica(x,y,z,c),t=y>1.36?smin(c,q,.0001+.016*suave(1.36,1.41,y)):Math.min(c,q);/* el doblez del cuello se apoya en la piel sin dejar un filo */const he=y>1.42?-hueco(x,y,z):0,t2=y>1.42?smin(smin(smax(smax(c,R2(x,z+.0092+(1.53-y)*.097)-(mujer?.0475:.056)+(y-1.44)*.17-.10*suave(1.480,1.435,y),.006),y-1.492,.014),Math.min(smax(smax(c,he-.030,.006),y-1.462,.010),torso==='tunica'?smax(c,he-.014,.006):9),.0001+.012*suave(1.425,1.462,y)),q,.0001+.016*suave(1.36,1.41,y)):t;/* el cuello termina por dentro del de la cabeza, que es el que se ve; junto al escote la piel queda entera, para que el doblez de la tela no se quede sin apoyo */return manto==='nada'?t2:Math.min(t2,pano(x,y,z,t))},min:[-.34,ruedo-.03,-.32],max:[.34,manto==='capa'?1.565:1.53,.34]}}

/* ---------- miembros ---------- */
const HU={cadera:0,pecho:1,musloI:2,pierI:3,musloD:4,pierD:5,brazoI:6,anteI:7,manoI:8,punoI:9,brazoD:10,anteD:11,manoD:12,punoD:13,dedoD:14,cola:15,cabeza:16,nuca:17};
const BR={hy:1.352,cy:1.088,my:.842};                                // alturas de hombro, codo y muñeca en reposo
const PI_={hy:.84,ry:.465,ty:.075};
/* mano: dedos hacia -y, pulgar a +z, palma hacia -s·x. pose 0 abierta, 1 cerrada, 2 índice */
function moldeMano(pose,s,gr=0){const p=-s,D=[],pa=[0,.03,0],pb=[0,-.02,0];for(let i=0;i<4;i++){const z0=.026-.0175*i,l=[.070,.080,.075,.059][i],r=.0086-.0006*i+gr,a=[p*.002,-.080+.004*Math.abs(i-1),z0];let b,c;
  if(pose===1||(pose===2&&i>0)){b=[p*.030,-.096,z0*.95];c=[p*.040,-.066,z0*.9]}else if(pose===2){b=[p*.002,-.080-l*.55,z0];c=[p*.003,-.080-l*1.08,z0]}else{b=[p*(.008+.003*i),-.080-l*.52,z0*1.12];c=[p*(.020+.005*i),-.080-l*.97,z0*1.18]}D.push([a,b,r*1.08,r],[b,c,r,r*.86])}
 const t=pose===0?[[p*.004,-.018,.028],[p*.012,-.053,.053],[p*.018,-.083,.063]]:[[p*.008,-.020,.027],[p*.034,-.050,.035],[p*.046,-.072,.018]];
 return(x,y,z)=>{let d=smin(dElip(x-p*.002,y+.041,z,.0170,.050,.0365),dCaps(x,y,z,pa,pb,.0235,.0255),.02);if(d>.16)return d-.1;for(let i=0;i<8;i+=2)d=smin(d,Math.min(dCaps(x,y,z,D[i][0],D[i][1],D[i][2],D[i][3]),dCaps(x,y,z,D[i+1][0],D[i+1][1],D[i+1][2],D[i+1][3])),.007);
  return smin(d,Math.min(dCaps(x,y,z,t[0],t[1],.0122+gr,.0102+gr),dCaps(x,y,z,t[1],t[2],.0102+gr,.0083+gr)),.012)}}

/* junta partes esculpidas en una sola malla con huesos */
class Molde{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.b=[];this.w=[];this.i=[]}
 mete(e,pinta,pesa,T=[0,0,0],parte=0){const k=this.p.length/3;for(let i=0;i<e.ao.length;i++){const x=e.p[i*3],y=e.p[i*3+1],z=e.p[i*3+2];this.p.push(x+T[0],y+T[1],z+T[2]);this.n.push(e.n[i*3],e.n[i*3+1],e.n[i*3+2]);const f=pinta(x,y,z);this.c.push(clamp(f[0]*.5+.5)*255,clamp(f[1]*.5+.5)*255,clamp(f[2]*.5+.5)*255,clamp(f[3])*255);/* borde de la tunica, luz de rincon, filo, y en el ultimo dato la pieza y cuanto la mueve el viento */this.m.push(clamp(f[5]||0)*255,e.ao[i]*255,e.fi[i]*255,parte*64+Math.round(clamp(f[4]||0)*63));
   const q=pesa(x,y,z);if(q.length>4)q.sort((a,b)=>b[1]-a[1]);let s=0;for(let j=0;j<4;j++)s+=q[j]?q[j][1]:0;s=s||1;for(let j=0;j<4;j++){this.b.push(q[j]?q[j][0]:0);this.w.push(q[j]?Math.round(q[j][1]/s*255):0)}}
  for(const v of e.i)this.i.push(v+k)}}
const MEMO={}, recuerda=(k,f)=>MEMO[k]??=f();
const ALMACEN={};
function datosCabeza(o,fino=1){const q=moldeCabeza(o,[.034,.015,0,0][fino+1]),e=esculpe(q.f,q.min,q.max,[.076,.042,.0235,.0165][fino+1],{oc:[.05,.14],e:.021,fino:[0,0,.008,.006][fino+1]}),m=new Molde(),P0=[[HU.cabeza,1]],P=(x,y,z)=>{/* la base del cuello sigue al pecho y no a la cabeza: al mirar muy abajo ya no asoma por la espalda. El pelo de atras la acompana en parte; la barba, no */const k=suave(-.36,-.74,y);if(k<=0)return P0;const [p,c,t]=q.partes(x,y,z),h=suave(-.02,.05,p-Math.min(c,t)),w=k*lerp(1,.62*suave(.12,-.06,z),h);return w<=0?P0:[[HU.cabeza,1-w],[HU.nuca,w]]};
 m.mete(e,(x,y,z)=>{const [p,c,t]=q.partes(x,y,z);return[(p-c+.002)/.035,-1,(Math.min(p,c)-t)/.035,0,o.velo&&y<-.2&&z<0?.35:0]},P);return empaca(m)}
function datosCuerpo(o,fino=1){const capa=o.manto==='capa',q=moldeCuerpo(o,capa?[.016,.007,0,0][fino+1]:0),m=new Molde(),cel=(capa?[.030,.0170,.0140,.0100]:[.042,.024,.0140,.0100])[fino+1],nf=[0,0,.005,.004][fino+1],hb=(o.hombros||.168)+.020,largo=q.ruedo<.3,mu=o.mujer?.84:1,torso=o.torso||'tunica';
  /* hombro descubierto: junto a la articulación, torso y brazo se mueven igual en cada punto. Así la unión no se abre cuando el brazo se levanta */
  const libreH=s=>torso!=='tunica'&&!(s>0&&(torso==='exomis'||q.hayManto==='hombro'))&&q.hayManto!=='capa',tiraH=(s,x,y)=>libreH(s)?[suave(hb-.050,hb+.012,x*s),suave(1.19,1.29,y)]:[1,0];
 /* vestido y torso */
 const e=esculpe(q.f,q.min,q.max,cel,{oc:[.03,.09],e:.014,fino:nf});
 m.mete(e,(x,y,z)=>{const [c,t,p]=q.partes(x,y,z),c2=Math.min(c,t)-p,bt=Math.min(y-q.ruedo,y>1.25?Math.max(q.hueco(x,y,z),0)+.004:9);const bm=q.hayManto==='hombro'?Math.min(Math.max(-q.linea(x,y,z)*1.2,0)+.16*suave(1.22,1.36,y)*suave(.02,.09,x),x>.04&&y<1.2&&q.cola()<.006?y-q.zigzag(x):y-(.30-.13*x)):y-q.orla(x,z);const cin=o.cinto!==0&&t<p&&t<c?(.012-Math.abs(y-1.005-.03*Math.cos(Math.atan2(x,z))))/.02:-1;
  /* en el doblez, bajo la punta que cuelga, no se dibuja cenefa */const cu=q.cola(),bajo=cu<.013&&y<q.zigzag(x)+.004;return[cin,(c-t+.001)/.03,bajo?.09:(c2+.001)/.03,clamp(bm/.12,.02,1),suave(1.0,.3,y)*.8+(x>.06&&z<-.14&&y<1.25?.4*suave(1.25,.8,y):0),clamp(bt/.12,.02,1)]},
  (x,y,z)=>{const t=suave(.95,.62,y)*(largo?.86:.62),li=suave(-.13,.13,x),r=suave(.54,.36,y),ch=suave(.98,1.16,y),col=q.hayManto==='hombro'&&x>.03&&z<-.10&&y<1.2&&y>.44?suave(1.22,.85,y)*.7*suave(.035,.085,x)*suave(-.10,-.16,z)*(q.cola()<.006?1:suave(.46,.62,y)):0,s=x>0?1:-1,[ha,hv]=tiraH(s,x,y),br=ha*hv,k=(1-col)*(1-br);return[[s>0?HU.brazoI:HU.brazoD,br],[HU.cadera,(1-t)*(1-ch)*k],[HU.pecho,ch*k],[HU.cola,col],[HU.musloI,t*li*(1-r)*k],[HU.pierI,t*li*r*k],[HU.musloD,t*(1-li)*(1-r)*k],[HU.pierD,t*(1-li)*r*k]]});
 const nCu=m.p.length/3;
 /* brazos y manos. Si el hombro va desnudo, brazo y torso comparten la misma curvatura al tocarse y la unión no se nota */
 const manga=torso==='tunica'&&!o.sinMangas,lm=o.manga||.225,junta=(ns,ps,a0,a1,x0,s,F,otro)=>{/* donde uno queda dentro del otro se conserva su propia curvatura: si el brazo se aparta, esa parte queda a la vista */for(let i=a0*3;i<a1*3;i+=3){const x=ps[i]+x0,y=ps[i+1],z=ps[i+2];if(y<1.17||x*s<hb-.11)continue;const k=suave(1.17,1.28,y)*suave(hb-.11,hb-.06,x*s)*suave(-.013,-.001,otro(x,y,z));if(k<=0)continue;const e=.006,a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hip(a,b,c)||1,X=lerp(ns[i],a/l,k),Y=lerp(ns[i+1],b/l,k),Z=lerp(ns[i+2],c/l,k),L=hip(X,Y,Z)||1;ns[i]=X/L;ns[i+1]=Y/L;ns[i+2]=Z/L}};for(const s of[1,-1]){const B=s>0?[HU.brazoI,HU.anteI]:[HU.brazoD,HU.anteD],g=mu*(o.brazo||1),mg=manga||torso==='exomis'&&s>0,lz=manga?lm:.118,des=libreH(s),tapa_=s>0&&!mg&&!des&&q.hayManto==='hombro';/* la exomis cubre el hombro izquierdo con un vuelo corto */
  const A=[0,BR.hy,-.008],C=[0,BR.cy,-.014],Mu=[0,BR.my,0],K1=BR.hy-.03,K2=BR.hy-.14,K3=BR.cy-.06,yM=BR.hy-lz,fina=mg&&fino>0,D=manga?.095:.050;const carne=(x,y,z)=>{let d=mg?.0080*(fina?suave(yM+D*.45,yM+D*.9,y):suave(yM+.012,yM+.055,y)):0;return d+carne0(x,y,z)},carne0=(x,y,z)=>{let d=Math.min(dCaps(x,y,z,A,C,.047*g,.037*g),dCaps(x,y,z,C,Mu,.038*g,.0245*g));d=smin(d,dElip(x-s*.003,y-K1,z,.055*g,.082,.056*g),.03);d=smin(d,dElip(x,y-K2,z-.012,.041*g,.085,.040*g),.03);if(tapa_)d+=.014*suave(1.10,1.22,y);/* bajo el manto el hombro va mas fino: asi no asoma por la tela cuando el brazo se adelanta */if(des)d=smin(d,dCaps(x,y,z,[-s*.032,BR.hy+.034,-.012],[s*.006,BR.hy+.017,-.008],.042*g,.049*g),.03);/* hombro redondo: sigue la línea que baja del cuello */return smin(d,dElip(x,y-K3,z+.002,.040*g,.075,.039*g),.03)};
  const pli=(a,y)=>.0062*onda(a*7+y*13+Math.sin(a*2+y*19)*1.1)+.0016*onda(a*19-y*9),tela=(x,y,z,hueca=fina)=>{if(!mg)return 9;const t=clamp((BR.hy-y)/lz),r=(.060+(manga?.034:.016)*t)*mu,a=Math.atan2(x,z);/* el hombro es redondo: la manga nace de él */if(y>BR.hy)return R3(x,(y-BR.hy)*1.06,(z+.004)/1.06)-r;const d=(R2(x/r,(z+.004)/(r*1.06))-1)*r-pli(a,y)*t,h=yM+.012*Math.sin(a*4)-y,b=smin(smax(d,h,.010),R2(h+.004,d+.004)-.0080,.005);return hueca?smax(b,-smax(d+.0135,y-yM-D*.8,.014),.005):b};
  const f=(x,y,z)=>fina?smax(carne(x,y,z),y-yM-D-.02,.01):Math.min(carne(x,y,z),tela(x,y,z)),e0=recuerda('b'+[s,fino,g,mg,lz,des,tapa_],()=>esculpe(f,[-.12,BR.my-.03,-.12],[.12,BR.hy+.09,.12],[.030,.0175,.0135,.0095][fino+1],{oc:[.03,.08],e:.012,fino:nf})),e=fino>0?{...e0,n:e0.n.slice()}:e0;
  /* de cerca, la manga es una tela de verdad: dos caras, un canto delgado y el hueco por donde entra el brazo */
  if(fina)m.mete(recuerda('t'+[s,fino,g,mu,lz],()=>{const nu=[48,88][fino-1],nc=[3,5][fino-1],ne=[12,21][fino-1],ni=[4,8][fino-1],c=.0024,r0=.060*mu,L=[],K=[],bo=a=>yM+.012*Math.sin(a*4)+c,R=(a,y)=>{const t=clamp((BR.hy-y)/lz);return(.060+(manga?.034:.016)*t)*mu+pli(a,y)*t};
   for(let j=0;j<nc;j++){const q=j/nc*Math.PI/2;L.push(()=>[r0*Math.sin(q),BR.hy+r0*Math.cos(q)/1.06]);K.push(0)}
   for(let j=0;j<=ne;j++){const q=j/ne;L.push(a=>{const y=lerp(BR.hy,bo(a),q);return[R(a,y),y]});K.push(0)}
   for(const q of[.25,.5,.75]){L.push(a=>{const y=bo(a);return[R(a,y)-c+c*Math.cos(q*Math.PI),y-c*Math.sin(q*Math.PI)]});K.push(1)}
   for(let j=0;j<=ni;j++){const q=j/ni;L.push(a=>{const y=lerp(bo(a),yM+D,q);return[lerp(R(a,y)-2*c,.024*mu,suave(yM+D*.42,yM+D,y)),y]});K.push(2)}
   const p=[],n=[],ao=[],fi=[],ix=[],nl=L.length,P=(j,k)=>{const a=(k%nu)/nu*TAU,[r,y]=L[j](a);return[r*Math.sin(a),y,r*1.06*Math.cos(a)-.004]};
   for(let j=0;j<nl;j++)for(let k=0;k<nu;k++){const q=P(j,k),a=P(Math.max(0,j-1),k),b=P(Math.min(nl-1,j+1),k),o=P(j,k+nu-1),w=P(j,k+1),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[w[0]-o[0],w[1]-o[1],w[2]-o[2]],N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hip(...N);if(l<1e-12)N.splice(0,3,0,1,0);else for(let i=0;i<3;i++)N[i]/=l;
    const S=(t,h)=>{const X=q[0]+N[0]*t,Y=q[1]+N[1]*t,Z=q[2]+N[2]*t;return h?Math.min(carne(X,Y,Z),tela(X,Y,Z)):tela(X,Y,Z,false)};p.push(...q);n.push(...N);ao.push(clamp(.30+.35*clamp(S(.03,1)/.03)+.35*clamp(S(.08,1)/.08))*(K[j]>1?lerp(1,.5,suave(yM+.01,yM+D*.8,q[1])):1));fi.push(K[j]===1?.78:K[j]?.45:clamp(.5+(S(.012)+S(-.012))/.012*.75));
    if(j<nl-1){const A0=j*nu+k,B0=j*nu+(k+1)%nu;ix.push(A0,A0+nu,B0,B0,A0+nu,B0+nu)}}
   return{p,n,ao,fi,i:ix}}),(x,y,z)=>[-1,1,-1,0,suave(BR.hy,yM,y)*.4,clamp((y-yM-.012*Math.sin(4*Math.atan2(x,(z+.004)/1.06)))/.12,.02,1)],()=>[[B[0],1]],[s*hb,0,0],1);
   /* la muñeca: mano y antebrazo comparten la curvatura donde se cruzan, y no se nota dónde termina una y empieza el otro */
   const muneca=(ns,ps,y0,ma)=>{const F=(x,y,z)=>smin(ma(x,y,z),carne0(x,y+BR.my,z),.014),h=.005;for(let i=0;i<ps.length;i+=3){const x=ps[i],y=ps[i+1]-y0,z=ps[i+2],k=suave(-.034,-.010,y)*suave(.090,.055,y);if(k<=0)continue;const a=F(x+h,y,z)-F(x-h,y,z),b=F(x,y+h,z)-F(x,y-h,z),c=F(x,y,z+h)-F(x,y,z-h),l=hip(a,b,c)||1,X=lerp(ns[i],a/l,k),Y=lerp(ns[i+1],b/l,k),Z=lerp(ns[i+2],c/l,k),L=hip(X,Y,Z)||1;ns[i]=X/L;ns[i+1]=Y/L;ns[i+2]=Z/L}};
   if(fino>0)muneca(e.n,e.p,BR.my,moldeMano(0,s));
  if(!mg&&fino>0){const br=(x,y,z)=>carne(x-s*hb,y,z),F=(x,y,z)=>smin(q.f(x,y,z),br(x,y,z),.055);junta(e.n,e.p,0,e.p.length/3,s*hb,s,F,q.f);junta(m.n,m.p,0,nCu,0,s,F,br)}
  m.mete(e,(x,y,z)=>{if(fina)return[-1,-1,-1,0,0,1];const c=carne(x,y,z),t=tela(x,y,z);return[-1,(c-t)/.03,-1,0,mg&&t<c?suave(BR.hy,BR.hy-lz,y)*.4:0,mg?clamp((y-(BR.hy-lz))/.12,.02,1):0]},(x,y,z)=>{const k=suave(BR.cy+.045,BR.cy-.045,y),[ha,hv]=tiraH(s,x+s*hb,y),p=(1-ha)*hv;return[[HU.pecho,p],[B[0],(1-k)*(1-p)],[B[1],k*(1-p)]]},[s*hb,0,0],1);
  for(const [pose,hu] of s>0?[[0,HU.manoI],[1,HU.punoI]]:[[0,HU.manoD],[1,HU.punoD],[2,HU.dedoD]]){const e1=recuerda('m'+[s,pose,fino],()=>esculpe(moldeMano(pose,s,[.0032,.0012,0,0][fino+1]),[-.075,-.20,-.075],[.075,.045,.095],[.0125,.0085,.0068,.0052][fino+1],{oc:[.012,.03],e:.007,fino:nf*.5})),e=fino>0?{...e1,n:e1.n.slice()}:e1,P=[[hu,1]];if(fino>0)muneca(e.n,e.p,0,moldeMano(pose,s));m.mete(e,()=>[-1,-1,-1,0,0],(x,y)=>{/* la muneca se dobla con el antebrazo, sin escalon */const k=suave(-.024,.016,y);return k<=0?P:[[hu,1-k],[B[1],k]]},[s*hb,BR.my,0],2)}}
 /* piernas y sandalias */
 for(const s of[1,-1]){const B=s>0?[HU.musloI,HU.pierI]:[HU.musloD,HU.pierD],X=.088,a0=[0,PI_.hy,0],a1=[0,PI_.ry,.012],a2=[0,PI_.ty,-.012],h0=[0,.3,0],t0=[0,.058,-.030],t1=[s*.010,.036,.125],e0=[0,.045,-.045],e1=[0,.04,-.02],De=[0,1,2,3].map(i=>[[s*(-.021+i*.0165),.030,.118],[s*(-.024+i*.019),.022,.166-i*.011]]);
  const P=(x,y,z)=>{let d=9;if(!largo){d=Math.min(dCaps(x,y,z,a0,a1,.080*mu,.050*mu),dCaps(x,y,z,a1,a2,.048*mu,.030*mu));d=smin(d,dElip(x,y-.345,z+.026,.048*mu,.105,.048*mu),.03);d=smin(d,R3(x,y-PI_.ry,z-.022)-.045*mu,.02)}else d=dCaps(x,y,z,h0,a2,.04,.033);
   if(y>.3)return d;d=smin(d,dCaps(x,y,z,t0,t1,.036,.027),.03);d=smin(d,dCaps(x,y,z,e0,e1,.032),.02);for(let i=0;i<4;i++)d=smin(d,dCaps(x,y,z,De[i][0],De[i][1],.0115,.0098),.008);return d};
  const Su=(x,y,z)=>dCaja(x-s*.003,y-.006,z-.052,.047-.012*suave(.02,-.07,z),.009,.128,.006);const f=(x,y,z)=>y>.2?P(x,y,z):Math.min(P(x,y,z),Su(x,y,z)),e=recuerda('p'+[s,fino,mu,largo],()=>esculpe(f,[-.13,-.012,-.13],[.13,largo?.32:.93,.20],[.030,.021,.0125,.0092][fino+1],{oc:[.02,.06],e:.011,fino:nf*.7}));
  m.mete(e,(x,y,z)=>{const p=P(x,y,z),t=Su(x,y,z),a=Math.atan2(x,z),tira=Math.max(.0072-Math.abs(z-.075-(y-.04)*.4),.0072-Math.abs(z-.015-(y-.05)*.9),.008-Math.abs(y-.105-.02*Math.sin(a*2)),largo||fino<1||y>.36?-1:.007-Math.abs(((y*8.2+a/TAU*s)%1+1)%1-.5)*.12);return[Math.max((p-t)/.012,y<.40?tira/.006:-1),-1,-1,0,0]},(x,y,z)=>{const k=suave(PI_.ry+.05,PI_.ry-.05,y);return[[B[0],1-k],[B[1],k]]},[s*X,0,0],3)}
 const g=empaca(m);g.hb=hb;return g}
/* arreglos compactos, listos para la tarjeta y para viajar entre hilos */
function empaca(m){const nv=m.p.length/3,n=new Int16Array(nv*4);for(let i=0;i<nv;i++){n[i*4]=m.n[i*3]*32767;n[i*4+1]=m.n[i*3+1]*32767;n[i*4+2]=m.n[i*3+2]*32767}return{lista:1,p:new Float32Array(m.p),n,c:new Uint8Array(m.c),m:new Uint8Array(m.m),b:new Uint8Array(m.b),w:new Uint8Array(m.w),i:new Uint32Array(m.i)}}
const claveC=(o,f)=>'c'+f+JSON.stringify(o), claveK=(o,f)=>'k'+f+JSON.stringify(o);