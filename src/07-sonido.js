/* ============ SONIDO: lira de cuerda pulsada, ambientes, efectos y murmullo de voces. Todo sintetizado ============ */
let ac=null,MAE=null,BM=null,BF=null,BA=null,REV=null,RUI=null;
const MUS={esc:[0,2,4,7,9],base:146.83,paso:.34,dens:.72,sig:0,i:0,mot:null,vol:1,aulos:0};
let SONA={};                                                          // capas de ambiente pedidas por el lugar
const VOL=2.3;                                                        // volumen general, pensado para una sala con parlantes
const gan=(v,d)=>{const n=ac.createGain();n.gain.value=v;if(d)n.connect(d);return n};
function audio(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  const co=ac.createDynamicsCompressor();co.threshold.value=-15;co.ratio.value=5;co.connect(ac.destination);MAE=gan(S.son?VOL:0,co);
  const sr=ac.sampleRate,L=sr*2.8|0,b=ac.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let q=0;for(let i=0;i<L;i++){const t=i/L;q+=((Math.random()*2-1)-q)*(.85-.72*t);d[i]=q*Math.pow(1-t,2.8)}}
  REV=ac.createConvolver();REV.buffer=b;REV.connect(gan(.6,MAE));BM=gan(1.2,MAE);BF=gan(1,MAE);BA=gan(.8,MAE);fon=1;BM.connect(gan(.55,REV));BF.connect(gan(.22,REV));
  RUI=ac.createBuffer(1,sr*3,sr);const d=RUI.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;sonidos(SONA)}
 if(ac.state==='suspended')ac.resume().catch(()=>{});MAE.gain.setTargetAtTime(S.son?VOL:0,ac.currentTime,.05)}
/* mientras alguien habla, la música y el ambiente se retiran un poco */
let fon=1;
function fondo(v){if(!ac||v===fon)return;fon=v;BA.gain.setTargetAtTime(.8*v,ac.currentTime,.35);BM.gain.setTargetAtTime(1.2*(v<1?.72:1),ac.currentTime,.35)}
const suena=()=>ac&&S.son&&ac.state==='running';

/* --- lira: cuerda pulsada (Karplus y Strong) --- */
const CUER={};
function cuerda(f){const k=Math.round(f*2);if(CUER[k])return CUER[k];const sr=ac.sampleRate,L=sr*2.6|0,b=ac.createBuffer(1,L,sr),d=b.getChannelData(0),N=Math.max(2,Math.round(sr/f-.5)),de=Math.pow(.001,1/(f*2.4));let q=0;
 for(let i=0;i<N;i++){q+=((Math.random()*2-1)-q)*.5;d[i]=q}for(let i=N+1;i<L;i++)d[i]=(.5*d[i-N]+.5*d[i-N-1])*de;let m=.001;for(let i=0;i<L;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<L;i++)d[i]*=Math.min(1,(L-i)/(sr*.3))/m;return CUER[k]=b}
function toca(sem,v=.2,en=0,pan=0,bus=BM){if(!suena())return;const s=ac.createBufferSource(),g=gan(v),t=ac.currentTime+en;s.buffer=cuerda(MUS.base*2**(sem/12));let u=g;if(ac.createStereoPanner){u=ac.createStereoPanner();u.pan.value=pan;g.connect(u)}s.connect(g);u.connect(bus);s.start(t)}
/* aulos: caña suave, para los momentos hondos */
function soplo(sem,v=.05,dur=2,en=0){if(!suena())return;const t=ac.currentTime+en,o=ac.createOscillator(),p=ac.createOscillator(),l=ac.createOscillator(),lg=gan(3),f=ac.createBiquadFilter(),g=gan(0);o.type='triangle';p.type='sawtooth';const fr=MUS.base*2**(sem/12);o.frequency.value=fr;p.frequency.value=fr*1.003;l.frequency.value=5.1;l.connect(lg);lg.connect(o.detune);lg.connect(p.detune);lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(14,t+dur*.6);f.type='lowpass';f.frequency.value=fr*3.2;f.Q.value=1.4;const pg=gan(.35,f);p.connect(pg);o.connect(f);f.connect(g);g.connect(BM);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.18);g.gain.setValueAtTime(v,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);for(const q of[o,p,l]){q.start(t);q.stop(t+dur+.05)}}
const musicaDe=o=>{Object.assign(MUS,{esc:[0,2,4,7,9],base:146.83,paso:.34,dens:.72,vol:1,aulos:0},o);MUS.mot=null;MUS.i=0};
/* melodía que se va inventando sobre el modo del lugar: frases A A' B A y un silencio */
function musica(){if(!suena()||!MUS.vol)return;const n=ac.currentTime;if(MUS.sig<n-.5)MUS.sig=n+.2;
 while(MUS.sig<n+.3){const e=MUS.esc,L=e.length,i=MUS.i++,fr=(i/8|0)%6,p=i%8,en=MUS.sig-n;if(!MUS.mot||(i%48===0)){const ha=()=>{let d=(Math.random()*L|0);return Array.from({length:8},(_,k)=>{d=clamp(d+[-2,-1,-1,0,1,1,2][Math.random()*7|0],-1,L+2);return k===0||Math.random()<MUS.dens?d:null})};MUS.mot=[ha(),ha()]}
  const nota=d=>e[((d%L)+L)%L]+12*Math.floor(d/L);if(fr<4){let d=(fr===2?MUS.mot[1]:MUS.mot[0])[p];if(fr===1&&p>5&&d!==null)d-=1;if(fr===3&&p===7)d=0;
    if(d!==null)toca(nota(d)+12,(.10+.05*Math.random())*MUS.vol,en+Math.random()*.012,(p/8-.5)*.7);if(p===0)toca(nota(0),.13*MUS.vol,en,-.3);if(p===4&&fr!==3)toca(nota(fr===2?2:0)+(fr===2?0:7),.085*MUS.vol,en,.25);if(p===2&&fr===3)toca(nota(2)+12,.05*MUS.vol,en)}
  if(MUS.aulos&&p===0&&(fr===0||fr===3))soplo(nota([0,2,1,4][Math.random()*4|0])+(MUS.aulos>1?0:12),.034*MUS.vol*MUS.aulos,MUS.paso*7.5,en);
  MUS.sig+=MUS.paso*(p%2?.94:1.06)}}

