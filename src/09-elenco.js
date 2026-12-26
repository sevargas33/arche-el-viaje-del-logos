/* ============ ELENCO: quiénes son, cómo se ven y cómo suenan ============ */
const APRENDIZ=[
 {cabeza:{pelo:'rizos',ancho:.96},cuerpo:{ruedo:.52,manto:'capa',hombros:.150,talle:.94},color:{piel:'#b07a52',pelo:'#2c1b14',tunica:'#f3ead6',manto:'#c2342c',filete:'#1d4f91'}},
 {cabeza:{pelo:'trenza',mujer:1,cinta:1},cuerpo:{ruedo:.46,manto:'capa',hombros:.140,mujer:1,talle:.94},color:{piel:'#c79470',pelo:'#5a3018',tunica:'#f3ead6',manto:'#1f6f8c',filete:'#d79a35',cinta:'#d79a35'}},
 {cabeza:{pelo:'apretado'},cuerpo:{ruedo:.52,manto:'capa',hombros:.150,talle:.94},color:{piel:'#6f452c',pelo:'#17100d',tunica:'#e6bf62',manto:'#7a2a4a',filete:'#fff3da'}},
 {cabeza:{pelo:'ondas',mujer:1},cuerpo:{ruedo:.46,manto:'capa',hombros:.140,mujer:1,talle:.94},color:{piel:'#8a5a3a',pelo:'#20130e',tunica:'#e4e9df',manto:'#35603f',filete:'#d79a35'}}].map(o=>({...o,e:.95,cabezon:1.05,voz:{f:215,t:1.18,v:.8}}));
const ELENCO={
 get 'Tú'(){return APRENDIZ[S.cara]||APRENDIZ[0]},
 'Mercader fenicia':{cabeza:{pelo:'recogido',mujer:1,velo:.72,cinta:1},cuerpo:{mujer:1,manto:'hombro',hombros:.148,talle:1.02},color:{piel:'#8f5c3a',pelo:'#1c110d',tunica:'#e2b04a',manto:'#5b2a6e',cinta:'#5b2a6e',filete:'#f0c55e'},voz:{f:190,t:1.1}},
 'Escriba':{cabeza:{pelo:'ondas',barba:.25,cinta:1},cuerpo:{manto:'hombro',talle:.92},color:{piel:'#c79068',pelo:'#6b3a20',tunica:'#f0e6d0',manto:'#2f7a6c',cinta:'#2f7a6c',filete:'#d79a35'},papiro:1,voz:{f:128}},
 'Ciudadano':{cabeza:{pelo:'rizos',barba:.42,nariz:1.1},cuerpo:{manto:'hombro',talle:1.05,panza:.3},color:{piel:'#b77f56',pelo:'#3a2216',tunica:'#f3ead6',manto:'#1f5fa3',filete:'#f0c55e'},voz:{f:112}},
 'Anciana':{cabeza:{pelo:'recogido',mujer:1,edad:1.4,velo:.62},cuerpo:{mujer:1,manto:'hombro',hombros:.145},color:{piel:'#bd8d68',pelo:'#d8d2c8',tunica:'#e9dcc0',manto:'#4d7a5c',cinta:'#e9dcc0',filete:'#c2342c'},baston:1,e:.95,voz:{f:172,t:1.05}},
 'Viajera':{cabeza:{pelo:'trenza',mujer:1,gorro:'petaso'},cuerpo:{ruedo:.34,mujer:1,manto:'capa',hombros:.150},color:{piel:'#6e4229',pelo:'#19100c',tunica:'#d8b98a',manto:'#a8322a',cinta:'#8a6134',filete:'#f3ead6'},baston:1,voz:{f:182,t:1.1}},
 'Sacerdotisa':{cabeza:{pelo:'recogido',mujer:1,cinta:1},cuerpo:{mujer:1,manto:'hombro',hombros:.148,ruedo:.07},color:{piel:'#c08a62',pelo:'#24140e',tunica:'#fbf6ea',manto:'#6b2f6f',cinta:'#e2b13c',filete:'#e2b13c'},voz:{f:178,t:1.08}},
 'Arquitecta':{cabeza:{pelo:'recogido',mujer:1},cuerpo:{mujer:1,manto:'nada',faldon:1,hombros:.152,ruedo:.30},color:{piel:'#b57b52',pelo:'#4a2716',tunica:'#dfa53c',filete:'#1d4f91'},papiro:1,voz:{f:195,t:1.12}},
 'Tales':{cabeza:{pelo:'calvo',barba:.55,edad:1,nariz:1.12},cuerpo:{panza:.7,talle:1.06},color:{piel:'#b5835c',pelo:'#dcd5c6',tunica:'#efe4cc',manto:'#24588f'},baston:1,voz:{f:98,t:.95}},
 'Anaximandro':{cabeza:{pelo:'ondas',barba:.40,cinta:1},cuerpo:{talle:.96},color:{piel:'#c39069',pelo:'#6b3f22',tunica:'#e9d9b4',manto:'#5c3a78',cinta:'#d8a23a'},voz:{f:118}},
 'Anaxímenes':{cabeza:{pelo:'apretado',barba:.12,bigote:0},cuerpo:{talle:.94,manto:'hombro',hombros:.162},color:{piel:'#a06a44',pelo:'#241712',tunica:'#f3ead6',manto:'#6fa7b8',filete:'#c2342c'},voz:{f:142,t:1.04}},
 'Heráclito':{cabeza:{pelo:'largo',barba:1,nariz:1.1},cuerpo:{torso:'desnudo',talle:.92},color:{piel:'#a87450',pelo:'#231512',manto:'#8c2a22'},voz:{f:92,t:.92}},
 'Parménides':{cabeza:{pelo:'rizos',barba:.72,edad:1},cuerpo:{},color:{piel:'#a5744f',pelo:'#b5aea3',tunica:'#dcd7ca',manto:'#f3eee2',filete:'#2a2a30'},baston:1,voz:{f:88,t:.96}},
 'Demócrito':{cabeza:{pelo:'rizos',barba:.4},cuerpo:{torso:'exomis',manto:'nada',ruedo:.10,panza:.4},color:{piel:'#c99a72',pelo:'#4a2a18',tunica:'#d99a2b',filete:'#1d4f91'},voz:{f:132,t:1.02}}};
const SABIOS6=['Tales','Anaximandro','Anaxímenes','Heráclito','Parménides','Demócrito'];
/* gente de fondo: mallas livianas, muchos colores */
const VULGO=[{cabeza:{pelo:'rizos',barba:.3},cuerpo:{}},{cabeza:{pelo:'recogido',mujer:1,velo:.6},cuerpo:{mujer:1,hombros:.148}},{cabeza:{pelo:'apretado',barba:.2},cuerpo:{ruedo:.5,manto:'nada'}},{cabeza:{pelo:'calvo',barba:.5,edad:1},cuerpo:{panza:.6}},{cabeza:{pelo:'recogido',mujer:1},cuerpo:{mujer:1,manto:'nada',faldon:1,hombros:.15}},{cabeza:{pelo:'ondas'},cuerpo:{ruedo:.5,manto:'capa',hombros:.155}}].map(o=>({...o,fino:0}));
VULGO.forEach((o,i)=>ELENCO['v'+i]=o);
const TINTES=['#b9402f','#2a5f9a','#d8a23a','#3f7a5c','#7a3a68','#e6d7b8','#c96f3a','#4a8a99','#8c2a22','#efe4cc'],PIELES=['#c99a72','#b07a52','#8a5a3a','#a87450','#6f452c'],PELOS=['#231512','#3a2216','#5a3018','#17100d','#cfc8bc'];
/* uno del montón, con colores al azar pero repetibles */
function vecino(i,o={}){const z=azar(i*37+11),t=(n)=>n[z()*n.length|0];return pers('v'+(o.tipo??(z()*6|0)),{extra:1,fino:0,...o,color:{piel:t(PIELES),pelo:t(PELOS),tunica:t(TINTES),manto:t(TINTES),filete:z()>.5?'#e2b13c':'#f3ead6',...o.color}})}
const VUL=['v0','v1','v2','v3','v4','v5'];