/* --- efectos --- */
function rafaga({d=.3,f0=800,f1=f0,q=1,t='bandpass',v=.2,a=.004,en=0}={}){if(!suena())return;const n=ac.currentTime+en,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=gan(0);s.buffer=RUI;b.type=t;b.Q.value=q;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+d);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+a);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(b);b.connect(g);g.connect(BF);s.start(n,Math.random()*2);s.stop(n+d+.05)}
function silbo(f0,f1,d,v=.1,t='sine',en=0,a=.006){if(!suena())return;const n=ac.currentTime+en,o=ac.createOscillator(),g=gan(0);o.type=t;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+d);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+a);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(BF);o.start(n);o.stop(n+d+.05)}
const FX={
 clic(){toca(24,.07,0,0,BF)},
 bien(){[0,1,2,4].forEach((k,i)=>toca(MUS.esc[k%MUS.esc.length]+(k>=MUS.esc.length?12:0)+12,.16,i*.075,(i-1.5)*.2,BF))},
 mal(){toca(-5,.16,0,0,BF);toca(-6,.13,.10,0,BF)},
 triunfo(){[0,2,4,5,7,9].forEach((k,i)=>{const L=MUS.esc.length;toca(MUS.esc[k%L]+12*(k/L|0)+12,.17,i*.09,(i/5-.5)*.6,BF)});soplo(12,.05,2.2,.3)},
 paso(){rafaga({d:.07,f0:900+Math.random()*500,f1:300,q:.8,v:.13})},
 piedra(v=1){rafaga({d:.16,f0:420,f1:110,q:1.2,v:.5*v});silbo(120,55,.16,.22*v)},
 chapuzon(v=1){rafaga({d:.55,f0:1600,f1:380,q:.7,v:.35*v,a:.01});rafaga({d:.8,f0:3200,f1:900,q:.8,v:.12*v,en:.06,a:.03})},
 gota(){silbo(620,1350,.09,.09);silbo(900,1700,.06,.05,'sine',.05)},
 hielo(){for(let i=0;i<4;i++)silbo(2300+Math.random()*1900,1900+Math.random()*900,.18,.03,'triangle',i*.018);rafaga({d:.12,f0:5200,f1:2600,q:2,v:.07})},
 vapor(){rafaga({d:.7,f0:2600,f1:5200,q:.6,v:.09,a:.12})},
 quiebra(){for(let i=0;i<7;i++)rafaga({d:.10+Math.random()*.1,f0:700+Math.random()*1800,f1:240,q:1.4,v:.26,en:i*.03*Math.random()*2});silbo(90,40,.3,.25)},
 salto(){rafaga({d:.14,f0:500,f1:1500,q:.7,v:.17,a:.02})},
 trueno(){rafaga({d:2.6,f0:260,f1:42,q:.5,t:'lowpass',v:.9,a:.02});rafaga({d:.35,f0:2400,f1:300,q:.6,v:.3})},
 temblor(){rafaga({d:3,f0:90,f1:46,q:.8,t:'lowpass',v:1,a:.5})},
 tambor(v=1,agudo=0){silbo(agudo?190:118,agudo?120:62,.22,.34*v);rafaga({d:.05,f0:agudo?1400:700,f1:300,q:.8,v:.09*v})},
 brisa(){rafaga({d:1.1,f0:420,f1:900,q:.9,v:.12,a:.4})},
 fuego(){rafaga({d:.9,f0:300,f1:900,q:.5,v:.18,a:.2})},
 luz(){[12,19,24,28].forEach((s,i)=>toca(s+MUS.esc[0],.10,i*.05,(i-1.5)*.3,BF));soplo(12,.035,1.8)},
 aplauso(k=1){for(let i=0;i<34*k;i++)rafaga({d:.045,f0:1100+Math.random()*1300,f1:900,q:1.6,v:.16+Math.random()*.16,en:Math.random()*1.6})},
 murmura(){rafaga({d:1.2,f0:420,f1:360,q:2.4,v:.34,a:.4});rafaga({d:1,f0:1000,f1:850,q:3,v:.14,a:.35,en:.1})}};

/* --- voces: sílabas sin palabras, con el timbre de cada personaje --- */
function silaba(v){if(!suena()||!v)return;const t=ac.currentTime,o=ac.createOscillator(),f=v.f*(1+(Math.random()-.5)*.24),g=gan(0);o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*(.90+Math.random()*.16),t+.10);g.gain.linearRampToValueAtTime(.17*(v.v||1),t+.018);g.gain.exponentialRampToValueAtTime(.0004,t+.125);
 for(const q of[[700,1150],[450,1850],[320,2250],[520,900],[360,720]][Math.random()*5|0]){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=q*(v.t||1);b.Q.value=6;o.connect(b);b.connect(g)}g.connect(BF);o.start(t);o.stop(t+.15)}

/* --- ambientes: capas que suben y bajan según el lugar --- */
const CAPS_={};
const capaRuido=(tipo,f,q,lfo,prof,dest='gain')=>()=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),m=gan(1),g=gan(0,BA),l=ac.createOscillator(),lg=gan(prof);s.buffer=RUI;s.loop=true;b.type=tipo;b.frequency.value=f;b.Q.value=q;l.frequency.value=lfo;l.connect(lg);lg.connect(dest==='gain'?m.gain:b.frequency);s.connect(b);b.connect(m);m.connect(g);s.start(0,Math.random()*2);l.start();return g};
const HACE={mar:capaRuido('lowpass',520,.4,.11,.55),viento:capaRuido('bandpass',520,1.1,.17,260,'f'),rio:capaRuido('bandpass',1500,.45,.7,.18),fuego:capaRuido('lowpass',380,.7,2.3,.3),gente:capaRuido('bandpass',470,2.2,2.7,.4),sala:capaRuido('lowpass',160,.6,.07,.2),
 grillos:()=>{const o=ac.createOscillator(),a=gan(0),b=gan(0),g=gan(0,BA),l=ac.createOscillator(),l2=ac.createOscillator();o.frequency.value=4350;l.type='square';l.frequency.value=17;l2.type='square';l2.frequency.value=1.15;l.connect(gan(.5,a.gain));l2.connect(gan(.5,b.gain));o.connect(a);a.connect(b);b.connect(g);for(const q of[o,l,l2])q.start();return g}};
const NIV_={mar:.16,viento:.11,rio:.055,fuego:.25,gente:.18,sala:.34,grillos:.012};
function sonidos(o){SONA=o||{};if(!ac)return;for(const k in HACE){const v=(SONA[k]||0)*NIV_[k];if(!CAPS_[k]&&!v)continue;const g=CAPS_[k]??=HACE[k]();g.gain.setTargetAtTime(v,ac.currentTime,.9)}}
/* sueltos: aves, martillos, crujidos del fuego */
let sigAve=0,sigObra=0,sigCru=0;
function sueltos(t){if(!suena())return;if(SONA.aves&&t>sigAve){sigAve=t+1.5+Math.random()*5/SONA.aves;const f=2300+Math.random()*1500,n=2+Math.random()*4|0;for(let i=0;i<n;i++)silbo(f*(1+Math.random()*.2),f*(.8+Math.random()*.5),.09,.018*SONA.aves,'sine',i*.12)}
 if(SONA.gaviotas&&t>sigAve){sigAve=t+4+Math.random()*9;for(let i=0;i<3;i++)silbo(1250,820,.28,.016,'triangle',i*.34)}
 if(SONA.obra&&t>sigObra){sigObra=t+(Math.random()<.7?.55:2.2+Math.random()*3);silbo(1900+Math.random()*90,1500,.09,.03*SONA.obra,'triangle');rafaga({d:.05,f0:2600,f1:900,q:2,v:.05*SONA.obra})}
 if(SONA.fuego&&t>sigCru){sigCru=t+.05+Math.random()*.4;rafaga({d:.03,f0:1500+Math.random()*2500,f1:800,q:2,v:.05*SONA.fuego*Math.random()})}}
