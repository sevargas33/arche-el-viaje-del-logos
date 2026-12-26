/* ============ LUZ: motor 3D propio en WebGL2, sin librerías ============
   Orden de un cuadro: sombras (cerca y lejos) → escena, corrida menos de un pixel en cada cuadro → cielo → agua, que refleja y deja ver lo ya dibujado
   → oclusión y sombra de contacto → luz en el aire → acumulación de cuadros (bordes limpios, más resolución) → desenfoque, resplandor y revelado. */
const cv=$('#c');
const gl0=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
const SIN3D=!gl0;                                                  // sin WebGL2 el relato y las preguntas siguen funcionando
const gl=gl0||new Proxy({},{get:()=>()=>null});
const HDR=!SIN3D&&!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
const ANI=!SIN3D&&gl.getExtension('EXT_texture_filter_anisotropic');
const CRONO=!SIN3D&&gl.getExtension('EXT_disjoint_timer_query_webgl2');
if(gl0)cv.addEventListener('webglcontextlost',e=>{e.preventDefault();avisoGrafico()});

/* --- calidad: px es lo que se dibuja y sal lo que se muestra; la acumulación de cuadros completa la diferencia --- */
const NIVEL=[{n:'liviana',px:.46e6,sal:.95e6,som:1024,cada:12,ao:0,dof:0,ray:0,ref:0,nub:5},{n:'media',px:.80e6,sal:1.6e6,som:1536,cada:8,ao:1,dof:1,ray:1,ref:1,nub:8},{n:'alta',px:1.20e6,sal:2.6e6,som:2048,cada:7,ao:1,dof:1,ray:1,ref:1,nub:12}];
/* en automático la calidad recorre una sola escala: nivel y puntos que se dibujan por cuadro */
const ESCALA=[[2,2.6e6],[2,1.9e6],[2,1.45e6],[2,1.1e6],[2,8.4e5],[2,6.4e5],[1,6.4e5],[1,5e5],[0,4.6e5],[0,3.5e5],[0,2.6e5],[0,1.7e5]],ESC0=matchMedia('(pointer:coarse)').matches?6:3;
let ies=clamp(S.nit??ESC0,0,8),niv=SIN3D?0:S.grafica==='auto'?ESCALA[ies][0]:Math.max(0,NIVEL.findIndex(x=>x.n===S.grafica));

/* --- texturas --- */
const UNI={uRui:0,uSomb:1,uOla:2,uTex:3,uC:4,uD:5,uA:6,uB:7,uMv:8,uR:9,uF:10,uSomb2:11,uSomD:12,uMat:13,uNubT:14};
function textura(w,h,datos,{rep=false,mip=false,lin=true,int=gl.RGBA8,fmt=gl.RGBA,tipo=gl.UNSIGNED_BYTE,lado=false}={}){
 const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);
 if(datos&&datos.nodeName)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,datos);else gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,tipo,datos);
 const f=lin?gl.LINEAR:gl.NEAREST,e=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:f);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,e);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,lado?gl.CLAMP_TO_EDGE:e);
 if(mip){gl.generateMipmap(gl.TEXTURE_2D);if(ANI)gl.texParameterf(gl.TEXTURE_2D,ANI.TEXTURE_MAX_ANISOTROPY_EXT,8)}
 return t}
/* lienzo 2D convertido en textura: letras, mapas, vasijas */
function pintado(w,h,f,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);if(!SIN3D)gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);const t=textura(w,h,c,{mip:true,...o});if(!SIN3D)gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);return t}
const repinta=(t,c)=>{gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D)};

/* ruido repetible. r: nubes de valor; g: losas; b: veta de madera; a: células */
const TRUI=(()=>{const n=512,d=new Uint8Array(n*n*4),r=azar(7);
 const red=(px,py)=>{const t=new Float32Array(px*py);for(let i=0;i<t.length;i++)t[i]=r();return[px,py,t]};
 const fb=[[8,.46],[16,.26],[32,.15],[64,.08],[128,.05]].map(([p,a])=>[red(p,p),a]),ve=[[6,64,.5],[12,128,.3],[3,24,.2]].map(([p,q,a])=>[red(p,q),a]);
 /* suma de redes: el peso de cada columna se calcula una sola vez, y así la primera imagen aparece antes */
 const suma=L=>{const F=new Float64Array(n*n),X0=new Int32Array(n),X1=new Int32Array(n),K=new Float64Array(n);for(const [[px,py,t],am] of L){for(let x=0;x<n;x++){const u=x/n*px,X=u|0,a=u-X;X0[x]=X%px;X1[x]=(X+1)%px;K[x]=a*a*(3-2*a)}
   for(let y=0,i=0;y<n;y++){const v=y/n*py,Y=v|0;let b=v-Y;b=b*b*(3-2*b);const A=(Y%py)*px,B=((Y+1)%py)*px;for(let x=0;x<n;x++,i++){const a=K[x],p=t[A+X0[x]],s=t[B+X0[x]];F[i]+=((p+(t[A+X1[x]]-p)*a)*(1-b)+(s+(t[B+X1[x]]-s)*a)*b)*am}}}return F};
 const celdas=(c,j)=>{const P=new Float64Array(c*c*3),s=[0,0,0];for(let i=0;i<c*c;i++){P[i*3]=.5+(r()-.5)*j;P[i*3+1]=.5+(r()-.5)*j;P[i*3+2]=r()}
  return(u,v)=>{u*=c;v*=c;const X=u|0,Y=v|0;let a=9,b=9,id=0;for(let y=-1;y<2;y++){const q=((Y+y+c)%c)*c;for(let x=-1;x<2;x++){const k=(q+(X+x+c)%c)*3,e=Math.abs(X+x+P[k]-u),f=Math.abs(Y+y+P[k+1]-v),D=(e>f?e:f)*.55+hip(e,f)*.45;if(D<a){b=a;a=D;id=P[k+2]}else if(D<b)b=D}}s[0]=a;s[1]=b;s[2]=id;return s}};
 const los=celdas(8,.62),cel=celdas(20,.95),Fa=suma(fb),Ma=suma(ve);
 for(let y=0,i=0,k=0;y<n;y++)for(let x=0;x<n;x++,i+=4,k++){const u=x/n,v=y/n,L=los(u,v),e=suave(.0,.26,L[1]-L[0]);
  d[i]=clamp((Fa[k]-.5)*1.5+.5)*255;d[i+1]=e*(.70+.30*L[2])*255;d[i+2]=clamp((Ma[k]-.5)*1.5+.5)*255;d[i+3]=clamp(cel(u,v)[0]*1.3)*255}
 return textura(n,n,d,{rep:true,mip:true})})();
/* olas repetibles: normal en rg, altura en b. Cada onda se repite, así que basta una tabla por onda */
const TOLA=(()=>{const n=256,h=new Float32Array(n*n),r=azar(21),w=[];for(let i=0;i<34;i++){const a=(r()-.5)*2.6,k=2+r()*r()*17;w.push([Math.round(Math.cos(a)*k),Math.round(Math.sin(a)*k),r()*TAU,1/Math.pow(k,1.12)])}
 for(const [a,b,f,m] of w){const tb=new Float64Array(n),im=(a+b)&1?0:1,st=((a%n)+n)%n;for(let k=0;k<n;k++)tb[k]=(1-Math.abs(Math.sin(k/n*Math.PI+f*.5))*1.25)*m*im+Math.sin(k/n*TAU+f)*m*.55;
  for(let y=0,i=0;y<n;y++){let k=((b*y)%n+n)%n;for(let x=0;x<n;x++,i++){h[i]+=tb[k];k+=st;if(k>=n)k-=n}}}
 let a=1e9,b=-1e9;for(const v of h){a=Math.min(a,v);b=Math.max(b,v)}
 const d=new Uint8Array(n*n*4),H=(x,y)=>(h[((y+n)%n)*n+(x+n)%n]-a)/(b-a);
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const dx=(H(x+1,y)-H(x-1,y))*7,dy=(H(x,y+1)-H(x,y-1))*7,l=hip(dx,dy,1);d[i]=(-dx/l*.5+.5)*255;d[i+1]=(-dy/l*.5+.5)*255;d[i+2]=H(x,y)*255;d[i+3]=255}
 return textura(n,n,d,{rep:true,mip:true})})();

/* --- fragmentos de sombreador compartidos --- */
const G_COM=`precision highp sampler2D;precision highp sampler2DShadow;precision highp sampler2DArray;
uniform vec3 uEye,uL,uSol,uCie,uSue,uNie,uNieS,uCen,uHor,uHalo;uniform vec4 uNP,uLen,uSB,uSB2;uniform mat4 uSM,uSM2;
uniform sampler2DShadow uSomb,uSomb2;uniform sampler2D uSomD,uRui;uniform sampler2DArray uMat;uniform float uT,uFra;uniform vec4 uLu[4],uLc[4];uniform int uNL;
float fAmb=1.,gS=1.,gW=0.,gO=0.;/* qué parte de la luz es ambiente: solo a esa la apaga la oclusión; y cuánto sol llega; gW ablanda el paso de luz a sombra, gO despega la sombra de los pliegues chicos */
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float rui(vec2 p){return texture(uRui,p).r;}
float rui3(vec3 p){return (texture(uRui,p.xy).r+texture(uRui,p.yz+.37).r+texture(uRui,p.zx+.71).r)/3.;}
/* ruido suavizado para relieves: sin la cuadrícula del filtro bilineal */
float ruiS(vec2 p){p=p*64.-.5;vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uRui,(i+f+.5)/64.,3.).r;}
/* ruido que cambia en cada cuadro: la acumulación lo promedia */
float ign(vec2 p){p+=5.588238*uFra;return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
const vec2 DIS[8]=vec2[8](vec2(.25,0.),vec2(-.3193,.2925),vec2(.0489,-.5569),vec2(.4024,.5249),vec2(-.7385,-.1307),vec2(.6996,-.4448),vec2(-.2342,.8705),vec2(-.446,-.8594));
const vec2 VOG[16]=vec2[16](vec2(0.1768,0.0),vec2(0.2846,0.3712),vec2(-0.1655,0.6155),vec2(-0.7123,0.294),vec2(-0.7647,-0.4432),vec2(-0.1265,-0.9761),vec2(-0.2258,0.2068),vec2(0.0346,-0.3938),vec2(-0.5222,-0.0924),vec2(0.4947,-0.3147),vec2(-0.3156,-0.6076),vec2(0.6846,0.25),vec2(0.3434,-0.7337),vec2(0.2537,0.8089),vec2(0.8971,-0.1972),vec2(-0.5475,0.7788));
/* sombra arrojada: nítida donde toca y más blanda mientras más lejos está lo que la arroja; un segundo mapa cubre lo distante. Dentro de la lente se usa solo el segundo, que ahí se dibuja sin los personajes del mito: así no quedan sus sombras sin ellos */
float sombra(vec3 p,vec3 n){float r=ign(gl_FragCoord.xy),a=r*6.2832,s=0.;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));
 vec4 q=uSM*vec4(p+n*uSB.x,1.);vec3 c=q.xyz*.5+.5;float b=max(abs(q.x),abs(q.y));
 if(b+r*.10<1.&&c.z<1.&&!(uLen.z>0.&&distance(gl_FragCoord.xy,uLen.xy)<uLen.z)){c.z-=uSB.z;float zb=0.,nb=0.;/* la primera mirada va al centro: sin ella, en plena sombra quedan puntos de luz */for(int i=0;i<5;i++){float z=textureLod(uSomD,i==0?c.xy:c.xy+m*DIS[i+1]*uSB.w,0.).r;if(z<c.z){zb+=z;nb+=1.;}}if(nb<.5)return 1.;
  float e=clamp((c.z-zb/nb)*uSB.y,uSB2.w,uSB.w);for(int i=0;i<6;i++)s+=textureLod(uSomb,vec3(c.xy+m*VOG[i]*e,c.z),0.);/* en la penumbra ancha seis miradas dejan trama: ahí, y solo ahí, se toman diez más */if(s>.02&&s<5.98&&e>uSB2.w*1.6){for(int i=6;i<16;i++)s+=textureLod(uSomb,vec3(c.xy+m*VOG[i]*e,c.z),0.);return s/16.;}return s/6.;}
 q=uSM2*vec4(p+n*uSB2.x,1.);c=q.xyz*.5+.5;b=max(abs(q.x),abs(q.y));if(b>1.||c.z>1.)return 1.;c.z-=uSB2.z;
 for(int i=0;i<3;i++)s+=textureLod(uSomb2,vec3(c.xy+m*DIS[i*2+1]*uSB2.y,c.z),0.);return mix(s/3.,1.,smoothstep(.86,1.,b));}
vec3 cielo(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uCen,pow(h,.5));float s=max(dot(d,uL),0.);return c+uHalo*(pow(s,5.)*.22+pow(s,40.)*.5);}
/* lo que se refleja en una dirección, más borroso mientras más áspera la superficie */
vec3 entorno(vec3 R,float ru){vec3 a=mix(uSue,uCie,smoothstep(-.6,.6,R.y)),s=mix(uSue*.8+uSol*.12*max(uL.y,0.),cielo(vec3(R.x,max(R.y,0.),R.z)),smoothstep(-.06-ru*.4,.10+ru*.4,R.y));return mix(s,a,smoothstep(.30,.85,ru));}
vec3 envB(vec3 f0,float r,float nv){vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 k=vec2(-1.04,1.04)*a+q.zw;return f0*k.x+k.y;}
/* luz: sol con brillo según la aspereza, cielo y rebote del suelo, reflejo del entorno, luz que atraviesa hojas y piel.
   br brillo · met metal · tra deja pasar luz · piel */
vec3 luz(vec3 alb,vec3 N,vec3 G,vec3 P,float ao,float br,float met,float tra,float piel){vec3 V=normalize(uEye-P);float nl=dot(N,uL),nv=max(dot(N,V),.03),ru=mix(.97,.15,br),s=nl>-.02-gW||tra+piel>0.?sombra(P+G*gO,tra>0.&&dot(G,uL)<0.?-G:G):0.;gS=s;/* en el borde de la sombra la piel se enciende */vec3 s3=mix(vec3(s),pow(vec3(s),vec3(.55,1.,1.25)),piel);
 vec3 df=alb*(1.-met),f0=mix(vec3(.04),alb,met),am=mix(uSue,uCie,N.y*.5+.5)+uSue*.35*max(0.,-nl);
 vec3 d=vec3(max((nl+gW)/(1.+gW),0.));if(piel>0.){vec3 w=vec3(.42,.18,.11);d=mix(d,pow(clamp((nl+w)/(1.+w),0.,1.),vec3(1.35)),piel);}
 vec3 di=df*uSol*d*s3;if(tra>0.)di+=df*uSol*s*tra*(max(-nl,0.)*.55+pow(max(dot(-V,uL),0.),5.)*.9)*mix(vec3(1.12,1.15,.55),vec3(1.9,.42,.22),step(.01,piel));
 if(nl>0.){vec3 H=normalize(V+uL);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),a=ru*ru,a2=a*a,q=nh*nh*(a2-1.)+1.;di+=uSol*s*nl*min(a2/(q*q)*.5/mix(2.*nl*nv,nl+nv,a),18.)*(f0+(1.-f0)*pow(1.-vh,5.));}
 for(int i=0;i<uNL;i++){/* lámparas y fuegos: alumbran lo que tienen cerca */vec3 q=uLu[i].xyz-P;float e=dot(q,q),k=max(0.,1.-e/(uLu[i].w*uLu[i].w));k=k*k/(1.+e*1.3);q*=inversesqrt(e+1e-4);float w=max((dot(N,q)+.22)/1.22,0.),h=max(dot(N,normalize(V+q)),0.);di+=uLc[i].rgb*k*(df*w*(.55+.45*ao)+f0*pow(h,mix(6.,160.,br*br))*(.4+3.*br*br));}
 vec3 ac=max(vec3(ao),((ao*(2.0404*df-.3324)-4.7951*df+.6417)*ao+2.7552*df+.6903)*ao);/* en los rincones la luz rebota y toma el color de lo que hay */vec3 R=reflect(-V,N),ab=df*am*ac+envB(f0,ru,nv)*entorno(R,ru)*ao;float f=1.-nv;ab+=f*f*f*uSol*.10*pow(max(dot(-V,uL),0.),2.)*ao;
 float l=lum(ab);fAmb=l/max(l+lum(di),1e-4);return ab+di;}
vec3 niebla(vec3 c,vec3 P){vec3 q=P-uEye;float r=length(q),y=max((P.y+uEye.y)*.5,0.),k=1.-exp(-r*uNP.x*(.25+.75*exp(-y*uNP.y)));float s=pow(max(dot(q/max(r,.001),uL),0.),5.);k=clamp(k*uNP.z,0.,1.);fAmb*=(1.-k)*(1.-k);return mix(c,mix(uNie,uNieS,s),k);}
vec3 relieve(vec3 N,vec3 P,float h,float k){vec3 a=dFdx(P),b=dFdy(P),r=cross(b,N),t=cross(N,a);float e=dot(a,r);vec3 g=sign(e)*(dFdx(h)*r+dFdy(h)*t);return normalize(abs(e)*N-g*k);}
/* greca: v de 0 a 1 en el alto de la banda */
float greca(vec2 u){ivec2 c=ivec2(floor(vec2(fract(u.x)*6.,clamp(u.y,0.,.999)*5.)));int r=c.y==0?63:c.y==1?32:c.y==2?46:c.y==3?34:62;return float((r>>(5-c.x))&1);}
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
`;
/* cuánto se movió cada punto desde el cuadro anterior; 9 quiere decir que está quieto y basta con la cámara */
const G_MOV=`layout(location=0) out vec4 o;layout(location=1) out vec4 om;uniform mat4 uVPn,uVPa;uniform vec2 uMo;
vec4 mov(vec3 P,vec3 P0){vec4 a=uVPn*vec4(P,1.),b=uVPa*vec4(P0,1.);return vec4((a.xy/a.w-b.xy/b.w)*.5,0.,1.);}
`;
/* lente de dos miradas y disolución: descartan fragmentos según la capa del objeto */
const G_CAPA=`uniform vec4 uCap;uniform vec3 uBrasa;
void capa(vec3 P,out float bor){bor=0.;if(uCap.x>.5){bool d=distance(gl_FragCoord.xy,uLen.xy)<uLen.z;if(uCap.x<1.5?d:!d)discard;}
 if(uCap.y>0.){float n=rui3(P*uCap.z)*.8+.1+P.y*uCap.w;float k=n-uCap.y;if(k<0.)discard;bor=smoothstep(.05,0.,k);}}
`;
const G_VIENTO=`uniform vec4 uVi;
vec3 viento(vec3 w,float v,float f){float r=textureLod(uRui,w.xz*.012-uVi.xy*uT*.03,2.).r-.35;float s=sin(uT*(1.6+f)+w.x*.7+w.z*.5+f*9.)*.5+sin(uT*3.1+w.x*1.9+f*17.)*.22;return vec3(uVi.x,-.12,uVi.y)*v*uVi.z*(r*1.6+s*.55);}
`;

/* --- horno de materiales: la tarjeta pinta una sola vez el relieve y el tono de cada superficie --- */
/* capa: [lado en metros, alto del relieve en metros] */
const HORNO=[[4,.022],[4,.016],[1,.0022],[3,.0022],[3,.022],[1.6,.015],[6,.42],[1,.004],[.11,.0008],[.9,.035],[.5,.0022],[.2,.0016],[.12,.00032]];
const FS_HORNO=`in vec2 v;out vec4 o;uniform int uCero;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,vec2 n,float s){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,n)+s,b=mod(i+1.,n)+s;return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fb(vec2 u,vec2 n,int k,float s){float r=0.,a=.5,t=0.;for(int i=0;i<k+uCero;i++){r+=a*vn(u*n,n,s+float(i)*19.7);t+=a;a*=.5;n*=2.;}return r/t;}
/* células: distancia a la más cercana, a la segunda, y número al azar de la célula */
vec3 vo(vec2 u,vec2 n,float j,float s){vec2 p=u*n,i=floor(p),f=p-i;float a=9.,b=9.,d=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n)+s,r=g+.5+(h2(c)-.5)*j-f;float e=dot(r,r);if(e<a){b=a;a=e;d=h1(c+7.3);}else if(e<b)b=e;}return vec3(sqrt(a),sqrt(b),d);}
float gui(vec2 u,vec2 n,float s){vec3 c=vo(u,n,.85,s);float r=.18+.34*c.z;return c.z>.35?sqrt(max(0.,1.-c.x*c.x/(r*r)))*r*1.6:0.;}
void main(){vec2 u=v;float h=.5,t=.5,k=1.;

#if PAT==0
 {/* losas de piedra en hiladas */float y=(u.y+.022*sin(u.y*12.566+1.))*5.,r=floor(y),fy=y-r;r=mod(r,5.);float n=3.+floor(h1(vec2(r,3.))*2.99),x=u.x*n+h1(vec2(r,9.)),c=floor(x),fx=x-c;float id=h1(vec2(mod(c,n),r)+.5);vec2 m=vec2(min(fx,1.-fx)/n,min(fy,1.-fy)/5.);float e=min(m.x,m.y)+(fb(u,vec2(22.),3,1.)-.5)*.0085,j=smoothstep(.0008,.0060,e),f=fb(u,vec2(9.),5,4.),g=fb(u,vec2(70.),3,8.),q=smoothstep(.60,.78,fb(u,vec2(34.),3,31.));
  h=j*(.62+.20*id+.12*smoothstep(0.,.02,e))+(f-.5)*.26*j+(g-.5)*.10-q*.10*j;t=mix(.24+.1*g,.44+.20*(id-.5)+(f-.5)*.46+(g-.5)*.16-q*.12,j);k=j*(1.-q*.4);}

#elif PAT==1
 {/* enlucido de cal: llana, grano y grietas finas */float f=fb(u,vec2(4.),5,2.),a=fb(u,vec2(7.,26.),4,5.),b=fb(u,vec2(24.,6.),4,9.),l=mix(a,b,smoothstep(.4,.6,vn(u*5.,vec2(5.),3.))),g=fb(u,vec2(120.),2,12.);vec2 w=u+.035*vec2(fb(u,vec2(9.),3,21.)-.5,fb(u,vec2(9.),3,27.)-.5);vec3 c=vo(w,vec2(6.),.95,3.);float e=(c.y-c.x)+(fb(u,vec2(40.),2,14.)-.5)*.05,gr=smoothstep(.035,.0,e)*smoothstep(.50,.66,fb(u,vec2(3.),3,17.));
  h=.45+(f-.5)*.75+(l-.5)*.5+(g-.5)*.12-gr*.5;t=.5+(f-.5)*.34+(l-.5)*.20+(g-.5)*.10-gr*.26;k=1.-gr*.8;}

#elif PAT==2
 {/* madera: la fibra corre en x */float w=fb(u,vec2(2.,7.),3,1.),r=sin((u.y*9.+w*2.6)*6.2832)*.5+.5,f=fb(u,vec2(5.,110.),4,6.),p=smoothstep(.58,.80,fb(u,vec2(12.,170.),2,11.));h=.4+.35*r+(f-.5)*.7-p*.35;t=.5+(r-.5)*.26+(f-.5)*.62-p*.22;k=1.-p*.5;}

#elif PAT==3
 {/* mármol: vetas tenues y poros */vec2 w=u+.16*vec2(fb(u,vec2(3.),4,3.)-.5,fb(u,vec2(3.),4,7.)-.5);float a=abs(fb(w,vec2(4.),5,11.)-.5),b=abs(fb(w,vec2(7.),4,15.)-.5),m=smoothstep(.36,.62,fb(u,vec2(2.),3,19.)),ve=smoothstep(.032,.0,a)*m+smoothstep(.016,.0,b)*.5*(1.-m),po=smoothstep(.68,.80,fb(u,vec2(80.),2,23.)),f=fb(u,vec2(3.),4,29.);h=.5+(f-.5)*.4-po*.6-ve*.08;t=.5+(f-.5)*.22-ve*.13-po*.10;k=1.-po*.6;}

#elif PAT==4
 {/* tierra y arena con guijarros */float f=fb(u,vec2(5.),5,2.),o2=fb(u+.02*vec2(f),vec2(4.,17.),3,8.),g=fb(u,vec2(150.),2,13.),p=max(max(gui(u,vec2(26.),3.)*.9,gui(u,vec2(48.),7.)*.6),gui(u,vec2(90.),5.)*.35)*smoothstep(.34,.62,fb(u,vec2(4.),3,33.));h=.25+(f-.5)*.5+(o2-.5)*.25+(g-.5)*.10+p*1.1;t=.48+(f-.5)*.34+(g-.5)*.24+(p>.02?(vo(u,vec2(26.),.85,3.).z-.45)*.30:0.);k=1.-smoothstep(.0,.06,p)*(1.-smoothstep(.06,.14,p))*.7;}

#elif PAT==5
 {/* prado: hojas sueltas en todas direcciones; la que queda mas alta tapa a las demas */float f=fb(u,vec2(5.),4,2.),g=fb(u,vec2(64.),2,9.);h=.10+(f-.5)*.16+(g-.5)*.10;t=.26+(f-.5)*.30+(g-.5)*.20;k=.25;
  for(int c=0;c<5+uCero;c++){float n=c==0?54.:c==1?47.:c==2?41.:c==3?36.:32.;vec2 p=u*n,i=floor(p);for(int y=-2;y<=2+uCero;y++)for(int x=-2;x<=2+uCero;x++){vec2 w=i+vec2(x,y),q=mod(w,n)+float(c)*61.7,a=h2(q+.5),b=h2(q+23.7),e=h2(q+41.1);float an=a.x*6.2832,L=.95+.95*b.x;vec2 d=vec2(cos(an),sin(an)),r=p-w-e;
   float s=dot(r,d)/L;if(s<=0.||s>=1.)continue;float m=.085*sqrt(1.-s)*smoothstep(-.02,.10,s)+1e-4,l=abs(dot(r,vec2(-d.y,d.x))-(b.y-.5)*.9*s*s*L)/m;if(l<1.){float z=.20+.09*float(c)+a.y*.26+.34*s*(1.-.5*s)-.05*l;if(z>h){h=z;t=.28+.44*a.y+.22*s-.10*l*l;k=.35+.65*min(1.,.2+s);}}}}}

#elif PAT==6
 {/* roca: estratos y lomos quebrados; las fisuras aparecen solo en algunas partes, para que no parezca un caparazón */vec2 w=u+.11*vec2(fb(u,vec2(4.),5,3.)-.5,fb(u,vec2(4.),5,9.)-.5);vec3 a=vo(w,vec2(4.,7.),1.,2.),b=vo(w,vec2(11.,19.),1.,8.);
  float f=fb(u,vec2(4.),6,14.),r=1.-abs(2.*fb(w,vec2(4.,9.),5,27.)-1.),mk=smoothstep(.50,.66,fb(u,vec2(3.),3,41.)),e=mix(1.,smoothstep(.0,.06,a.y-a.x),mk),e2=mix(1.,smoothstep(.0,.13,b.y-b.x),smoothstep(.60,.44,fb(u,vec2(4.),3,47.))),s=fb(w,vec2(3.,32.),4,21.),g=fb(u,vec2(60.),3,33.);
  h=.16+a.z*.11+b.z*.09*e2+(f-.5)*.72+(r-.72)*.62+(s-.5)*.42+(g-.5)*.12-(1.-e)*.13;t=.46+(f-.5)*.50+(r-.74)*.52+(s-.5)*.34+(g-.5)*.16-(1.-e)*.13-(1.-e2)*.04;k=mix(.45,1.,e*mix(.82,1.,e2))*smoothstep(.35,.75,r+.12);}

#elif PAT==7
 {/* barro cocido con líquenes */float f=fb(u,vec2(6.),5,2.),g=fb(u,vec2(90.),2,7.),l=smoothstep(.60,.72,fb(u,vec2(9.),5,12.));h=.5+(f-.5)*.6+(g-.5)*.4+l*.25;t=.5+(f-.5)*.42+(g-.5)*.24-l*.10;k=1.-l;}

#elif PAT==8
 {/* tejido: hilos que pasan por encima y por debajo */vec2 g=u*36.,i=floor(g),f=g-i-.5;float p=mod(i.x+i.y,2.),a=cos(f.x*3.1416),b=cos(f.y*3.1416),s=h1(vec2(i.x,3.)),r=h1(vec2(5.,i.y));h=p>.5?a*(.55+.45*b)*(.85+.3*s):b*(.55+.45*a)*(.85+.3*r);t=.40+h*.17+((p>.5?s:r)-.5)*.10;k=h;}

#elif PAT==9
 {/* corteza: fisuras a lo largo de y */vec2 w=u+vec2(.05*(fb(u,vec2(6.,5.),4,2.)-.5),0.);vec3 a=vo(w,vec2(9.,3.),.95,3.);float e=smoothstep(.0,.36,a.y-a.x),f=fb(u,vec2(34.,8.),4,9.),g=fb(u,vec2(6.),4,13.);h=e*.7+(f-.5)*.6;t=.26+.24*e+(f-.5)*.40+(g-.5)*.24;k=mix(.3,1.,e);}

#elif PAT==10
 {/* bronce batido, con pátina */vec3 a=vo(u,vec2(11.),.9,3.);float f=fb(u,vec2(5.),5,8.),p=smoothstep(.50,.70,f);h=a.x*a.x*.8+(fb(u,vec2(70.),2,3.)-.5)*.2*p;t=.5+(f-.5)*.3+(a.x-.4)*.12;k=1.-p;}

#elif PAT==11
 {/* cabello: hebras a lo largo de y */float a=fb(u,vec2(64.,2.),4,2.),b=fb(u,vec2(12.,2.),3,8.),c=fb(u,vec2(150.,4.),2,14.);h=a*.6+b*.6+(c-.5)*.4;t=.5+(a-.5)*.75+(b-.5)*.40+(c-.5)*.30;k=clamp(a*.7+b*.7,0.,1.);}

#else
 {/* piel: poros y líneas finas */vec3 a=vo(u,vec2(38.),.95,3.);float f=fb(u,vec2(6.),4,8.),l=abs(fb(u,vec2(16.,30.),3,12.)-.5);h=.6+(f-.5)*.4-smoothstep(.30,.0,a.x)*.45-smoothstep(.03,.0,l)*.25;t=.5+(f-.5)*.30-smoothstep(.26,.0,a.x)*.07;k=1.-smoothstep(.3,.0,a.x)*.5;}
#endif
 o=vec4(h,clamp(t,0.,1.),clamp(k,0.,1.),1.);}`;
/* del alto a la normal; b: tono (.5 no cambia nada), a: qué tan expuesto está el punto */
const FS_HORNO2=`precision highp sampler2D;in vec2 v;out vec4 o;uniform sampler2D uC;uniform vec4 uPx;
void main(){float e=uPx.x;vec4 c=textureLod(uC,v,0.);vec2 d=vec2(textureLod(uC,v+vec2(e,0.),0.).r-textureLod(uC,v-vec2(e,0.),0.).r,textureLod(uC,v+vec2(0.,e),0.).r-textureLod(uC,v-vec2(0.,e),0.).r)*uPx.y;d/=sqrt(1.+dot(d,d));o=vec4(.5-.5*d,c.g,c.b);}`;
/* nubes repetibles. r: masas grandes y redondeadas; g: detalle de borde; b: velos altos */
const FS_HNUBE=FS_HORNO.slice(0,FS_HORNO.indexOf('float gui'))+`void main(){vec2 u=v;float w=1.-vo(u,vec2(5.),1.,2.).x,w2=1.-vo(u,vec2(11.),1.,5.).x,w3=1.-vo(u,vec2(23.),1.,9.).x,w4=1.-vo(u,vec2(47.),1.,13.).x,p=fb(u,vec2(4.),6,3.);
 float b=w*.55+w2*.28+w3*.17;float n=p*.62+b*.52-.10;vec2 q=u+.09*vec2(fb(u,vec2(4.),4,31.)-.5,fb(u,vec2(4.),4,37.)-.5);float ci=fb(q,vec2(4.,14.),6,41.);o=vec4(clamp((n-.5)*1.9+.5,0.,1.),clamp(w2*.35+w3*.38+w4*.30,0.,1.),ci,1.);}`;

/* --- mundo: todo lo construido y sembrado --- */
const VS_MUNDO=`in vec3 aP;in vec4 aN,aC,aM;in vec2 aU;
#ifdef INST
in vec4 aI,aJ;
#endif
uniform mat4 uVP,uM;uniform sampler2D uRui;uniform float uT,uLej;uniform vec3 uTin,uEye;
${G_VIENTO}
out vec3 vP,vN;out vec4 vC;out vec2 vU;out vec3 vO;flat out vec4 vX;
void main(){vec3 p=aP,n=aN.xyz;vec3 t=uTin;float f=0.;
#ifdef INST
 p*=aI.w;if(uLej>0.)p*=1.-smoothstep(uLej*.62,uLej,distance(aI.xyz,uEye));p=vec3(aJ.x*p.x+aJ.y*p.z,p.y,-aJ.y*p.x+aJ.x*p.z);n=vec3(aJ.x*n.x+aJ.y*n.z,n.y,-aJ.y*n.x+aJ.x*n.z);p+=aI.xyz;t*=aJ.z;f=aJ.w;
#endif
 vec4 w=uM*vec4(p,1.);if(aM.x>0.)w.xyz+=viento(w.xyz,aM.x,f+aP.y*.05);
 vP=w.xyz;vN=mat3(uM)*n;vC=vec4(aC.rgb*t,aC.a);vU=aU;vX=vec4(aM.yzw,0.);vO=aP;gl_Position=uVP*w;}`;
/* por patrón: capa del horno, repeticiones por metro, fuerza del relieve y del tono; y cuánto aporta la segunda escala */
const FS_MUNDO=`${G_COM}${G_MOV}
#ifdef CAPA
${G_CAPA}
#endif
in vec3 vP,vN;in vec4 vC;in vec2 vU;in vec3 vO;flat in vec4 vX;uniform vec4 uExt;
#ifdef TEX
uniform sampler2D uTex;
#endif
const vec4 KM[20]=vec4[20](vec4(1.,.8,.10,.22),vec4(0.,.25,1.,1.),vec4(7.,1.,.7,.9),vec4(2.,1.,.8,1.),vec4(3.,.34,.5,.75),vec4(1.,.25,.55,.45),vec4(4.,.34,.9,.9),vec4(5.,.625,.9,1.),vec4(6.,.17,1.1,1.1),vec4(3.,.4,.35,.4),vec4(10.,2.,.55,.6),vec4(8.,9.,.5,.5),vec4(9.,1.,1.,1.),vec4(8.,1.,0.,0.),vec4(4.,.34,1.,1.),vec4(1.,.25,.85,.75),vec4(4.,.55,1.2,.9),vec4(1.,.2,0.,0.),vec4(12.,2.,.25,.25),vec4(6.,1.5,.50,.45));
const float K2[20]=float[20](0.,0.,.4,0.,.45,.45,.45,.5,.5,0.,.4,0.,0.,0.,.4,.45,.35,0.,0.,.45);
/* dentro de una rama no se puede medir el tamaño del pixel: se mide antes, una sola vez */
/* escamas traslapadas: alto de 0 a 1 y un número al azar por escama */
float esc(vec2 p,out float id){id=.5;for(int k=0;k<2;k++){float r=floor(p.y)+float(k),s=.5*mod(r,2.),c=floor(p.x-s);vec2 q=vec2(p.x-s-c-.5,(p.y-r)*.60);float d=dot(q,q)*3.2;if(d<1.){id=fract(sin(c*12.9898+r*78.233)*43758.5);return 1.-d;}}return 0.;}
float LM;float rm(vec2 p,float k){return textureLod(uRui,p*k,LM+log2(k)).r;}
vec4 mt(vec2 p,float k,float c){return textureLod(uMat,vec3(p*k,c),LM+log2(k));}
void main(){float bor=0.;
#ifdef CAPA
 capa(vP,bor);
#endif
 vec3 N=normalize(vN),G=cross(dFdx(vP),dFdy(vP));G/=max(length(G),1e-9);if(dot(G,uEye-vP)<0.)G=-G;int id=int(vX.z*255.+.5);/* las hojas conservan la dirección de la copa: así el árbol se lee como un volumen */if(id!=13&&dot(N,G)<0.)N=-N;
 vec3 a=lin(min(vC.rgb,1.));float br=vX.x,ao=vC.a,em=vX.y,met=0.,tra=0.,hh=0.,hk=0.;
#ifdef TEX
 vec4 tx=texture(uTex,vU);if(tx.a<.4)discard;a*=lin(tx.rgb);
#endif
 bool mue=uMo.y>.5;vec3 p=mue?vO:vP,dx=dFdx(p),dy=dFdy(p),an=abs(mue?normalize(cross(dx,dy)+1e-9):N);vec2 ux=dFdx(vU),uy=dFdy(vU);LM=9.+.25*log2(dot(dx,dx)*dot(dy,dy)+1e-20);float D=distance(vP,uEye);
 /* se proyecta desde el eje que mira la cara; el límite entre ejes se reparte al azar y la acumulación lo funde */
 float az=(ign(gl_FragCoord.xy)-.5)*.16;bool pl=an.y>.62+az,lx=an.x>an.z+az;vec2 q=pl?p.xz:lx?p.zy:p.xy,qx=pl?dx.xz:lx?dx.zy:dx.xy,qy=pl?dy.xz:lx?dy.zy:dy.xy;
 vec4 K=KM[id];vec2 uv=q*K.y,gx=qx*K.y,gy=qy*K.y;if(id==3||id==12){vec2 s=id==3?vec2(.55,1.9):vec2(1.);uv=vU*s;gx=ux*s;gy=uy*s;}
 vec4 t=textureGrad(uMat,vec3(uv,K.x),gx,gy);
 if(id==14){/* suelo: arena, hierba y roca se reparten según el relieve de cada una *//* de lejos la hierba pasa a su promedio: asi no se nota que el dibujo se repite */vec4 g=mix(mt(p.xz,.625,5.),vec4(.5,.5,.43,.52),smoothstep(12.,42.,D)),r=mt(q,.17,6.);float rv=rm(p.xz,.13),gp=ruiS(p.xz*.0135);vec3 w=vec3(max(0.,1.-vU.x-vU.y),vU);w*=.35+vec3(t.a,g.a,r.a)+(rv-.5)*vec3(1.2,-1.2,0.);w*=w;w*=w;w/=w.x+w.y+w.z+1e-5;
  vec4 h=mt(p.zx,.083,w.z>.5?6.:w.y>.5?1.:4.);t=mix(t*w.x+g*w.y+r*w.z,h,.35-.13*w.y);
  float ve=clamp(br+(gp-.5)*1.7+(rv-.5)+(g.b-.5)*1.9,0.,1.);a*=1.18-.36*gp;ao*=mix(1.,.60+.40*smoothstep(.25,.80,g.a),w.y);a=a*w.x+mix(mix(a,vec3(.17,.125,.075),.6),mix(vec3(.365,.300,.150),vec3(.125,.178,.047),ve),smoothstep(.27,.46,g.a))*w.y+mix(vec3(.36,.30,.23),a,.30)*w.z;br=.08+.10*w.z;}
 else if(K2[id]>0.)t=mix(t,textureLod(uMat,vec3(vec2(-uv.y,uv.x)*(id==7?.83:.37)+.21,K.x),LM+log2(K.y*(id==7?.83:.37))),K2[id]);
 vec2 n=(t.xy*2.-1.)*K.z;float to=1.+(t.z-.5)*2.*K.w,ma=textureLod(uRui,p.xz*.019+p.y*.013,LM-5.7).r;a*=max(to,.05);
 if(id==1){a*=.80+.42*ma;br*=.55+.6*t.a;a*=mix(vec3(.86,.80,.70),vec3(1.),smoothstep(.2,.8,t.a));}
 else if(id==2){float r=fract(vU.y);a*=mix(.55,1.,smoothstep(0.,.20,r))*(.74+.50*textureLod(uRui,vec2(floor(vU.y)*.31,p.z*.9+p.x*.4),LM).r);a=mix(a,a*vec3(.72,.86,.60),(1.-t.a)*.55);a=mix(a,vec3(dot(a,vec3(.34,.50,.16))),.20);hh=smoothstep(0.,.3,r)*.03;hk=1.;}
 else if(id==3||id==12){a*=.82+.36*ma;hh=t.b*(id==3?.004:.03);hk=smoothstep(26.,4.,D);n=vec2(0.);}
 else if(id==7){a*=vec3(.82,.84,.74)+vec3(.40,.34,.26)*ma;br*=.5;}
 else if(id==8){a*=.80+.40*ma;a=mix(a,a*vec3(.80,.86,.60),smoothstep(.45,.9,N.y)*smoothstep(.45,.7,rm(p.xz,.11))*.7);}
 else if(id==9){float g=greca(vec2(vU.x,vU.y*1.3-.15))*step(.115,vU.y)*step(vU.y,.885);vec3 k=dot(a,vec3(.33))>.3?vec3(.01,.045,.16):vec3(.86,.8,.66);a=mix(a,k*to,max(g,step(.44,abs(vU.y-.5))));}
 else if(id==10){float pa=smoothstep(-.35,.60,t.a+(ma-.5)*.9);met=.92*mix(.55,1.,pa);a=mix(a*vec3(.70,.80,.66)+vec3(.0,.022,.016),a*1.7+.03,pa);br*=mix(.70,1.,pa);}
 else if(id==19){/* maqueta del mapa: playa, prado, bosque, roca y nieve según la altura, la pendiente y el azar */float n1=rm(p.xz,.43),n2=rm(p.xz+3.7,1.7),n3=rm(p.zx,5.9),n4=rm(p.xz+1.3,21.),n5=rm(p.zx+2.1,64.),y=vP.y+(n2-.5)*.012+(n3-.5)*.010,ac=smoothstep(.50,.61,rm(p.xz+9.1,1.15)),la=smoothstep(.97,.78,N.y),vg=smoothstep(.80,1.,a.g/max(a.r,.01));
  vec3 ar=vec3(.64,.50,.29)*(.84+.30*n3),ro=mix(vec3(.27,.225,.17),vec3(.125,.100,.080),n3*.6+la*.4),q_=mix(a*(.70+.60*n2),vec3(.036,.072,.024)*(.55+.95*n3),vg*smoothstep(.47,.60,n1*.7+n2*.3)*smoothstep(.42,.24,y)*smoothstep(.030,.055,y)*.9);
  q_=mix(q_,ro,clamp(la*1.1+smoothstep(.20,.44,y+(n1-.5)*.2)-.10,0.,1.));q_=mix(q_,vec3(.80,.83,.88),smoothstep(.46,.56,y+(n2-.5)*.16)*smoothstep(.50,.80,N.y));if(vP.y>0.)a=mix(mix(ar,ro*1.30,ac),q_,smoothstep(.003,.012,y));a*=mix(.60,1.,smoothstep(-.004,.006,vP.y));a*=.74+.30*n4+.22*n5;br=.06;hh=(n3-.5)*.012+(n4-.5)*.0036+(n5-.5)*.0011;hk=smoothstep(-.01,.01,vP.y);}
else if(id==11){tra=.35;a*=.92+.16*ma;}
 else if(id==13){tra=.70;a*=.84+.32*rm(vP.xz+vP.y*.6,.35);br=.34;}
 else if(id==16){/* corte de la tierra: capas onduladas, vetas y piedras sueltas */float y=q.y+rm(q,.045)*1.3,c1=textureLod(uRui,vec2(q.x*.010+.3,y*.37),max(0.,LM-1.4)).r,c2=textureLod(uRui,vec2(q.x*.035,y*1.35),max(0.,LM+.4)).r;a*=.58+.52*c1+.34*c2;a*=1.-.35*smoothstep(.06,.0,abs(c1-.52));float s=smoothstep(.62,.70,mt(q,.21,6.).b+(rm(q,.31)-.5)*.6);a=mix(a,a*1.35+.03,s*.6);br=.12;}
 else if(id==17){/* el agua cortada de frente: se oscurece hacia el fondo, con rayos de sol y motas */float nv=-.42;
#ifdef CAPA
  /* en la explicación, el nivel sigue el lomo de la ola */if(uCap.x>1.5){vec2 q2=vec2(vP.x+6.,vP.x+1.5);nv+=.7875*exp(-q2.x*q2.x/7.)+.85*exp(-q2.y*q2.y/.8);}
#endif
  float h=clamp((nv-vP.y)/3.4,0.,1.),x=vP.x+h*1.4,r1=textureLod(uRui,vec2(x*.030+uT*.004,uT*.006),1.).r,r2=textureLod(uRui,vec2(x*.085-uT*.006,.37+uT*.007),1.).r,ra=smoothstep(.47,.78,r1*.5+r2*.5)*exp(-h*2.1),mo=0.;for(int i=0;i<2;i++){vec2 g=vP.xy*(3.1+float(i)*2.3)+vec2(sin(uT*.13+float(i)*2.)*.5,-uT*(.10+.07*float(i))),c=floor(g),w=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5);float z=length(fract(g)-.5-(w-.5)*.6);mo+=step(.72,w.x)*smoothstep(.07+.05*w.y,.02,z)*(.4+.6*w.y);}mo*=1.-h*.8;
  a=mix(vec3(.030,.265,.315),vec3(.003,.030,.085),pow(h,.62));a+=vec3(.12,.34,.31)*ra*(1.-h)+vec3(.20,.32,.30)*mo;a=mix(a,vec3(.70,.90,.90),smoothstep(.022,.004,h)*step(-.60,-h));em=.09;br=.05;ao=1.;}
 else if(id==18){float e,h=esc(vU,e);a*=(.72+.46*e)*mix(.42,1.08,smoothstep(.0,.42,h));a+=a*.35*smoothstep(.55,1.,h);br*=.70+.45*e;hh=h*.030;hk=smoothstep(60.,12.,D);}
 else if(id==15){/* cal vieja: manchas al pie, chorreos desde arriba y enlucido saltado */float al=vU.y,r=rm(q,.21),s=textureLod(uRui,vec2(q.x*.9+q.y*.03,q.y*.045),LM-1.).r;a*=mix(vec3(.70,.60,.47),vec3(1.),smoothstep(-.02,.20,al+(r-.5)*.22));a*=1.-.20*smoothstep(.50,.80,s)*smoothstep(.35,1.,al);a*=.94+.12*ma;
  float e=rm(q+1.5,.27)*.7+rm(q,.9)*.3-.075*smoothstep(.0,.35,al)*smoothstep(1.,.7,al)-.11*smoothstep(.60,.44,rm(q+3.1,.060)),x=smoothstep(.655,.672,e);if(x>0.){a=mix(a,vec3(.40,.27,.155)*(.55+.9*mt(q,.25,0.).b),x);br*=1.-.7*x;ao*=mix(1.,.8,x);}hh=-smoothstep(.640,.672,e)*.02;hk=step(D,30.);}
 else a*=.86+.28*ma;
 a*=.95+.10*rm(q,2.7);
 if(mue){hh+=t.a*.006*K.z;hk=1.;}else{n*=smoothstep(90.,30.,D);vec3 g=pl?vec3(n.x,0.,n.y):lx?vec3(0.,n.y,n.x):vec3(n,0.);N=normalize(N+g-N*dot(g,N));}
 N=relieve(N,vP,hh,hk);
 vec3 k=luz(a,N,G,vP,ao,br,met,tra,uExt.x);vec3 e=a*em*uExt.y*6.;fAmb*=1.-clamp(em*2.,0.,1.);k=niebla(k+e,vP);
#ifdef CAPA
 k+=uBrasa*bor;
#endif
 o=vec4(k,fAmb);om=uMo.x>.5?mov(vP,vP):vec4(9.);}`;
/* --- figuras: esqueleto, regiones pintadas y rostro dibujado --- */
const VS_FIG=`in vec3 aP;in vec4 aN,aC,aM,aW;in vec4 aB;uniform mat4 uVP;uniform vec4 uHu[54];uniform float uT;uniform vec4 uTela;uniform vec4 uGes;
#ifndef SOLO
uniform vec4 uHu0[54];out vec3 vP0;
#endif
out vec3 vP,vN,vO;out vec4 vF,vX;
void main(){vec3 q=aP;
#ifdef CARA
 float j=smoothstep(-.235,-.30,aP.y)*smoothstep(-.12,.16,aP.z)*uGes.x;float a=j*.16;vec2 g=vec2(aP.y+.03,aP.z+.04);q.y=g.x*cos(a)-g.y*sin(a)-.03;q.z=g.x*sin(a)+g.y*cos(a)-.04;
 q.x*=1.-j*.03;float sm=uGes.y*exp(-dot((aP.xy-vec2(sign(aP.x)*.13,-.23))*vec2(9.,11.),(aP.xy-vec2(sign(aP.x)*.13,-.23))*vec2(9.,11.)))*smoothstep(.12,.25,aP.z);q.y+=sm*.022;q.z+=abs(sm)*.012;
#endif
 ivec4 b=ivec4(aB*255.+.5)*3;vec4 p=vec4(q,1.),pw=aW/dot(aW,vec4(1.));vec3 s=vec3(0.),n=vec3(0.),s0=vec3(0.);
 for(int i=0;i<4;i++){float w=pw[i];if(w>0.){vec4 r0=uHu[b[i]],r1=uHu[b[i]+1],r2=uHu[b[i]+2];s+=w*vec3(dot(r0,p),dot(r1,p),dot(r2,p));n+=w*vec3(dot(r0.xyz,aN.xyz),dot(r1.xyz,aN.xyz),dot(r2.xyz,aN.xyz));
#ifndef SOLO
  s0+=w*vec3(dot(uHu0[b[i]],p),dot(uHu0[b[i]+1],p),dot(uHu0[b[i]+2],p));
#endif
 }}
 n=normalize(n);float mw=floor(aM.w*255.+.5),pz=floor(mw/64.),v=(mw-pz*64.)/63.*uTela.x;vec3 d=n*v*(sin(aP.y*9.+aP.x*7.-uT*2.6+uTela.y)*.5+sin(aP.y*5.-uT*1.7+aP.z*11.)*.5)*.03+uTela.z*vec3(1.,0.,.4)*v*.05*sin(uT*2.1+aP.y*4.);s+=d;
#ifndef SOLO
 vP0=s0+d;
#endif
 vP=s;vN=n;vO=aP;vF=aC;vX=vec4(aM.xyz,pz);gl_Position=uVP*vec4(s,1.);}`;
const FS_FIG=`${G_COM}${G_MOV}
#ifdef CAPA
${G_CAPA}
#endif
in vec3 vP,vN,vO,vP0;in vec4 vF,vX;uniform vec3 uPal[8];uniform vec4 uCara,uCara2,uGes,uExt,uTela;uniform float uMar;uniform mat4 uCab;
#ifdef CARA
const float ES=.286;
#else
const float ES=1.;
#endif
float pas(float v){float w=max(fwidth(v),.004);return smoothstep(-w*.7,w*.7,v);}
float lin2(float d,float g){float w=fwidth(d);return 1.-smoothstep(g-w*.6,g+w*.8,abs(d));}
float ga(vec2 d){return exp(-dot(d,d));}
float sg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
/* inclina la normal según un relieve guardado: a y b son cuánto cambia la coordenada hacia el pixel vecino */
vec3 Px,Py;vec3 incl(vec3 N,vec2 n,vec2 a,vec2 b){float d=a.x*b.y-a.y*b.x;if(abs(d)<1e-14)return N;return N+normalize((Px*b.y-Py*a.y)/d+1e-9)*n.x+normalize((Py*a.x-Px*b.x)/d+1e-9)*n.y;}
void main(){float bor=0.;
#ifdef CAPA
 capa(vP,bor);
#endif
 Px=dFdx(vP);Py=dFdy(vP);vec3 N=normalize(vN),G=cross(Px,Py);G/=max(length(G),1e-9);if(dot(G,uEye-vP)<0.)G=-G;if(dot(N,G)<0.)N=-N;vec3 Gs=N;/* la sombra se despega siguiendo la curva suave, no cada triangulo */
 vec3 V=uEye-vP;float D=length(V);V/=D;vec4 f=vF*2.-1.;float ao=vX.y,filo=vX.z;ao+=.17*(1.-ao)*(1.-ao);/* ni el rincon mas cerrado de la ropa llega al negro */vec3 a=uPal[0];float br=.46,tra=0.,hh=0.,parte=floor(vX.w+.5);
 /* qué eje mira cada zona del cuerpo en reposo: así la trama y los poros no se deslizan al moverse */
 vec3 dO=dFdx(vO),eO=dFdy(vO),on=abs(normalize(cross(dO,eO)+1e-12));float az=(ign(gl_FragCoord.xy)-.5)*.3;bool py=on.y>.62+az,px=on.x>on.z+az;vec2 q=(py?vO.xz:px?vO.zy:vO.xy)*ES,qa=(py?dO.xz:px?dO.zy:dO.xy)*ES,qb=(py?eO.xz:px?eO.zy:eO.xy)*ES;
 vec4 po=textureGrad(uMat,vec3(q*8.,12.),qa*8.,qb*8.);float zo=ruiS(q*.55+.2);a=mix(vec3(dot(a,vec3(.30,.59,.11))),a,.87-.17*smoothstep(.50,.85,1.-min(uSol.r,min(uSol.g,uSol.b))/max(max(uSol.r,uSol.g),max(uSol.b,.01))));/* bajo un sol calido la piel se ve demasiado naranja si parte muy saturada */
 a*=(1.+(po.z-.5)*.30)*mix(vec3(1.08,.96,.92),vec3(.95,1.02,1.03),zo);
#ifdef CARA
 /* rostro en coordenadas de la cabeza: x hacia los lados, y arriba, z al frente */
 vec3 h=vO;float fr=smoothstep(.05,.2,h.z),hx=abs(h.x),lx=sign(h.x);
 float ru=ga(vec2(hx-.175,h.y+.095)*vec2(8.,9.5))*.52*uCara2.w+ga((h.xy-vec2(0.,-.112))*vec2(15.,15.))*.42+ga((h.xy-vec2(0.,-.375))*vec2(12.,14.))*.25;float ore=smoothstep(.295,.335,hx)*smoothstep(.13,.05,abs(h.y+.015));
 a*=mix(vec3(1.),vec3(1.13,.79,.72),clamp(ru*fr+ore*.55,0.,1.));a*=mix(vec3(1.),vec3(.80,.73,.76),ga(vec2(hx-.137,h.y-.004)*vec2(9.5,15.))*.42*fr);tra=ore*.8;
 br+=.12*ga((h.xy-vec2(0.,.24))*vec2(4.,6.))+.16*ga((h.xy-vec2(0.,-.08))*vec2(18.,8.));
 /* los años: frente, comisuras de los ojos y surcos junto a la boca */
 float ed=uExt.w;if(ed>0.){float fre=pow(.5+.5*sin(h.y*92.+sin(h.x*7.+1.)*1.1+sin(h.x*19.)*.35),5.)*ga(vec2(h.x*3.4,(h.y-.205)*11.));vec2 pg=vec2(hx-.215,h.y-.012);float pat=pow(.5+.5*sin(atan(pg.y,pg.x)*17.),4.)*ga((pg-vec2(.034,0.))*vec2(26.,17.));float sur=exp(-pow(sg(vec2(hx,h.y),vec2(.062,-.115),vec2(.125,-.225))/.0085,2.));float bol=exp(-pow((length((vec2(hx-.137,h.y-.020))*vec2(1.,1.5))-.078)/.006,2.))*step(h.y,.0);float w=(fre*.9+pat*.8+sur*1.1+bol*.6)*ed*fr;hh-=w*.0011;a*=1.-.30*w;}
 /* labios y boca */
 float ab=uGes.x*.055,son=uGes.y*.03;float my=-.238+son*h.x*h.x*42.;vec2 b=vec2(h.x,h.y-my+ab*.35);
 float an=.105+uGes.y*.02-uGes.x*.012;float lt=.020*(1.-pow(abs(b.x/an),2.))*(1.-.45*exp(-b.x*b.x*900.)),lb=.027*(1.-pow(abs(b.x/an),2.4));
 float lab=step(abs(b.x),an)*smoothstep(-.0035,.0035,min(lt+ab*.5-b.y,b.y+lb+ab*.62))*fr;vec3 lc=uPal[5]*(1.+.35*(ruiS(vec2(h.x*5.5,h.y*.6))-.5))*mix(.82,1.12,step(b.y,-ab*.1));a=mix(a,lc,lab*.80*uCara2.z);br=mix(br,.70,lab*.8*uCara2.z);
 float inn=ab*.5*(1.-pow(abs(b.x/(an*.86)),2.2));float yb=(b.y+ab*.06);float boc=step(abs(b.x),an*.86)*pas(inn-abs(yb))*fr*step(.02,uGes.x);
 float com=lin2(b.y,.0030)*step(abs(b.x),an)*fr*(1.-step(.02,uGes.x));float hoy=ga(vec2(hx-an,b.y+.002)*vec2(75.,60.))*fr*.45;
 /* ojos: almendra, iris con fibras, anillo oscuro, pupila, párpado y pestañas */
 vec2 e=vec2(hx-.137,h.y-.012);float ap=(1.-uCara.z)*(1.+uGes.w*.35),ct=e.x/.071;
 float forma=1.-ct*ct;float sup=.0315*forma*ap*(1.+.20*ct)-.010*(1.-ap)+.005*ct,inf=-.0205*forma*mix(.45,1.,ap)-.010*(1.-ap)+.005*ct;
 float dent=step(abs(ct),1.);float ojo=dent*pas(min(sup-e.y,e.y-inf))*fr;
 vec2 ir=e-vec2(uCara.x*.026*lx,uCara.y*.018+.002);float ri=length(ir),wi=max(fwidth(ri),.0012);
 vec3 bl=mix(vec3(.60,.56,.51),vec3(.58,.36,.31),smoothstep(.55,1.05,abs(ct))*.55)*(1.-.62*smoothstep(-.004,.020,e.y-sup+.016))*(1.-.35*smoothstep(.6,1.,abs(ct)));
 float ai=atan(ir.y,ir.x),fib=ruiS(vec2(ai*.9+lx,ri*7.))*.6+ruiS(vec2(ai*2.3,ri*3.+.4))*.4;vec3 ic=uPal[6]*(.55+1.7*fib);ic=mix(ic,uPal[6]*2.3+.015,smoothstep(.0185,.0125,ri)*.55);ic*=1.+1.3*smoothstep(-.2,1.,-ir.y/.0255);ic*=.12+.88*smoothstep(.0258,.0198,ri);
 vec3 oj=mix(bl,ic,smoothstep(.0262+wi,.0262-wi,ri));oj=mix(oj,vec3(.004),smoothstep(.0112+wi,.0112-wi,ri));oj*=1.-.45*smoothstep(-.010,.012,e.y-sup+.010);
 vec3 lu=normalize(transpose(mat3(uCab))*uL);vec2 bri=vec2(lu.x*.010*lx,.0085);oj+=(uCie*.5+uSol*.22+.25)*(smoothstep(.0050,.0026,length(ir-bri))+.22*smoothstep(.0040,.0016,length(ir+bri*vec2(.8,1.1))));
 /* cejas de pelos */
 float cy=.083+uCara.w*.03+uCara2.x*.045*(ct+.3)*-1.-(ct<.25?.007:.024)*(ct-.25)*(ct-.25);float cg=.0200*smoothstep(-1.30,-.85,ct)*(1.-smoothstep(-.10,1.45,ct)*.86)*uCara2.y;vec2 cp=vec2(e.x,e.y-cy);float cu=cp.x*.55-cp.y*(1.1-ct*.6);float ph=ruiS(vec2(cu*5.,cp.x*.7+cp.y*1.4+lx));
 float cj=step(abs(ct-.05),1.45)*smoothstep(.30,.62,(1.-abs(cp.y)/max(cg,.001))*.75+(ph-.32)*1.25)*step(.0008,cg)*fr;
 /* cabello y barba: hebras que caen desde la coronilla */
 vec3 rc=h-vec3(0.,.08,-.07),cr=vec3(0.,.92,-.39),rn=normalize(rc);float zz=h.z+.08,r2=max(h.x*h.x+zz*zz,1e-4),aa=atan(h.x,zz),la=acos(clamp(dot(rn,cr),-1.,1.)),rr=ruiS(vec2(aa*.35+.5,h.y*.45))-.5;
 float od=abs(uTela.w)*(sin(h.y*23.+aa*5.+rr*11.)*.6+sin(h.y*39.-aa*3.+rr*17.)*.3)*.040;vec2 hu=vec2(aa*1.9099+od+rr*.16,la*.30-min(h.y,0.)*.55),ha=vec2((zz*dO.x-h.x*dO.z)/r2*1.9099,dO.y*.55),hb=vec2((zz*eO.x-h.x*eO.z)/r2*1.9099,eO.y*.55);
 vec3 kq=h-vec3(0.,.10,-.48);if(uTela.w<0.){/* tirante: las hebras salen del nudo */float rk=max(dot(kq.xy,kq.xy),2e-3),lk=length(kq);hu=vec2(atan(kq.x,kq.y)*1.9099+rr*.10,lk*.60);ha=vec2((kq.y*dO.x-kq.x*dO.y)/rk*1.9099,dot(kq,dO)/lk*.60);hb=vec2((kq.y*eO.x-kq.x*eO.y)/rk*1.9099,dot(kq,eO)/lk*.60);}
 vec4 hs=textureGrad(uMat,vec3(hu,11.),ha,hb);vec3 pe=uPal[3]*(.42+1.15*hs.z)*(.78+.5*ruiS(vec2(aa*.8,la*.35-h.y*.2)));pe=min(mix(pe*.44,pe,smoothstep(.10,.56,filo)),vec3(.86));
#else
 float ca,hojal=0.;
#endif
 float tu=pas(f.y),ma=pas(f.z);
#ifdef CARA
 float ca=smoothstep(-.16,.16,f.x+(hs.z-.5)*.9*smoothstep(-1.,-.4,f.x))*(1.-ma);/* la raíz del pelo se deshace en hebras */
 float som=smoothstep(-1.,-.1,f.x)*smoothstep(.04,-.12,h.y)*fr*(1.-ca);a=mix(a,a*.5+uPal[3]*.22,som*.42*(.4+hs.w));
 a=mix(a,min(uPal[3]*(.45+.9*ph),vec3(.8)),cj*.92*(1.-ca));
#else
 ca=pas(f.x);
#endif
 float tela=max(tu,ma),pi=(1.-max(tela,ca));
 vec4 tr=textureGrad(uMat,vec3(q*9.,8.),qa*9.,qb*9.);float hil=smoothstep(.00042,.00095,max(length(dO),length(eO))*ES);if(tela>0.&&hil<1.){/* muy de cerca se ven hilos finos, no una malla gruesa */vec4 tf=textureGrad(uMat,vec3(q*23.,8.),qa*23.,qb*23.);tr=mix(tf,tr,hil);}
 if(tela<.5&&parte==2.){/* nudillos y yemas */a*=mix(vec3(1.),vec3(1.10,.84,.78),smoothstep(.5,.2,filo)*.5*smoothstep(-.02,-.07,vO.y-.842)+smoothstep(-.10,-.16,vO.y-.842)*.4);}
#ifndef CARA
 /* túnica de lino: plisado fino que baja desde los hombros; manto de lana: trama gruesa */
 float mg=parte==1.?sign(vO.x)*.188:0.,ka=parte==1.?.3183:.6366;vec2 cc=vec2(vO.x-mg,vO.z);float c2=max(dot(cc,cc),1e-4);vec2 pu=vec2(atan(cc.x,cc.y)*ka+(ruiS(vO.xy*.5+vO.z*.3)-.5)*.10,vO.y*.42),pa=vec2((cc.y*dO.x-cc.x*dO.z)/c2*ka,dO.y*.42),pb=vec2((cc.y*eO.x-cc.x*eO.z)/c2*ka,eO.y*.42);
 vec4 pl=textureGrad(uMat,vec3(pu,11.),pa*(1.+uExt.z*9.),pb*(1.+uExt.z*9.));float so=tu*(1.-ma);N=incl(N,(pl.xy*2.-1.)*vec2(.32,.08)*(1.+uExt.z*1.1)*max(so,uExt.z*tu),pa,pb);
#endif
 vec3 te=uPal[1];te=mix(te,uPal[2],ma);float gd=rui(vO.xy*1.1+vO.z*.7)*.5+rui(vO.zy*2.9)*.5;te*=.86+.28*gd;te*=1.+(tr.z-.5)*.50;
#ifndef CARA
 te*=1.+(pl.z-.5)*.34*so;te*=mix(vec3(.66,.55,.44),vec3(1.),smoothstep(.05,.30,vO.y+(gd-.5)*.30));
#endif
 float bd=mix(vX.x,vF.w,ma);/* distancia al borde de cada tela */
 float cen=pas(bd-.10)*pas(.30-bd)+pas(bd-.38)*pas(.44-bd);
#ifndef CARA
 float gu=(atan(vO.x,vO.z)*2.4+vO.y*1.2);float gr=greca(vec2(gu*uMar,clamp((bd-.52)/.30,0.,1.)))*step(.52,bd)*step(bd,.82);cen=max(cen,gr*step(.01,uMar));cen*=mix(smoothstep(.0,.35,f.y),smoothstep(.12,.42,f.z),ma);
#endif
 te=mix(te,uPal[4]*(.62+.75*tr.a),cen*tela*step(.004,bd));te*=mix(te*.45+.60,vec3(1.),smoothstep(-.04,.48,filo));
 a=mix(a,te,tela);
#ifdef CARA
 a=mix(a,pe,ca);a=mix(a,oj,ojo*(1.-ca)*(1.-tela));
 {vec3 os=uPal[0]*.10+uPal[7]*.5;float vi=(1.-ca)*(1.-tela),lp=dent*lin2(e.y-sup,.0044+.0030*smoothstep(-.6,.9,ct))*fr,cola=step(1.,ct)*step(ct,1.30)*lin2(e.y-.004-(ct-1.)*.028,.0040*(1.31-ct)*3.)*fr,li=dent*lin2(e.y-inf,.0016)*fr*.40;
  float up=e.y-sup,pes=step(-.35,ct)*step(ct,1.28)*smoothstep(.0005,.002,up)*smoothstep(max(.0145*(.55+.45*ct),.0075),.006,up)*smoothstep(.55,.80,sin((e.x*1.0-up*(.35+ct*.5))*520.)*.5+.5)*fr*.75;
  a=mix(a,os*.45,max(max(lp,cola)*.90,max(li,pes))*vi);float ple=step(abs(ct),1.05)*lin2(e.y-sup-.0175-.004*ap,.0018)*fr;hh-=ple*.0006;a=mix(a,a*.60,ple*.55*vi);
  /* boca abierta: dientes arriba, lengua abajo, fondo oscuro */float yy=yb/max(inn,1e-4);vec3 bo=vec3(.035,.006,.006);float te2=smoothstep(.10,.28,yy)*smoothstep(1.,.86,abs(b.x/(an*.86)));bo=mix(bo,vec3(.60,.56,.48)*(.45+.55*smoothstep(1.,.2,yy))*(.82+.18*smoothstep(.0,.35,abs(sin(b.x*150.)))),te2*smoothstep(.006,.014,ab));bo=mix(bo,vec3(.27,.060,.050),smoothstep(-.10,-.50,yy)*smoothstep(1.,.55,abs(b.x/(an*.7)))*.9);
  a=mix(a,bo,boc*vi);a*=1.-(com*.62+hoy)*vi;br=mix(br,.62,boc*vi);ao=mix(ao,ao*.75,boc*vi);
  float ov=ojo*vi;vec3 no=normalize(mat3(uCab)*(h-vec3(lx*.137,.006,.250)));if(dot(no,G)<0.)no=-no;N=normalize(mix(N,no,ov));br=mix(br,.93,ov);ao=mix(ao,max(ao,.85),ov);pi*=1.-ov*.75;hh*=1.-ov;}
 N=incl(N,(hs.xy*2.-1.)*vec2(.62,.16)*ca,ha,hb);
#else
 a=mix(a,uPal[3]*(.62+.75*tr.a),ca*(1.-tela));
#endif
 float ce=smoothstep(4.5,1.,D);N=incl(N,(po.xy*2.-1.)*.34*pi*ce+(tr.xy*2.-1.)*.36*tela*ce*(1.-uExt.z),qa,qb);N=normalize(N);N=relieve(N,vP,hh,1.);
 /* estatua */
 if(uExt.z>0.){vec4 mm=textureGrad(uMat,vec3(q*1.7,3.),qa*1.7,qb*1.7);a=mix(a,vec3(.70,.67,.615)*(.60+.80*mm.z)*mix(.38,1.,smoothstep(.06,.58,filo)),uExt.z);}
 br=mix(br,.10,tela);br=mix(br,.34,ca);br=mix(br,.46,uExt.z);pi=pi*(1.-uExt.z)+uExt.z*.35;
 float luz_=mix(.84,1.,smoothstep(.02,.40,filo));gW=.20*tela;gO=.010*tela+.005*pi*(1.-smoothstep(.04,.50,dot(Gs,uL)));/* con el sol rasante la piel no se hace sombra a si misma */vec3 c=luz(a,N,Gs,vP,ao*luz_,br,0.,tra*(1.-uExt.z),pi*.85);c+=a*uExt.y;
 float nv=max(dot(N,V),0.);
#ifdef CARA
 /* brillo del pelo: dos reflejos corridos a lo largo de la hebra */
 {vec3 tt=mix(normalize(rn*dot(rn,cr)-cr+1e-5),vec3(0.,-1.,0.),smoothstep(.10,-.20,h.y));if(uTela.w<0.)tt=normalize(h-vec3(0.,.10,-.48));vec3 T=normalize(mat3(uCab)*tt);T=normalize(T-N*dot(N,T)+1e-5);float s1=(hs.z-.5)*.75;vec3 H=normalize(V+uL),H2=normalize(V+vec3(0.,1.,0.));float x=dot(normalize(T+N*(.10+s1)),H),y=dot(normalize(T+N*(-.14+s1)),H),z=dot(normalize(T+N*s1),H2);vec3 pc=sqrt(uPal[3]);
  c+=ca*(1.-uExt.z)*ao*(gS*uSol*smoothstep(-.15,.45,dot(N,uL))*(pc*.075*pow(max(1.-x*x,0.),70.)+uPal[3]*.30*pow(max(1.-y*y,0.),11.))+uCie*pc*.10*pow(max(1.-z*z,0.),9.));}
#endif
 /* pelusa de la tela a contraluz */c+=a*(uCie*.55+uSol*.22*gS)*pow(1.-nv,3.)*.55*tela*ao*(1.-uExt.z);
 /* reflector suave junto a la cámara: las caras se leen aunque el sol venga de atrás */
 {vec3 r=a*(uCie*.70+uSue*.32+uSol*.05)*nv*smoothstep(13.,2.5,D)*(.55+.45*ao)*exp(-dot(c,vec3(.3,.5,.2))*2.6);c+=r;}c=niebla(c,vP);
#ifdef CAPA
 c+=uBrasa*bor;
#endif
 o=vec4(c,fAmb);om=mov(vP,vP0);}`;const FS_NADA=`in vec3 vP;out vec4 o;uniform vec4 uCap,uLen;uniform sampler2D uRui;float rui3(vec3 p){return (texture(uRui,p.xy).r+texture(uRui,p.yz+.37).r+texture(uRui,p.zx+.71).r)/3.;}
void main(){if(uCap.y>0.&&rui3(vP*uCap.z)*.8+.1+vP.y*uCap.w<uCap.y)discard;o=vec4(1.);}`;

/* --- agua: mar y ríos --- */
const VS_AGUA=`in vec3 aP;in vec4 aC;uniform mat4 uVP,uM;uniform float uT;uniform vec4 uOl;out vec3 vP;out vec4 vC;out float vH;
void main(){vec4 w=uM*vec4(aP,1.);float k=aC.r*uOl.x;if(uOl.w!=0.)k*=smoothstep(.1,2.6,uOl.w-w.z);float h=sin(w.x*.31+uT*.9)*.5+sin(w.z*.43-uT*1.1+w.x*.12)*.35+sin((w.x+w.z)*.83+uT*1.7)*.15;w.y+=h*k;vH=h*k;vP=w.xyz;vC=aC;gl_Position=uVP*w;}`;
const FS_AGUA=`${G_COM}${G_CAPA}
in vec3 vP;in vec4 vC;in float vH;out vec4 o;uniform sampler2D uOla,uNubT;uniform vec3 uHon,uBaj,uCNub,uCSom;uniform vec4 uFlu,uOl,uNub;
#ifdef REF
uniform sampler2D uC,uD;uniform mat4 uVPj;uniform vec4 uTam,uPr;uniform int uPas;
float lz(float d){return uPr.x/(uPr.y-d*uPr.z);}
/* lo que se refleja y ya está dibujado: se avanza por la pantalla hasta chocar con algo */
vec4 espejo(vec3 P,vec3 R,float ru,float L){vec4 a=uVPj*vec4(P,1.),b=uVPj*vec4(P+R*L,1.);if(b.w<.1)return vec4(0.);vec3 p=a.xyz/a.w,d=b.xyz/b.w-p;float t0=0.,t1=0.;bool ok=false;
 for(int i=0;i<uPas;i++){float t=(float(i)+ru)/float(uPas);t*=mix(t,1.,.35);vec3 q=p+d*t;if(any(greaterThan(abs(q.xy),vec2(1.))))break;float z=textureLod(uD,q.xy*.5+.5,0.).r*2.-1.;if(z<q.z){float g=lz(q.z*.5+.5)-lz(z*.5+.5);if(g<1.5+L*(t-t0)*1.5){t1=t;ok=true;break;}}t0=t;}
 if(!ok)return vec4(0.);for(int i=0;i<uPas/4;i++){float m=(t0+t1)*.5;vec3 q=p+d*m;if(textureLod(uD,q.xy*.5+.5,0.).r*2.-1.<q.z)t1=m;else t0=m;}
 {vec3 w=p+d*t1;float ha=lz(w.z*.5+.5),g=ha-lz(textureLod(uD,w.xy*.5+.5,0.).r);if(g>.22+.012*ha+L*(t1-t0)*2.)return vec4(0.);}
 vec2 u=(p+d*t1).xy;vec2 e=smoothstep(vec2(1.),vec2(.82),abs(u));return vec4(min(textureLod(uC,u*.5+.5,0.).rgb,vec3(12.)),e.x*e.y);}
#endif
void main(){float bor;capa(vP,bor);/* uFlu.z: 1 agua dulce, 2 barniz sobre un piso; uFlu.w: escala de maqueta */float mi=max(1.,uFlu.w);bool bar=uFlu.z>1.5;vec2 p=vP.xz*mi;vec3 D=uEye-vP;float r=length(D);vec3 V=D/r;r*=mi;vec2 fl=uFlu.xy*uT;
 vec3 a=texture(uOla,p*.043-fl*.043+vec2(uT*.008,uT*.005)).rgb,b=texture(uOla,p.yx*.117-fl.yx*.117+vec2(-uT*.013,uT*.017)).rgb,c=texture(uOla,p*.36-fl*.36+vec2(uT*.03,-uT*.022)).rgb;
 float l=1./(1.+r*.012);vec2 n2=(a.xy-.5)*1.0+(b.xy-.5)*.85+(c.xy-.5)*.55*l;vec3 N=normalize(vec3(n2.x*uOl.y,1.,n2.y*uOl.y));if(bar){vec2 g=texture(uOla,p*.13).xy-.5;float q=ign(gl_FragCoord.xy)-.5;N=normalize(vec3(g.x*.035+q*.016,1.,g.y*.035-q*.016));}
 float lej=mi>1.5?0.:smoothstep(70.,240.,r);N=normalize(mix(N,vec3(0.,1.,0.),lej*.92));/* a lo lejos las olas se promedian y el mar se funde con la bruma */float F=.02+.98*pow(1.-max(dot(N,V),0.),5.)*mix(1.,mix(.72,.94,lej),smoothstep(20.,160.,r));if(bar)F=(.05+.78*pow(1.-max(dot(N,V),0.),3.6))*uOl.z;vec3 R=reflect(-V,normalize(vec3(N.x*.62,N.y,N.z*.62)));R.y=abs(R.y)+.004;float s=sombra(vP,vec3(0.,1.,0.));
 float hon=vC.r,lz_=.35+.65*max(uL.y,0.);vec3 ilu=uSol*.34*lz_*mix(.45,1.,s)+uCie*.75;
 /* el cielo reflejado lleva sus nubes */
 vec3 rf=cielo(R);if(uNub.x>0.){vec2 q=R.xz/(R.y+.16)*uNub.z+vec2(uT*uNub.w,uT*uNub.w*.4);float n=textureLod(uNubT,q,2.5).r,k=smoothstep(1.-uNub.x,1.-uNub.x+uNub.y,n)*smoothstep(.0,.16,R.y);rf=mix(rf,mix(uCSom,uCNub,.62),k*.85);}
 float hz=exp(-R.y*9.)*uNP.w;rf=mix(rf,mix(uNie,uNieS,pow(max(dot(R,uL),0.),5.)),clamp(hz,0.,1.));if(bar)rf=uBaj;
 float es2=9.,al=1.;vec3 cc;
#ifdef REF
 vec2 sc=gl_FragCoord.xy/uTam.xy;float zw=lz(gl_FragCoord.z),z0=lz(textureLod(uD,sc,0.).r);vec2 s2=sc+N.xz*vec2(.05,.09)*clamp((z0-zw)*mi,0.,1.5)/(1.+r*.10);float z1=lz(textureLod(uD,s2,0.).r);if(z1<zw+.02){s2=sc;z1=z0;}
 float pr=max(0.,z1-zw)*r/zw;/* la luz se dobla al entrar: el camino bajo el agua es más corto que la línea recta */pr*=mix(1.,max(V.y,.05)/sqrt(1.-(1.-V.y*V.y)*.565),.55*smoothstep(90.,20.,r/mi));es2=max(0.,z0-zw)*r/zw*max(V.y,.12);/* camino de la luz bajo el agua: el rojo se apaga primero */
 vec3 T=exp(-pr*(uFlu.z>.5?vec3(.40,.24,.33):mix(vec3(.95,.34,.30),vec3(.42,.17,.15),smoothstep(0.,1.,uOl.x*3.))));vec3 cu=mix(uBaj,uHon,1.-exp(-pr*.42));
 vec3 fo=min(textureLod(uC,s2,0.).rgb,vec3(8.));/* luz que baila en el fondo */float ca=pow(1.-abs(texture(uOla,p*.21+n2*.15+uT*.03).b*2.-1.),6.)*(uFlu.z>.5?.9:2.2);fo*=1.+ca*exp(-pr*.8)*s*max(uL.y,0.)*smoothstep(.02,.20,pr);
 cc=bar?fo:fo*T+cu*ilu*(1.-T);vec4 ej=espejo(vP,R,ign(gl_FragCoord.xy),(12.+r*1.6)/mi);rf=mix(rf,ej.rgb,ej.a);
#else
 cc=mix(uBaj,uHon,smoothstep(.0,.8,hon))*ilu;al=clamp(smoothstep(.0,.55,hon)*.96+.35*F,0.,1.);es2=hon*4.;if(bar){cc=uBaj;al=F*.9;}
#endif
 cc+=uBaj*uSol*.35*smoothstep(.35,1.,a.z*.6+b.z*.5+vH*.9)*max(dot(V,-uL)*.5+.5,0.)*mix(.4,1.,s)*smoothstep(.1,.8,es2);
 vec3 k=mix(cc,rf,F*.94);float g=max(dot(reflect(-V,N),uL),0.);k+=uSol*s*(pow(g,520.)*9.+pow(g,60.)*.16)*(bar?.05:1.);bool dul=uFlu.z>.5&&!bar;
 /* espuma: encaje de burbujas en la orilla y en las crestas */
 vec2 qf=p-fl;vec4 e1=texture(uNubT,qf*.31+n2*.04),e2=texture(uNubT,qf.yx*.83-n2*.05+vec2(uT*.006,0.));float en=smoothstep(.34,.78,e1.g*.62+e2.g*.52);float rr=rui(p*.05+vec2(uT*.01,0.));
 if(mi>1.5)es2*=2.6;if(dul)es2*=2.4;float ola=.5+.5*sin(uT*.8+rr*9.),ori=smoothstep(.16+.22*ola,.0,es2-.02)*.75+smoothstep(.10,.0,abs(es2-.30-.34*ola))*.55*(1.-ola*.6);ori*=step(.0005,vC.g)*(.25+1.1*en);if(mi>1.5)ori*=.04+.54*smoothstep(.42,.66,rui(p*.055+3.));if(dul)ori*=.06+.50*smoothstep(.44,.66,ruiS(qf*.16));
 float cre=smoothstep(.58,.84,a.z*.55+b.z*.45+vH*.35)*en*en*(bar?0.:uOl.z)*1.25;/* en el río, la espuma dibuja hilos largos que se curvan con la corriente */
 float ex=0.;if(vC.b>.002){float ww=ruiS(qf*.021);float h1=ruiS(vec2(qf.x*.020,qf.y*.080+ww*.20)),h2=ruiS(vec2(qf.x*.047+.3,qf.y*.155-ww*.26+.6));
  ex=vC.b*(smoothstep(.034,.0,abs(h1-.50))*1.7+smoothstep(.026,.0,abs(h2-.48))*1.1)*smoothstep(.30,.62,ww+.25*b.z)*(.4+.8*en);}
 float es=clamp(ori+cre+ex,0.,1.);k=mix(k,vec3(.90,.95,1.)*(uSol*.40*mix(.4,1.,s)*max(uL.y,.25)+uCie*.8)*(mi>1.5?1.5:1.),es*.92);
 k=niebla(k,vP);if(lej>0.)k=mix(k,mix(uNie,uNieS,pow(max(dot(-V,uL),0.),5.)),lej*lej*.72*min(1.,uNP.w*1.4));k+=uBrasa*bor;o=vec4(k,clamp(al+es,0.,1.));}`;

/* --- cielo --- */
const FS_CIELO=`${G_COM}
in vec2 v;out vec4 o;uniform mat4 uIV;uniform vec4 uNub,uAst;uniform vec3 uCNub,uCSom;uniform sampler2D uNubT;uniform float uPN;
float nLod,nR;/* nR: detalle real que pide el pixel, sin tope */
/* densidad de la nube: base pareja y copa que se adelgaza; h va de 0 abajo a 1 arriba */
float nubD(vec2 p,float h){float n=textureLod(uNubT,p,nLod).r,d=textureLod(uNubT,p*4.3+vec2(h*.11,uT*.0009),clamp(nR+2.1,0.,8.)).g;float um=1.-uNub.x+h*h*.34;return clamp((n-um-(1.-d)*(.10+.13*h))/uNub.y*1.7,0.,1.);}
void main(){vec4 q=uIV*vec4(v*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);
 float ast=uAst.x;if(uLen.w>1.5&&distance(gl_FragCoord.xy,uLen.xy)<uLen.z)ast=2.;
 vec3 c=cielo(d);float mu=max(dot(d,uL),0.);
 /* lo que se mide entre pixeles vecinos va antes de cualquier rama */vec2 ue=vec2(atan(d.z,d.x)*2.6,d.y*4.4),pb=clamp(vec2(length(vec2(dFdx(ue.x),dFdy(ue.x))),length(vec2(dFdx(ue.y),dFdy(ue.y)))),1e-5,.04);vec3 so=vec3(0.),co=so;float Ts=1.;
 if(ast>.0){if(ast>1.5)c=vec3(.004,.008,.022);
  /* la Vía Láctea: una franja con nudos de luz y vetas oscuras */vec3 nB=normalize(vec3(.46,.60,-.66)),tB=normalize(cross(nB,vec3(0.,1.,0.))),sB=cross(nB,tB);float b=dot(d,nB);vec2 w=vec2(atan(dot(d,tB),dot(d,sB))*.46,b*1.25);
  float n1=textureLod(uNubT,w,1.).r,n2=textureLod(uNubT,w*2.7+.37,0.).g,n3=textureLod(uNubT,w*1.6+vec2(.2,.61),0.).r;b+=(n1-.5)*.18;float ba=exp(-b*b*24.)*(.30+1.15*n1),ve=smoothstep(.50,.76,n3*.7+n2*.3)*exp(-b*b*60.);
  vec3 ga=(vec3(.026,.032,.074)*exp(-b*b*7.)+vec3(.125,.108,.118)*ba*(.30+1.1*n2))*(1.-.82*ve);
  /* estrellas del tamaño de un punto: muchas tenues y pocas brillantes, cada una con su color */vec3 e=vec3(0.);
  for(int i=0;i<4;i++){float fi=float(i),es=7.+fi*12.;vec2 g=ue*es,k=floor(g),h=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3)))+fi*1.7)*43758.5);float cl=fract(h.x*131.7),m=pow(h.y,8.),on=step(1.-(.105-.021*fi)*(1.+2.4*ba),h.x);
   vec2 q=(fract(g)-.5-(vec2(cl,fract(h.y*97.3))-.5)*.62)/(pb*es);float q2=dot(q,q),sg=.45+.42*m,f=(.15+.40*h.y*h.y+2.8*m)/(1.+.62*fi);
   e+=on*f*(exp(-q2/(2.*sg*sg))+.05*m/(1.+q2*.35))*(.82+.18*sin(uT*(1.2+h.y*3.)+cl*40.))*mix(vec3(1.22,.88,.66),vec3(.74,.88,1.24),smoothstep(.15,.85,fract(cl*7.3)));}
  float lim=ast>1.05?1.:smoothstep(-.02,.22,d.y);e=max(e-(1.-min(ast,1.))*.30,0.);c+=min(ast,1.)*lim*(e*1.5+ga);}
/* disco del sol, o eclipse con corona */
 float di=acos(clamp(dot(d,uL),-1.,1.));if(uAst.y>0.){float R=uAst.y;
  if(uAst.z>0.){/* corona: velo parejo, penachos de largo desigual, anillo fino y una perla de luz en el borde */float an=atan(d.y-uL.y,dot(d-uL,normalize(cross(uL,vec3(0.,1.,0.))))),x=max(di/R-1.,0.);vec2 ca=vec2(cos(an),sin(an));
   float r1=textureLod(uRui,ca*.17+vec2(uT*.0005,.31),1.).r,r2=textureLod(uRui,ca*.46+vec2(.7,-uT*.0008),0.).r,ray=pow(clamp((r1*.62+r2*.48-.18)*1.35,0.,1.),2.4),fu=smoothstep(R*.985,R*1.01,di)*uAst.w/9.;
   co+=uHalo*fu*(1.7*exp(-x*3.4)+ray*4.2*exp(-x*mix(2.6,.75,ray))+.16*exp(-x*.55));co+=(uHalo*.5+.6)*7.*exp(-pow((di-R*1.006)/(R*.022),2.))*(.45+.55*r1)*uAst.z*uAst.w/9.;
   float pe=an-.86;co+=vec3(1.,.90,.74)*30.*exp(-(x*x*900.+pe*pe*150.))*fu*uAst.z;}
  else so=uSol*(uAst.w*smoothstep(R*1.04,R*.92,di)+.50*pow(clamp(R*1.5/max(di,R*1.5),0.,1.),2.2));}
 vec2 b=d.xz/(max(d.y,0.)+.16)*uNub.z;nR=log2(max(length(dFdx(b)),length(dFdy(b)))*512.+1e-6);nLod=clamp(nR,0.,5.);
 if(uNub.x>.0&&d.y>.0){vec2 m=vec2(uT*uNub.w,uT*uNub.w*.4),L=normalize(uL.xz+.0001)*(.35+.65*(1.-uL.y));
  /* velos altos */{float ci=textureLod(uNubT,b*vec2(.62,.40)+m*.4+.3,clamp(nR-.7,0.,8.)).b*.66+textureLod(uNubT,b*vec2(2.7,1.5)+m*.6+.1,clamp(nR+1.4,0.,8.)).b*.36;c=mix(c,mix(uCSom,uCNub,.80),smoothstep(.46,.86,ci)*.42*smoothstep(.0,.3,d.y)*min(1.,uNub.x*2.));}
  /* nubes con cuerpo: se avanza por la capa y en cada paso se mira cuánta nube hay hacia el sol */
  float T=1.,n=ign(gl_FragCoord.xy);vec3 s=vec3(0.);float az=pow(mu,8.);for(float i=0.;i<uPN;i++){float h=(i+n)/uPN;vec2 p=b*(1.+h*.20)+m;float k=nubD(p,h);if(k>.01){/* el borde se deshace en copos finos */float fi=textureLod(uNubT,p*14.+vec2(-uT*.0016,h*.23),clamp(nR+3.8,0.,8.)).g;k=clamp(k*1.22-(1.-fi)*.62*(1.-k*.75),0.,1.);float w=nubD(p+L*.018,h+.10)*.7+nubD(p+L*.045,h+.24)*1.1;float lu=exp(-w*1.15)*(.55+.45*h)+.10*h;k=1.-exp(-k*9./uPN*(1.2-h*.4));vec3 cn=mix(uCSom,uCNub,clamp(lu*1.12,0.,1.))+uHalo*az*(.35+1.3*exp(-w*2.));s+=T*k*cn;T*=1.-k;if(T<.04)break;}}
  float vi=smoothstep(.0,.14,d.y);c=mix(c,s+c*T,vi);Ts=mix(1.,T,vi);}
 float hz=mix(exp(-max(d.y,0.)*9.)*uNP.w,1.,smoothstep(.0,-.003,d.y));/* bajo el horizonte sigue la bruma del mar */c=mix(c,mix(uNie,uNieS,pow(mu,5.)),clamp(hz,0.,1.))+so*Ts*Ts*(1.-.5*clamp(hz,0.,1.))+co*mix(.45,1.,Ts)*(1.-.35*clamp(hz,0.,1.));
 /* la luna tapa también la bruma: el disco queda oscuro aunque el sol esté bajo */
 float al=uAst.x>.25?-1.:0.;if(uAst.z>0.){float R=uAst.y,lu=smoothstep(R,R*.980,di)*uAst.z;c=mix(c,vec3(.014,.009,.020)*(1.+1.6*smoothstep(R*.55,R,di)),lu);if(lu>.5)al=-2.;}o=vec4(c,al);}`;

/* --- partículas: brillos o esferas iluminadas --- */
const VS_CHI=`in vec4 aI,aJ;uniform mat4 uVP;uniform vec3 uCR,uCU;out vec2 v;out vec4 vC;out vec3 vP;flat out float vS;
void main(){vS=fract(float(gl_InstanceID)*.61803);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;v=q;vP=aI.xyz+(uCR*q.x+uCU*q.y)*aI.w;vC=aJ;gl_Position=uVP*vec4(vP,1.);}`;
const FS_CHI=`${G_COM}
in vec2 v;in vec4 vC;in vec3 vP;flat in float vS;out vec4 o;uniform float uModo;uniform vec3 uCR,uCU,uCF;uniform vec4 uCap;uniform sampler2D uNubT;
void main(){float r=dot(v,v);if(r>1.&&uModo<3.5)discard;if(uCap.x>.5){bool d=distance(gl_FragCoord.xy,uLen.xy)<uLen.z;if(uCap.x<1.5?d:!d)discard;}
 if(uModo>3.5){/* llama entera: un cuerpo que se angosta, y lenguas que el ruido estira y desprende hacia arriba */float y=v.y*.5+.5,se=vC.r*9.,t=uT;
  float n1=textureLod(uRui,vec2(v.x*.10+se,y*.13-t*.17+se*2.3),1.5).r,n2=textureLod(uRui,vec2(v.x*.25+se*1.7,y*.30-t*.40),1.).r,n3=textureLod(uRui,vec2(v.x*.55+se*.6,y*.60-t*.78),.5).r,n=n1*.46+n2*.34+n3*.20;
  float x=v.x+((n1-.5)*1.5+(n2-.5)*.55)*y,w=mix(.60,.13,pow(y,1.1))*mix(.34,1.,sqrt(smoothstep(0.,.30,y))),f=(1.-abs(x)/w)*.92+(n-.5)*(1.5+2.2*y)+.20-1.15*smoothstep(.42,1.,y);f=clamp(f,0.,1.)*smoothstep(0.,.06,y)*smoothstep(1.,.86,abs(v.x));
  vec3 c=mix(vec3(.52,.030,.004),vec3(1.,.20,.014),smoothstep(.04,.38,f));c=mix(c,vec3(1.,.52,.065),smoothstep(.32,.70,f));c=mix(c,vec3(1.,.80,.27),smoothstep(.72,1.,f)*(1.-.6*y));float al=smoothstep(.02,.40,f)*.92;o=vec4(c*(.80+1.45*f*f)*vC.a*al,al*min(1.,vC.a));return;}
 if(uModo>2.5){/* llama: lengua que sube y se deshace con el ruido */vec2 g=vec2(v.x*.085+vS*7.,v.y*.07-uT*.30+vS*3.);float n=textureLod(uRui,g,2.).r*.6+textureLod(uRui,g*2.3+.4,1.).r*.4,s=1.-length(vec2(v.x*(1.35+.75*v.y),v.y*.96+.04)),f=clamp((s*1.25+(n-.52)*1.5)*1.35,0.,1.)*smoothstep(1.,.75,r);
  vec3 c=mix(vec3(1.,.13,.012),vec3(1.,.50,.10),smoothstep(.12,.55,f));c=mix(c,vec3(1.,.90,.55),smoothstep(.55,.95,f));o=vec4(c*f*f*vC.a*3.2,0.);}
 else if(uModo>1.5){/* nube, humo o polvo: bordes que se deshacen, luz por arriba y sombra por abajo */float z=sqrt(1.-r);vec2 g=v*.17+vec2(vS*5.,vS*3.)+uT*.0025;float n=textureLod(uNubT,g,1.).r*.55+textureLod(uNubT,g*2.7,1.).g*.45,al=smoothstep(.12,.72,(1.-r)*1.15-(1.-n)*.62)*vC.a;if(al<.004)discard;
  vec3 N=normalize(uCR*v.x+uCU*v.y+uCF*z+(n-.5)*.5);float l=clamp(dot(N,uL)*.5+.5,0.,1.);vec3 c=lin(vC.rgb)*(uSol*(.10+.55*l*l)+mix(uSue,uCie,N.y*.5+.5)*.95)+lin(vC.rgb)*uSol*pow(max(dot(normalize(vP-uEye),uL),0.),6.)*.35*(1.-al*.6);o=vec4(niebla(c,vP)*al,al);}
 else if(uModo>.5){float z=sqrt(1.-r);vec3 N=uCR*v.x+uCU*v.y+uCF*z;vec3 c=luz(lin(vC.rgb),N,N,vP,.75+.25*N.y,.72,0.,0.,.25);c+=lin(vC.rgb)*max(0.,vC.a-1.)*3.;o=vec4(niebla(c,vP),fAmb*.5);}
 else{float a=pow(1.-sqrt(r),1.7);vec3 c=lin(vC.rgb);float k=exp(-length(vP-uEye)*uNP.x*.6);o=vec4(c*vC.a*a*k*(1.+3.*pow(1.-r,8.)),a*vC.a*k);}}`;

/* --- revelado --- */
const VS_POST=`out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const VS_CIELO=`out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,1.,1.);}`;
const G_P=`precision highp sampler2D;in vec2 v;layout(location=0) out vec4 o;uniform sampler2D uC,uD,uA,uB,uR,uF,uMv;uniform vec4 uPx,uPr,uTam;uniform float uFra;float lz(float d){return uPr.x/(uPr.y-d*uPr.z);}
float ign(vec2 p){p+=5.588238*uFra;return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
/* oclusión por horizontes, y sombra de contacto hacia el sol */
const FS_AO=`${G_P}uniform vec4 uTa;uniform vec3 uLv;vec3 pos(vec2 u){float z=lz(textureLod(uD,u,0.).r);return vec3((u*2.-1.-uTa.zw)*uTa.xy*z,z);}
void main(){vec3 p=pos(v);if(p.z>120.){o=vec4(1.);return;}vec2 t=uPx.xy;vec3 a=pos(v+vec2(t.x,0.))-p,b=p-pos(v-vec2(t.x,0.)),c=pos(v+vec2(0.,t.y))-p,d=p-pos(v-vec2(0.,t.y));vec3 n=normalize(cross(abs(c.z)<abs(d.z)?c:d,abs(a.z)<abs(b.z)?a:b));if(dot(n,p)>0.)n=-n;
 vec3 V=normalize(-p);float R=clamp(.06*p.z+.45,.45,2.2),k=min(R/p.z/uTa.y*.5,.22),g=ign(gl_FragCoord.xy),g2=fract(g*7.13+uFra*.618),s=0.;
 for(int i=0;i<2;i++){float f=(float(i)+g)*1.5708;vec2 w=vec2(cos(f),sin(f));vec3 dV=vec3(w,0.),oD=dV-dot(dV,V)*V,ax=normalize(cross(oD,V)),pN=n-ax*dot(n,ax);float l=length(pN),cN=clamp(dot(pN,V)/max(l,1e-4),-1.,1.),ga=sign(dot(oD,pN))*acos(cN);vec2 ch=vec2(-1.);
  for(int j=0;j<4;j++){float q=(float(j)+g2)*.25;q=q*q+.012;vec2 u=w*vec2(uTa.y/uTa.x,1.)*q*k;vec3 x=pos(v+u)-p,y=pos(v-u)-p;float lx=length(x),ly=length(y);ch=max(ch,vec2(mix(dot(x/lx,V),-1.,smoothstep(R*.4,R,lx)),mix(dot(y/ly,V),-1.,smoothstep(R*.4,R,ly))));}
  vec2 h=vec2(ga+min(acos(clamp(ch.x,-1.,1.))-ga,1.5708),ga+max(-acos(clamp(ch.y,-1.,1.))-ga,-1.5708));s+=l*.25*((cN+2.*h.x*sin(ga)-cos(2.*h.x-ga))+(cN+2.*h.y*sin(ga)-cos(2.*h.y-ga)));}
 float so=1.;if(dot(n,uLv)>.02){float L=clamp(.045*p.z,.10,.9);vec3 e=p+n*(.004+.0016*p.z);for(int i=0;i<7;i++){float q=(float(i)+g2)/7.;vec3 x=e+uLv*L*q*q;vec2 u=(x.xy/(x.z*uTa.xy)+uTa.zw)*.5+.5;if(any(greaterThan(abs(u-.5),vec2(.5))))break;float z=lz(textureLod(uD,u,0.).r),h=x.z-z;if(h>.002+.0018*p.z&&h<.10+.03*p.z){so=q;break;}}so=mix(.0+so*so*.55,1.,step(.999,so));}
 float le=smoothstep(60.,120.,p.z);o=vec4(mix(clamp(s*.5,0.,1.),1.,le),mix(so,1.,smoothstep(25.,60.,p.z)),0.,1.);}`;
const FS_AOB=`${G_P}void main(){float z=lz(textureLod(uD,v,0.).r),w=0.;vec2 s=vec2(0.);for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 u=v+(vec2(x,y)+.5)*uPx.xy;float q=lz(textureLod(uD,u,0.).r),k=exp(-abs(q-z)*8./(.10+z*.07))+1e-4;s+=textureLod(uA,u,0.).rg*k;w+=k;}o=vec4(s/w,0.,1.);}`;
/* luz en el aire: se avanza desde el ojo preguntando si cada punto está al sol */
const FS_RAYO=`${G_P}precision highp sampler2DShadow;uniform sampler2DShadow uSomb,uSomb2;uniform mat4 uIV,uSM,uSM2;uniform vec3 uEye,uL,uSol;uniform vec4 uAire;
void main(){vec4 q=uIV*vec4(vec3(v,textureLod(uD,v,0.).r)*2.-1.,1.);vec3 D=q.xyz/q.w-uEye;float L=length(D),M=min(L,uAire.y),j=ign(gl_FragCoord.xy),s=0.;D/=L;
 for(int i=0;i<12;i++){float t=(float(i)+j)/12.,w=2.*t*M/12.;vec3 p=uEye+D*t*t*M;vec4 a=uSM*vec4(p,1.);float l=1.;if(max(abs(a.x),abs(a.y))<.98)l=textureLod(uSomb,a.xyz*.5+.5-vec3(0.,0.,.0004),0.);else{a=uSM2*vec4(p,1.);if(max(abs(a.x),abs(a.y))<.98)l=textureLod(uSomb2,a.xyz*.5+.5-vec3(0.,0.,.0008),0.);}s+=l*w*exp(-max(p.y,0.)*uAire.z);}
 float mu=dot(D,uL),g=.58;o=vec4(uSol*s*uAire.x*((1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.16+.07),1.);}`;
/* junta oclusión y aire con la imagen, y deja listo cuánto se movió cada punto y cuán desenfocado está */
const FS_JUNTA=`${G_P}layout(location=1) out vec4 om;uniform mat4 uRe;uniform vec4 uJ,uEnf;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=ivec2(uTam.xy)-1;vec4 c=texelFetch(uC,p,0);float d=texelFetch(uD,p,0).r,z=lz(d);
#ifdef AO
 {vec2 q=gl_FragCoord.xy*.5-.5,f=fract(q);ivec2 b=ivec2(floor(q)),mm=textureSize(uA,0)-1;vec2 s=vec2(0.);float w=0.;for(int i=0;i<4;i++){ivec2 u=clamp(b+ivec2(i&1,i>>1),ivec2(0),mm);float k=((i&1)==1?f.x:1.-f.x)*((i>>1)==1?f.y:1.-f.y)*exp(-abs(lz(texelFetch(uD,min(u*2,m),0).r)-z)*10./(.05+z*.05))+1e-4;s+=texelFetch(uA,u,0).rg*k;w+=k;}s/=w;float a=mix(1.,s.x,uEnf.w),e=clamp(c.a,0.,1.);
  /* la oclusión tiñe: en los rincones de colores claros rebota algo de luz cálida */vec3 k=mix(vec3(a),pow(vec3(a),vec3(.80,.94,1.05)),.8);c.rgb*=mix(vec3(1.),mix(vec3(mix(1.,s.y,.85)),k,e),smoothstep(.0,.06,c.a));}
#endif
#ifdef RAY
 c.rgb+=texture(uR,v).rgb*(c.a<-1.5?.10:1.);
#endif
 float zc=d;ivec2 b=p;for(int i=0;i<4;i++){ivec2 u=clamp(p+ivec2((i&1)*2-1,(i>>1)*2-1),ivec2(0),m);float q=texelFetch(uD,u,0).r;if(q<zc){zc=q;b=u;}}
 vec2 mv=texelFetch(uMv,b,0).rg;if(mv.x>4.){vec3 n=vec3((vec2(b)+.5)/uTam.xy,zc)*2.-1.;vec4 q=uRe*vec4(n,1.);mv=(n.xy-uJ.zw-q.xy/q.w)*.5;}om=vec4(mv,0.,1.);
 float k=(z-uEnf.x);k=sign(k)*clamp((abs(k)-uEnf.y)/(uEnf.y*3.+z*.35),0.,1.)*uEnf.z;if(d>=1.)k*=c.a<-.5?0.:1.-smoothstep(7.,28.,uEnf.y);/* en las vistas amplias el cielo queda nítido */o=vec4(min(c.rgb,vec3(60.)),k);}`;
/* acumulación: cada cuadro aporta muestras en otro lugar del pixel; lo que ya no corresponde se recorta al entorno actual */
const FS_ACUM=`${G_P}uniform vec4 uJ,uK;
vec4 T(vec4 c){return vec4(c.rgb/(1.+max(c.r,max(c.g,c.b))*.6),c.a);}vec4 I(vec4 c){return vec4(c.rgb/max(1.-max(c.r,max(c.g,c.b))*.6,.004),c.a);}
vec3 Y(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 X(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
vec4 his(vec2 u){vec2 S=uTam.zw,p=u*S,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)/S,b=(c+2.)/S,m=(c+w2/w)/S;
 vec4 r=textureLod(uB,m,0.)*(w.x*w.y)+textureLod(uB,vec2(m.x,a.y),0.)*(w.x*w0.y)+textureLod(uB,vec2(a.x,m.y),0.)*(w0.x*w.y)+textureLod(uB,vec2(b.x,m.y),0.)*(w3.x*w.y)+textureLod(uB,vec2(m.x,b.y),0.)*(w.x*w3.y);return max(r/(w.x*w.y+w.x*w0.y+w0.x*w.y+w3.x*w.y+w.x*w3.y),vec4(0.,0.,0.,-1.));}
void main(){vec2 q=v*uTam.xy+uJ.xy;ivec2 c=ivec2(floor(q)),m=ivec2(uTam.xy)-1;vec4 s=vec4(0.);vec3 m1=vec3(0.),m2=m1,mn=vec3(1e9),mx=-mn;float w=0.,wm=0.;vec2 mv=textureLod(uMv,clamp((q)/uTam.xy,vec2(0.),vec2(1.)),0.).rg,u=v-mv;float ve=length(mv*uTam.zw),an=uK.y*mix(1.,.42,clamp(ve*.10,0.,1.));/* mientras más rápido se mueve la imagen, más ancho el filtro: así no queda trama en las penumbras */
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 i=c+ivec2(x,y);vec4 t=T(texelFetch(uC,clamp(i,ivec2(0),m),0));vec2 d=vec2(i)+.5-q;float k=exp(-dot(d,d)*an);s+=t*k;w+=k;wm=max(wm,k);vec3 e=Y(t.rgb);m1+=e;m2+=e*e;mn=min(mn,e);mx=max(mx,e);}
 s/=w;if(uK.x>=1.||any(greaterThan(abs(u-.5),vec2(.5)))){o=I(s);return;}
 vec4 h=T(his(u));m1/=9.;m2=sqrt(max(m2/9.-m1*m1,0.));float ga=mix(1.35,.95,clamp(ve*.25,0.,1.));vec3 a=max(mn,m1-m2*ga),b=min(mx,m1+m2*ga),ce=(a+b)*.5,ex=(b-a)*.5+1e-4,hy=Y(h.rgb),dv=(hy-ce)/ex;float r=max(abs(dv.x),max(abs(dv.y),abs(dv.z)));if(r>1.)hy=ce+(hy-ce)/r;
 float l0=Y(s.rgb).x,dl=1.-abs(l0-hy.x)/max(max(l0,hy.x),.12),k=mix(uK.x*.55,uK.x,dl*dl)*mix(.45,1.15,wm);k=max(k,uK.z);k=mix(k,max(k,.16),clamp(ve*.05,0.,1.));o=I(vec4(mix(X(hy),s.rgb,k),mix(h.a,s.a,max(k,.12))));}`;
/* resplandor: se achica por pasos y se vuelve a agrandar sumando */
const FS_BAJA=`${G_P}uniform vec2 uUmb;vec4 t(float x,float y){return textureLod(uC,v+vec2(x,y)*uPx.xy,0.);}float ke(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b))*.25);}
void main(){vec4 a=t(-1.,-1.),b=t(1.,-1.),c=t(-1.,1.),d=t(1.,1.);if(uUmb.y>0.){float x=ke(a.rgb),y=ke(b.rgb),z=ke(c.rgb),w=ke(d.rgb);float ce=min(min(a.a,b.a),min(c.a,d.a));o=vec4((a.rgb*x+b.rgb*y+c.rgb*z+d.rgb*w)/(x+y+z+w),ce<0.?ce:(a.a+b.a+c.a+d.a)*.25);}else o=(a+b+c+d)*.25;
 if(uUmb.x>0.){float l=max(o.r,max(o.g,o.b)),k=clamp(l-uUmb.x*.6,0.,uUmb.x*.8);k=k*k/(1.6*uUmb.x);o.rgb*=max(k,l-uUmb.x)/max(l,1e-4);}}`;
const FS_SUBE=`${G_P}void main(){vec2 e=uPx.xy;vec3 c=textureLod(uC,v,0.).rgb*4.;c+=(textureLod(uC,v+vec2(e.x,0.),0.).rgb+textureLod(uC,v-vec2(e.x,0.),0.).rgb+textureLod(uC,v+vec2(0.,e.y),0.).rgb+textureLod(uC,v-vec2(0.,e.y),0.).rgb)*2.;c+=textureLod(uC,v+e,0.).rgb+textureLod(uC,v-e,0.).rgb+textureLod(uC,v+vec2(e.x,-e.y),0.).rgb+textureLod(uC,v+vec2(-e.x,e.y),0.).rgb;o=vec4(c/16.*uPx.z,1.);}`;
/* desenfoque de lente: cada muestra se esparce según su propio círculo; lo nítido no mancha el fondo */
const FS_FOCO=`${G_P}uniform int uPas;void main(){vec4 c=textureLod(uC,v,0.);float R=uPx.z,ce=abs(c.a)*R,n=1.,a=ign(floor(gl_FragCoord.xy))*0.,r=.7;vec3 s=c.rgb;float cu=smoothstep(.5,1.5,ce);
 for(int i=0;i<uPas;i++){a+=2.39996;r+=1.02/r;if(r>R)break;vec4 t=textureLod(uC,v+vec2(cos(a),sin(a))*uPx.xy*r,0.);float d=abs(t.a)*R;if(t.a>c.a)d=min(d,ce*2.);float m=smoothstep(r-.5,r+.5,d);s+=mix(s/n,t.rgb,m);n+=1.;if(t.a<0.)cu=max(cu,m*smoothstep(R,R*.2,r));}o=vec4(s/n,cu);}`;
const FS_FIN=`${G_P}uniform vec4 uGr,uFun,uLen,uVar;uniform vec3 uTi;uniform float uT,uNit;
/* curva de película: contraste suave, y los colores vivos conservan su tono hasta que el brillo se va al blanco */
vec3 cur(vec3 x){float p=max(x.r,max(x.g,x.b));vec3 a=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);float q=p*(2.51*p+.03)/(p*(2.43*p+.59)+.14);vec3 b=mix(x*(q/max(p,1e-4)),vec3(q),smoothstep(1.2,9.,p)*.6);return clamp(mix(a,b,.55),0.,1.);}
void main(){vec2 u=v;vec2 q=v-.5;float dl=1e5;if(uLen.w>.5){vec2 d=gl_FragCoord.xy-uVar.zw;dl=length(d)/uVar.y;if(dl<1.){u=v-(d*uPx.xy)*.10*pow(dl,5.);}}
 vec4 c4=textureLod(uC,u,0.);vec3 c=c4.rgb;
 /* nitidez que respeta los bordes */vec4 tn=textureLod(uC,u+vec2(0.,uPx.y),0.),ts=textureLod(uC,u-vec2(0.,uPx.y),0.),te=textureLod(uC,u+vec2(uPx.x,0.),0.),to=textureLod(uC,u-vec2(uPx.x,0.),0.);{vec3 a=tn.rgb,b=ts.rgb,d=te.rgb,e=to.rgb;vec3 k=1./(1.+max(c,max(max(a,b),max(d,e))));vec3 C=c*k,A=a*k,B=b*k,D=d*k,E=e*k,mi=min(C,min(min(A,B),min(D,E))),ma=max(C,max(max(A,B),max(D,E)));float w=dot(sqrt(clamp(min(mi,1.-ma)/max(ma,1e-4),0.,1.)),vec3(.3333))*-uNit;c=max((C+(A+B+D+E)*w)/(1.+4.*w),0.)/k;}
#ifdef DOF
 {float ca=abs(c4.a),bo=max(ca,max(max(abs(tn.a),abs(ts.a)),max(abs(te.a),abs(to.a))));/* el borde de lo nítido se funde con el fondo borroso según cuánto cubre el pixel, y el color del fondo se toma un poco más afuera */vec2 g=vec2(abs(te.a)-abs(to.a),abs(tn.a)-abs(ts.a))/max(bo,.02);vec2 uf=u+clamp(g,-1.,1.)*uPx.xy*2.,k1=vec2(1.9,.7)*uPx.xy,k2=vec2(-.7,1.9)*uPx.xy;vec4 f=.25*(textureLod(uF,uf+k1,0.)+textureLod(uF,uf-k1,0.)+textureLod(uF,uf+k2,0.)+textureLod(uF,uf-k2,0.));c=mix(c,f.rgb,max(smoothstep(.03,.15,bo)*clamp(ca/max(bo,.001)*1.2-.12,0.,1.),f.a*smoothstep(.0,.06,f.a)));}
#endif
 c+=textureLod(uB,u,0.).rgb*.55;
 c=cur(c*uGr.x*.88);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uGr.y*1.10);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),uGr.z*.62);c*=mix(vec3(1.),uTi,.8*(1.-l*.5));
 if(uLen.w>.5&&dl<1.){float g=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(g)*vec3(.80,.97,1.12)+.015,.28);c*=1.-.35*smoothstep(.86,1.,dl);}
 c*=1.-uGr.w*pow(dot(q,q)*2.,1.15);c=pow(c,vec3(1./2.2));
 float gn=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5)-.5;c+=gn*.012;c=mix(c,uFun.rgb,uFun.a);o=vec4(c,1.);}`;

/* --- programas: se piden todos al comienzo y la tarjeta los prepara en paralelo --- */
const ATR=['aP','aN','aC','aM','aB','aW','aI','aJ','aU'];
function programa(vs,fs,...defs){const cab='#version 300 es\nprecision highp float;precision highp int;\n'+defs.map(d=>`#define ${d}\n`).join('');
 const s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,cab+c);gl.compileShader(o);return o};
 const p=gl.createProgram(),a=s(gl.VERTEX_SHADER,vs),b=s(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,a);gl.attachShader(p,b);ATR.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return{p,a,b,u:null,c:-1}}
function poneU(t,l){switch(t){case gl.FLOAT:return v=>gl.uniform1f(l,v);case gl.FLOAT_VEC2:return v=>gl.uniform2fv(l,v);case gl.FLOAT_VEC3:return v=>gl.uniform3fv(l,v);case gl.FLOAT_VEC4:return v=>gl.uniform4fv(l,v);case gl.FLOAT_MAT4:return v=>gl.uniformMatrix4fv(l,false,v);default:return v=>gl.uniform1i(l,v)}}
let PACT=null,nC=0;const COMUN={};
const NULOU=new Proxy({},{get:()=>()=>{}});
function usa(P){if(SIN3D)return NULOU;
 if(!P.u){if(!gl.getProgramParameter(P.p,gl.LINK_STATUS))throw Error('Sombreador: '+(gl.getShaderInfoLog(P.a)||gl.getShaderInfoLog(P.b)||gl.getProgramInfoLog(P.p)));
  const u={};for(let i=0,n=gl.getProgramParameter(P.p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(P.p,i);u[a.name.replace('[0]','')]=poneU(a.type,gl.getUniformLocation(P.p,a.name))}
  gl.useProgram(P.p);PACT=P;for(const k in UNI)u[k]?.(UNI[k]);P.u=new Proxy(u,{get:(o,k)=>o[k]||(()=>{})})}
 if(PACT!==P){gl.useProgram(P.p);PACT=P}
 if(P.c!==nC){P.c=nC;for(const k in COMUN)P.u[k](COMUN[k])}return P.u}
const RECETA={...Object.fromEntries(HORNO.map((_,i)=>['h_'+i,[VS_POST,FS_HORNO,'PAT '+i]])),horno2:[VS_POST,FS_HORNO2],hnube:[VS_POST,FS_HNUBE],mundo:[VS_MUNDO,FS_MUNDO],mundoI:[VS_MUNDO,FS_MUNDO,'INST'],mundoT:[VS_MUNDO,FS_MUNDO,'TEX'],figura:[VS_FIG,FS_FIG],cara:[VS_FIG,FS_FIG,'CARA'],
 mundoS:[VS_MUNDO,FS_NADA],mundoIS:[VS_MUNDO,FS_NADA,'INST'],figuraS:[VS_FIG,FS_NADA,'SOLO'],aguaR:[VS_AGUA,FS_AGUA,'REF'],cielo:[VS_CIELO,FS_CIELO],chispa:[VS_CHI,FS_CHI],
 ao:[VS_POST,FS_AO],aob:[VS_POST,FS_AOB],rayo:[VS_POST,FS_RAYO],junta2:[VS_POST,FS_JUNTA,'AO','RAY'],acum:[VS_POST,FS_ACUM],baja:[VS_POST,FS_BAJA],sube:[VS_POST,FS_SUBE],foco:[VS_POST,FS_FOCO],fin1:[VS_POST,FS_FIN,'DOF'],
 /* estos se preparan después de la portada */agua:[VS_AGUA,FS_AGUA],junta0:[VS_POST,FS_JUNTA],fin0:[VS_POST,FS_FIN],mundoC:[VS_MUNDO,FS_MUNDO,'CAPA'],mundoIC:[VS_MUNDO,FS_MUNDO,'INST','CAPA'],mundoTC:[VS_MUNDO,FS_MUNDO,'TEX','CAPA'],figuraC:[VS_FIG,FS_FIG,'CAPA'],caraC:[VS_FIG,FS_FIG,'CARA','CAPA']};
const PR={};for(const k in RECETA){let p=null;Object.defineProperty(PR,k,{get:()=>p||=programa(...RECETA[k])})}
const LUEGO=['agua','junta0','fin0','mundoC','mundoIC','mundoTC','figuraC','caraC'];
if(!SIN3D)for(const k in RECETA)if(!LUEGO.includes(k)||(niv===0&&/^(agua|junta0|fin0)$/.test(k)))PR[k];
const preparaResto=()=>{if(!SIN3D)LUEGO.forEach((k,i)=>setTimeout(()=>PR[k],i*120))};

/* --- mallas en la tarjeta --- */
const VACIO=gl.createVertexArray();
function subeMalla(m){/* m: {p,n,c,m,i,u?,b?,w?} con arreglos simples */
 const vao=gl.createVertexArray(),bs=[];gl.bindVertexArray(vao);
 const at=(loc,d,n,t,nor)=>{if(!d||!d.length)return;const b=gl.createBuffer();bs.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,t,nor,0,0)};
 const nv=m.p.length/3,N=m.lista?m.n:new Int8Array(nv*4);if(!m.lista)for(let i=0;i<nv;i++){const x=m.n[i*3],y=m.n[i*3+1],z=m.n[i*3+2],l=127/(hip(x,y,z)||1);N[i*4]=x*l;N[i*4+1]=y*l;N[i*4+2]=z*l}
 const U8=a=>m.lista?a:new Uint8Array(a),P=m.lista?m.p:new Float32Array(m.p);at(0,P,3,gl.FLOAT,false);at(1,N,4,N instanceof Int16Array?gl.SHORT:gl.BYTE,true);at(2,U8(m.c),4,gl.UNSIGNED_BYTE,true);at(3,U8(m.m),4,gl.UNSIGNED_BYTE,true);
 if(m.b){at(4,U8(m.b),4,gl.UNSIGNED_BYTE,true);at(5,U8(m.w),4,gl.UNSIGNED_BYTE,true)}if(m.u)at(8,new Float32Array(m.u),2,gl.FLOAT,false);
 const ib=gl.createBuffer();bs.push(ib);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.lista?m.i:new Uint32Array(m.i),gl.STATIC_DRAW);gl.bindVertexArray(null);
 let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i+=3)for(let k=0;k<3;k++){const v=P[i+k];if(v<a[k])a[k]=v;if(v>b[k])b[k]=v}
 const c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];return{vao,bs,n:m.i.length,c,r:nv?vdis(a,b)/2:0,ib,at,min:a,max:b}}
/* copias sembradas de una malla: datos=[x,y,z,escala,giro,tinte,fase] por copia */
function siembra(g,datos){const n=datos.length/7|0,I=new Float32Array(n*4),J=new Float32Array(n*4);let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9],em=0;
 for(let i=0;i<n;i++){const o=i*7;em=Math.max(em,datos[o+3]);for(let k=0;k<3;k++){const v=datos[o+k];a[k]=Math.min(a[k],v);b[k]=Math.max(b[k],v)}I.set([datos[o],datos[o+1],datos[o+2],datos[o+3]],i*4);J.set([Math.cos(datos[o+4]),Math.sin(datos[o+4]),datos[o+5],datos[o+6]],i*4)}
 const vao=gl.createVertexArray(),bs=[];gl.bindVertexArray(vao);
 if(!SIN3D){const src=g.bs;let k=0;const pon=(l,s,t,no)=>{gl.bindBuffer(gl.ARRAY_BUFFER,src[k++]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,t,no,0,0)};pon(0,3,gl.FLOAT,false);pon(1,4,gl.BYTE,true);pon(2,4,gl.UNSIGNED_BYTE,true);pon(3,4,gl.UNSIGNED_BYTE,true);if(src.length>5)pon(8,2,gl.FLOAT,false);
  for(const [l,d] of [[6,I],[7,J]]){const q=gl.createBuffer();bs.push(q);gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,1)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.ib)}gl.bindVertexArray(null);
 return{vao,bs,n:g.n,ni:n,nt:n,I,J,A:new Float32Array(n*4),B:new Float32Array(n*4),cy:g.c[1],rr:g.r+hip(g.c[0],g.c[2]),sel:null,c:[(a[0]+b[0])/2,(a[1]+b[1])/2+g.r*.5,(a[2]+b[2])/2],r:vdis(a,b)/2+g.r*Math.max(1.5,em*1.2)}}
/* deja en la tarjeta solo las copias que se ven desde aquí y que caen entre d0 y d1. ca: desde dónde se mira; si casi no cambió, sirve lo ya elegido */
function escoge(g,ca,pl,e,d0,d1,gi){const s=g.sel;if(s&&s!=='todas'){let v=0;for(let i=0;i<ca.length;i++){const q=Math.abs(s[i]-ca[i]);if(q>v)v=q}if(v<1)return g.ni}
 g.sel=ca;const{I,J,A,B,nt,cy,rr}=g;let k=0;d0*=d0;d1=d1?d1*d1:1e12;
 for(let i=0;i<nt;i++){const o=i*4,q=I[o+3],x=I[o],y=I[o+1]+cy*q,z=I[o+2],X=x-e[0],Y=y-e[1],Z=z-e[2],D=X*X+Y*Y+Z*Z;if(D<d0||D>=d1)continue;const r=rr*q+.9+gi*Math.sqrt(D);let ok=1;for(let h=0;h<pl.length;h++){const p=pl[h];if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r){ok=0;break}}if(!ok)continue;
  const w=k*4;A[w]=x;A[w+1]=I[o+1];A[w+2]=z;A[w+3]=q;B[w]=J[o];B[w+1]=J[o+1];B[w+2]=J[o+2];B[w+3]=J[o+3];k++}
 if(k)[A,B].forEach((d,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,g.bs[i]);gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,k*4)});return g.ni=k}
/* si el conjunto entero se mueve, van todas */
const todas=g=>{if(g.sel==='todas')return;g.sel='todas';g.ni=g.nt;[g.I,g.J].forEach((d,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,g.bs[i]);gl.bufferSubData(gl.ARRAY_BUFFER,0,d)})};
const borraMalla=g=>{if(!g)return;g.bs.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(g.vao)};

/* partículas: se escriben desde JavaScript y se suben cada cuadro */
class Chispas{constructor(n,{modo=0,suma=true,capa=0}={}){this.capa=capa;this.n=n;this.v=n;this.modo=modo;this.suma=suma;this.I=new Float32Array(n*4);this.J=new Float32Array(n*4);this.ver=true;this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.bs=[6,7].map((l,i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,i?this.J:this.I,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,1);return b});gl.bindVertexArray(null)}
 pon(i,x,y,z,t,r,g,b,a){this.I[i*4]=x;this.I[i*4+1]=y;this.I[i*4+2]=z;this.I[i*4+3]=t;if(r!==undefined){this.J[i*4]=r/255;this.J[i*4+1]=g/255;this.J[i*4+2]=b/255;this.J[i*4+3]=a}}
 sube(){gl.bindBuffer(gl.ARRAY_BUFFER,this.bs[0]);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.I);gl.bindBuffer(gl.ARRAY_BUFFER,this.bs[1]);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.J)}}

/* --- superficies de trabajo. W,H: página; OW,OH: imagen mostrada; RW,RH: imagen dibujada --- */
let W=0,H=0,OW=0,OH=0,RW=0,RH=0,RT=null,SOM=null,SAL=null;
const CI=HDR?gl.RGBA16F:gl.RGBA8,CT=HDR?gl.HALF_FLOAT:gl.UNSIGNED_BYTE;
function fbo(ts,d){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);gl.drawBuffers(ts.length?ts.map((_,i)=>gl.COLOR_ATTACHMENT0+i):[gl.NONE]);return f}
const color=(w,h,lin=true)=>textura(w,h,null,{int:CI,tipo:CT,lin}),hondo=(w,h)=>textura(w,h,null,{int:gl.DEPTH_COMPONENT24,fmt:gl.DEPTH_COMPONENT,tipo:gl.UNSIGNED_INT,lin:false}),dos=(w,h)=>HDR?textura(w,h,null,{int:gl.RG16F,fmt:gl.RG,tipo:gl.HALF_FLOAT}):textura(w,h,null,{});
const lienzo=(w,h)=>{const t=color(w,h);return{t,f:fbo([t]),w,h}};
const borraRT=R=>{for(const k in R||{}){const x=R[k];for(const t of[x.t,x.t2,x.td])if(t)gl.deleteTexture(t);for(const f of[x.f,x.f2])if(f)gl.deleteFramebuffer(f)}};
/* interior: lo que depende de la resolución de trabajo; exterior: lo que depende de la mostrada */
function creaInt(w,h,q){const R={},c=color(w,h),m=dos(w,h),d=hondo(w,h);R.esc={t:c,t2:m,td:d,f:fbo([c,m],d),f2:fbo([c],d),w,h};if(q.ref){const c2=color(w,h),d2=hondo(w,h);R.op={t:c2,td:d2,f:fbo([c2],d2),w,h}}const j=color(w,h),jm=dos(w,h);R.jun={t:j,t2:jm,f:fbo([j,jm]),w,h};
 if(q.ao)for(const k of['ao','ao2']){const a=Math.ceil(w/2),b=Math.ceil(h/2),t=textura(a,b,null,{int:gl.RG8,fmt:gl.RG});R[k]={t,f:fbo([t]),w:a,h:b}}if(q.ray)for(const k of['ra','rb'])R[k]=lienzo(w>>2||1,h>>2||1);return R}
function creaExt(w,h,q){const R={};if(HDR)for(const k of['h0','h1'])R[k]=lienzo(w,h);R.m1=lienzo(w>>1||1,h>>1||1);for(let i=2;i<7;i++)R['m'+i]=lienzo(w>>i||1,h>>i||1);if(q.dof)R.foc=lienzo(w>>1||1,h>>1||1);return R}
function creaSom(s){const o={s};for(const k of['a','b']){const t=textura(s,s,null,{int:gl.DEPTH_COMPONENT24,fmt:gl.DEPTH_COMPONENT,tipo:gl.UNSIGNED_INT});gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);o[k]={t,f:fbo([],t),M:null,n:-99}}return o}
/* el mismo mapa de sombras leído sin comparar, para medir a qué distancia está lo que tapa */
const MUESTREO=SIN3D?null:(()=>{const s=gl.createSampler();gl.samplerParameteri(s,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.samplerParameteri(s,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.samplerParameteri(s,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.samplerParameteri(s,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.samplerParameteri(s,gl.TEXTURE_COMPARE_MODE,gl.NONE);gl.bindSampler(UNI.uSomD,s);return s})();
let clInt='',clExt='',rtI=null,rtE=null,nHis=0;
function armaRT(){if(SIN3D)return;const q=NIVEL[niv],so=Math.min(devicePixelRatio||1,2,Math.sqrt(q.sal/(W*H))),ow=Math.max(2,Math.round(W*so)),oh=Math.max(2,Math.round(H*so)),px=S.grafica==='auto'?ESCALA[ies][1]:q.px,si=HDR?clamp(Math.sqrt(px/(ow*oh)),.40,1):1,rw=Math.max(2,Math.round(ow*si)),rh=Math.max(2,Math.round(oh*si));
 const ce=ow+'x'+oh+q.n,ci=rw+'x'+rh+q.n;if(ce!==clExt){borraRT(rtE);rtE=creaExt(ow,oh,q);clExt=ce;OW=cv.width=ow;OH=cv.height=oh;nHis=0}if(ci!==clInt){borraRT(rtI);rtI=creaInt(rw,rh,q);clInt=ci;RW=rw;RH=rh}
 if(!SOM||SOM.s!==q.som){if(SOM)borraRT({a:SOM.a,b:SOM.b});SOM=creaSom(q.som)}RT={...rtI,...rtE};gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
function mide(){W=innerWidth||1;H=innerHeight||1;armaRT()}
/* dibuja en una superficie aparte y devuelve un lienzo 2D: sirve para los retratos sin tocar lo que está en pantalla */
function aparte(w,h,f){const g=[W,H,OW,OH,RW,RH,RT,nHis,ANT.E],q=NIVEL[Math.max(1,niv)],ri=creaInt(w,h,q),re=creaExt(w,h,q),t=textura(w,h,null,{}),b=fbo([t]);W=OW=RW=w;H=OH=RH=h;RT={...ri,...re};SAL=b;nHis=0;ANT.E=null;f();const d=new Uint8ClampedArray(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);
 borraRT(ri);borraRT(re);gl.deleteTexture(t);gl.deleteFramebuffer(b);SAL=null;[W,H,OW,OH,RW,RH,RT,nHis]=g;ANT.E=null;gl.bindFramebuffer(gl.FRAMEBUFFER,null);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(d.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(im,0,0);return c}
const enlaza=(u,t,q=gl.TEXTURE_2D)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(q,t)};
const pasa=(d,P,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d?d.f:SAL);gl.viewport(0,0,d?d.w:OW,d?d.h:OH);const u=usa(P);f?.(u);gl.drawArrays(gl.TRIANGLES,0,3)};

/* el horno corre una vez, cuando sus programas están listos */
let TMAT=null,TNUB=null;
function hornea(){if(TMAT||SIN3D)return;const n=512,m=HORNO.length,T=gl.createTexture();gl.bindVertexArray(VACIO);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.RGBA8,n,n,m);const te=textura(n,n,null,{int:CI,tipo:CT,rep:true}),a={t:te,f:fbo([te]),w:n,h:n},f=gl.createFramebuffer();
 for(let i=0;i<m;i++){pasa(a,PR['h_'+i]);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,0,i);enlaza(4,te);pasa({f,w:n,h:n},PR.horno2,u=>u.uPx([1/n,HORNO[i][1]/(2*HORNO[i][0]/n),0,0]))}
 gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,T);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);for(const [k,v] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);if(ANI)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ANI.TEXTURE_MAX_ANISOTROPY_EXT,niv?8:4);
 const N=textura(n,n,null,{rep:true}),fn=fbo([N]);pasa({f:fn,w:n,h:n},PR.hnube);gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,N);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.deleteTexture(te);for(const x of[a.f,f,fn])gl.deleteFramebuffer(x);TMAT=T;TNUB=N}

/* --- ambiente: todo lo que define la hora y el clima de un lugar --- */
const AMB={sol:[.5,.55,.3],cSol:[3.3,2.65,1.8],cCie:[.42,.62,1.0],cSue:[.46,.36,.25],cen:[.05,.27,.85],hor:[.72,1.1,1.4],halo:[1.3,.95,.55],nie:[.8,1.05,1.25],nieS:[1.9,1.5,1.05],
 np:[.004,.06,1,.55],nub:[.52,.3,.055,.0016],cNub:[2.5,2.35,2.1],cSom:[.85,1.0,1.3],ast:[0,.028,0,9],hon:[.01,.13,.22],baj:[.06,.42,.42],ola:[.16,.62,.55,0],flu:[0,0,0,0],vi:[.8,.6,.35,0],gr:[.46,1.04,.38,.42],ti:[1,1,1],ray:.8,brasa:[2.4,.9,.25],somR:26};
const ambiente=o=>{const a={};for(const k in AMB)a[k]=Array.isArray(AMB[k])?[...(o[k]||AMB[k])]:o[k]??AMB[k];a.sol=vnor(a.sol);return a};
const mezclaAmb=(a,b,k)=>{const r={};for(const q in a)r[q]=Array.isArray(a[q])?vmez(a[q],b[q],k):lerp(a[q],b[q],k);r.sol=vnor(r.sol);return r};

/* --- escena --- */
class Escena{constructor(amb={}){this.amb=ambiente(amb);this.objs=[];this.agua=[];this.chi=[];this.act=[];this.luces=[];this.t=0;this.foco=[0,0,0];this.lente=null;this.basura=[];this.fun=[.106,.07,.063,0]}
 /* o: {x,y,z,g,e} o {M}; tex, capa (1 mito, 2 logos), som, tinte, inst */
 pon(malla,o={}){const g=malla.vao!==undefined?malla:subeMalla(malla);if(g!==malla)this.basura.push(g);const ob={g,M:o.M||M.pon(o.x||0,o.y||0,o.z||0,o.g||0,o.e||1),P:o.P||(g.ni?'mundoI':o.tex?'mundoT':'mundo'),tinte:o.tinte||[1,1,1],capa:o.capa||0,dis:0,disK:.35,disY:0,ext:[0,1,0,0],som:o.som!==false,ver:true,tex:o.tex,lejos:o.lejos||0};this.objs.push(ob);return ob}
 siembra(malla,datos,o={}){const g=malla.vao!==undefined?malla:subeMalla(malla);if(g!==malla)this.basura.push(g);const s=siembra(g,datos);this.basura.push(s);const ob=this.pon(s,o);ob.desde=o.desde||0;ob.hasta=o.hasta||0;if(!SIN3D&&!o.M&&!o.x&&!o.y&&!o.z&&!o.g&&!o.e){ob.din=ob.M;if(ob.som){ob.gs=siembra(o.sombra||g,datos);this.basura.push(ob.gs)}}return ob}
 /* varias mallas para un mismo sembrado, de la más fina a la más simple: V=[[malla, hasta qué distancia]…]. La sombra sale de la segunda */
 varios(datos,V,o={}){let d0=0;return V.map(([m,h],i)=>{const r=this.siembra(m,datos,{...o,desde:d0,hasta:h||0,som:!i&&o.som!==false,sombra:V[Math.min(1,V.length-1)][0]});d0=h;return r})}
 mar(malla,o={}){const g=subeMalla(malla);this.basura.push(g);const a={g,M:o.M||M.id(),capa:o.capa||0,dis:0,disK:.35,disY:0,hon:o.hon,baj:o.baj,ola:o.ola,flu:o.flu,ver:true};this.agua.push(a);return a}
 /* luz cercana: punto, color y alcance; ti: cuánto titila */
 luz(p,c,r=5,ti=.25){const l={p,c,r,ti,k:1,s:this.luces.length*3.7};this.luces.push(l);return l}
 chispas(n,o){const c=new Chispas(n,o);this.chi.push(c);this.basura.push(c);return c}
 cada(f){this.act.push(f);return f}
 libera(){this.basura.forEach(borraMalla);this.basura=[];this.objs=[];this.agua=[];this.chi=[];this.act=[];this.luces=[]}}

/* --- cámara --- */
const cam={p:[0,2,8],m:[0,1.4,0],fov:.8,giro:0,dx:0,dy:0,enf:[8,3,0,.85],tem:0,V:null,P:null,VP:null,IV:null,der:[1,0,0],arr:[0,1,0],fre:[0,0,1],cerca:.12,lejos:900};
function mideCam(T){const a=W/H;let e=cam.p,m=cam.m;if(cam.tem>.001&&!calm){const k=cam.tem*.05;e=vsum(e,[Math.sin(T*47)*k,Math.sin(T*61+1)*k,Math.sin(T*53+2)*k]);m=vsum(m,[Math.sin(T*59+4)*k,Math.sin(T*43+3)*k,0])}
 cam.V=M.mira(e,m,[Math.sin(cam.giro),Math.cos(cam.giro),0]);const fv=a<1?2*Math.atan(Math.tan(cam.fov/2)*lerp(1,1/a,.42)):cam.fov;cam.fv=fv;cam.P=M.persp(fv,a,cam.cerca,cam.lejos);cam.P[8]=-cam.dx;cam.P[9]=-cam.dy;cam.VP=M.por(cam.P,cam.V);cam.IV=M.inv(cam.VP);
 const v=cam.V;cam.der=[v[0],v[4],v[8]];cam.arr=[v[1],v[5],v[9]];cam.fre=[v[2],v[6],v[10]];cam.e=e}
/* punto del mundo → píxel de pantalla; z<0 si queda atrás */
function proyecta(p){const m=cam.VP;if(!m)return[-999,-999,-1];const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*W,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*H,w]}
/* rayo desde la pantalla: origen y dirección; y cruce con un plano horizontal */
function rayo(x,y){const n=[x/W*2-1,1-y/H*2],q=(z)=>{const m=cam.IV,v=[n[0],n[1],z,1],r=[0,1,2,3].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]);return[r[0]/r[3],r[1]/r[3],r[2]/r[3]]};const a=q(-1),b=q(1);return[a,vnor(vres(b,a))]}
const aPlano=(x,y,h=0)=>{const [o,d]=rayo(x,y),t=(h-o[1])/d[1];return t>0?vsum(o,vesc(d,t)):null};
const aPlanoZ=(x,y,z=0)=>{const [o,d]=rayo(x,y),t=(z-o[2])/d[2];return t>0?vsum(o,vesc(d,t)):null};

/* --- cuánto tarda la tarjeta en cada cuadro --- */
const COLAQ=[];let msG=0,midiendo=false;
const cronoA=()=>{if(!CRONO||COLAQ.length>3)return;const q=gl.createQuery();gl.beginQuery(CRONO.TIME_ELAPSED_EXT,q);COLAQ.push(q);midiendo=true};
const cronoB=()=>{if(midiendo){gl.endQuery(CRONO.TIME_ELAPSED_EXT);midiendo=false}while(COLAQ.length&&gl.getQueryParameter(COLAQ[0],gl.QUERY_RESULT_AVAILABLE)){const q=COLAQ.shift();if(!gl.getParameter(CRONO.GPU_DISJOINT_EXT)){const m=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;msG=msG?msG*.9+m*.1:m}gl.deleteQuery(q)}};

/* --- dibujar un cuadro --- */
const vista=(g,Mt,pl)=>{const c=M.punto(Mt,g.c),e=Math.max(hip(Mt[0],Mt[1],Mt[2]),hip(Mt[8],Mt[9],Mt[10])),r=g.r*e;for(const p of pl)if(p[0]*c[0]+p[1]*c[1]+p[2]*c[2]+p[3]<-r)return false;return true};
const planos=m=>{const f=(a,s)=>{const p=[m[3]+s*m[a],m[7]+s*m[4+a],m[11]+s*m[8+a],m[15]+s*m[12+a]],l=hip(p[0],p[1],p[2]);return p.map(v=>v/l)};return[f(0,1),f(0,-1),f(1,1),f(1,-1),f(2,1)]};
let nDib=0,nTri=0,nFot=0;const IDE=M.id(),LUP=new Float32Array(16),LUC=new Float32Array(16);
function dibuja(ob){const g=ob.g;gl.bindVertexArray(g.vao);if(g.ni)gl.drawElementsInstanced(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0,g.ni);else gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0);nDib++;nTri+=g.n/3*(g.ni||1)}
/* corrimientos de menos de un pixel, repartidos parejo (sucesión de Halton) */
const HAL=Array.from({length:16},(_,i)=>[2,3].map(b=>{let f=1,r=0,k=i+1;while(k){f/=b;r+=f*(k%b);k=k/b|0}return r-.5}));
/* lo que se recuerda del cuadro anterior */
const ANT={E:null,VP:null,e:[0,0,0],f:[0,0,1]};
function mapaSombra(m,c,R,E,A){const ce=vsum(c,vesc(A.sol,60)),up=Math.abs(A.sol[1])>.95?[0,0,1]:[0,1,0];let LV=M.mira(ce,c,up);const tx=2*R/SOM.s,o=M.punto(LV,[0,0,0]);LV=M.por(M.tras(-(o[0]%tx),-(o[1]%tx),0),LV);m.M=M.por(M.orto(-R,R,-R,R,1,140),LV);m.R=R;
 COMUN.uVP=m.M;nC++;gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,SOM.s,SOM.s);gl.clear(gl.DEPTH_BUFFER_BIT);const pls=planos(m.M).slice(0,4);
 const CS=[c[0]/.6,c[1]/.6,c[2]/.6,R*2,A.sol[0]*20,A.sol[1]*20,A.sol[2]*20];for(const b of E.objs){if(!b.ver||!b.som||b.dis>=1||(b.capa&&E.lente&&b.capa===(m===SOM.b?1:2)))continue;if(b.din&&b.M===b.din){if(!escoge(b.gs,CS,pls,c,0,0,0))continue}else{if(b.din)todas(b.gs);if(b.hu?b.centro&&!vista({c:b.centro,r:1.3},IDE,pls):!vista(b.g,b.M,pls))continue}const u=usa(b.hu?PR.figuraS:(b.gs||b.g).ni?PR.mundoIS:PR.mundoS);/* una planta fuera de cuadro tambien da su sombra en su sitio */u.uCap([0,b.dis,b.disK,b.disY]);if(b.hu){u.uHu(b.hu);u.uTela(b.tela||[1,0,0,0])}else u.uM(b.M);dibuja(b.gs?{g:b.gs}:b)}}
function revela(E,T){if(SIN3D||!RT)return;hornea();mideCam(T);cronoA();const q=NIVEL[niv],A=E.amb,f=E.foco;nDib=nTri=0;nFot++;
 /* un corte de cámara o un lugar nuevo: lo acumulado ya no sirve */
 const corte=ANT.E!==E||!ANT.VP||vdis(ANT.e,cam.e)>.8||vdot(ANT.f,cam.fre)<.985||Math.abs(ANT.fv-cam.fv)>.06;if(corte)nHis=0;
 const j=HDR?HAL[nFot%16]:[0,0],Pj=[...cam.P];Pj[8]-=2*j[0]/RW;Pj[9]-=2*j[1]/RH;const VPj=M.por(Pj,cam.V),IVj=M.inv(VPj),VP0=corte?cam.VP:ANT.VP;
 Object.assign(COMUN,{uT:T,uFra:nFot%64,uEye:cam.e,uL:A.sol,uSol:A.cSol,uCie:A.cCie,uSue:A.cSue,uNie:A.nie,uNieS:A.nieS,uCen:A.cen,uHor:A.hor,uHalo:A.halo,uNP:A.np,uVi:A.vi,uCR:cam.der,uCU:cam.arr,uCF:cam.fre,uBrasa:A.brasa,uExt:[0,1,0,0],uTin:[1,1,1],uCap:[0,0,1,0],uNub:A.nub,uCNub:A.cNub,uCSom:A.cSom,uTam:[RW,RH,OW,OH],
  uLen:E.lente?[E.lente.x*RW/W,RH-E.lente.y*RH/H,E.lente.r*RW/W,E.lente.modo||1]:[0,0,0,0]});
 {const V=E.luces.filter(l=>l.k>.01).sort((a,b)=>vdis(a.p,cam.e)-a.r-vdis(b.p,cam.e)+b.r).slice(0,4);V.forEach((l,i)=>{const k=l.k*(1-l.ti*(.5+.5*Math.sin(T*11+l.s)*Math.sin(T*7.3+l.s*2)));LUP.set(l.p,i*4);LUP[i*4+3]=l.r;for(let j=0;j<3;j++)LUC[i*4+j]=l.c[j]*k});COMUN.uLu=LUP;COMUN.uLc=LUC;COMUN.uNL=V.length}
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);enlaza(0,TRUI);enlaza(2,TOLA);enlaza(1,null);enlaza(11,null);enlaza(12,null);enlaza(13,TMAT,gl.TEXTURE_2D_ARRAY);enlaza(14,TNUB);
 /* sombras: el mapa cercano en cada cuadro; el lejano, cada varios, porque casi nada se mueve allá */
 const R=A.somR,s=SOM.s;gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,2);mapaSombra(SOM.a,f,R,E,A);const R2=clamp(R*4.5,34,66),cL=vsum(f,vesc([-cam.fre[0],0,-cam.fre[2]],R2*.38));if(corte||SOM.b.E!==E||nFot-SOM.b.n>=q.cada||SOM.b.R!==R2){SOM.b.n=nFot;SOM.b.E=E;mapaSombra(SOM.b,cL,R2,E,A)}gl.disable(gl.POLYGON_OFFSET_FILL);
 Object.assign(COMUN,{uSM:SOM.a.M,uSM2:SOM.b.M,uSB:[.006+R*.0011,139*.030/(2*R),.00007+R*.000012,Math.min(.018,.24/(2*R))],uSB2:[.03+R2*.0014,1.6/s,.0005,1/s]});
 /* escena: primero lo cercano, para no pintar lo que quedará tapado */
 COMUN.uVP=VPj;COMUN.uVPj=VPj;COMUN.uVPn=cam.VP;nC++;enlaza(1,SOM.a.t);enlaza(12,SOM.a.t);enlaza(11,SOM.b.t);const D=RT.esc;gl.bindFramebuffer(gl.FRAMEBUFFER,D.f);gl.viewport(0,0,RW,RH);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[9,9,0,0]);gl.clearBufferfv(gl.DEPTH,0,[1]);
 const pl=planos(cam.VP),L=[],LK=[.5,.8,1][niv],LF=[.6,.85,1][niv],CA=[cam.e[0]/.8,cam.e[1]/.8,cam.e[2]/.8,cam.fre[0]/.04,cam.fre[1]/.04,cam.fre[2]/.04,cam.fv/.03,cam.dx/.04,cam.dy/.04,W/H*30,niv*9];
 for(const b of E.objs){if(!b.ver||b.dis>=1)continue;if(b.hu){if(b.centro&&!vista({c:b.centro,r:1.6},IDE,pl))continue;b.k=vdis(b.centro,cam.e)-1}else{if(b.din&&b.M===b.din){const h=b.hasta*LK,f=b.lejos*LF;if(!escoge(b.g,CA,pl,cam.e,b.desde*LK,h&&f?Math.min(h,f):h||f,.05))continue}else{if(b.din)todas(b.g);if(!vista(b.g,b.M,pl))continue}const d=vdis(M.punto(b.M,b.g.c),cam.e);if(b.lejos&&d>b.lejos+b.g.r)continue;b.k=Math.max(0,d-b.g.r)+b.g.r*.6}L.push(b)}
 L.sort((a,b)=>a.k-b.k);
 for(const b of L){const u=usa(PR[b.P+(b.capa||b.dis>0?'C':'')]);u.uCap([b.capa,b.dis,b.disK,b.disY]);u.uExt(b.ext);
  if(b.hu){u.uHu(b.hu);u.uHu0(corte||!b.hu0?b.hu:b.hu0);u.uVPa(VP0);u.uPal(b.pal);u.uTela(b.tela||[1,0,0,0]);u.uMar(b.greca||0);if(b.cara){u.uCab(b.cabM||IDE);u.uCara(b.cara);u.uCara2(b.cara2);u.uGes(b.ges)}}
  else{const mu=b.M0&&b.M0!==b.M&&!b.quieto;if(mu)b.mue=1;u.uM(b.M);u.uTin(b.tinte);if(b.g.ni)u.uLej(b.P==='mundoI'&&b.lejos*LF||0);if(mu&&!corte){const x=M.por(VP0,M.por(b.M0,M.inv(b.M)));if(x.every(Number.isFinite)){u.uVPa(x);u.uMo([1,b.g.ni?0:1])}else u.uMo([0,1])}else u.uMo([0,b.mue&&!b.g.ni?1:0]);if(b.tex)enlaza(3,b.tex)}
  dibuja(b)}
 /* cielo */
 gl.bindFramebuffer(gl.FRAMEBUFFER,D.f2);{const u=usa(PR.cielo);u.uIV(IVj);u.uAst(A.ast);u.uPN(q.nub);gl.bindVertexArray(VACIO);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3)}
 const n=cam.cerca,l=cam.lejos,pr=[n*l/(l-n),l/(l-n),1,0],ta=Math.tan(cam.fv/2),as=W/H;/* z lineal: n·l/(l-d·(l-n)) */
 /* agua: necesita una copia de lo dibujado para reflejarlo y dejar ver el fondo */
 gl.depthMask(true);const ag=E.agua.filter(a=>a.ver&&a.dis<1&&vista(a.g,a.M,pl));if(ag.length){if(q.ref){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,D.f2);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,RT.op.f);gl.blitFramebuffer(0,0,RW,RH,0,0,RW,RH,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,D.f2);enlaza(4,RT.op.t);enlaza(5,RT.op.td)}
  gl.enable(gl.BLEND);gl.blendColor(0,0,0,.1);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.CONSTANT_ALPHA,gl.ONE_MINUS_SRC_ALPHA);for(const a of ag){const u=usa(q.ref?PR.aguaR:PR.agua);u.uM(a.M);u.uHon(a.hon||A.hon);u.uBaj(a.baj||A.baj);u.uOl(a.ola||A.ola);u.uFlu(a.flu||A.flu);u.uPr(pr);u.uPas(16);u.uCap([a.capa,a.dis,a.disK,a.disY]);dibuja(a)}}
 gl.enable(gl.BLEND);for(const c of E.chi){if(!c.ver||!c.v)continue;c.sube();const u=usa(PR.chispa);u.uModo(c.modo);u.uCap([c.capa||0,0,1,0]);if(c.modo===1){gl.disable(gl.BLEND);gl.depthMask(true)}else{gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFuncSeparate(gl.ONE,c.suma?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,c.suma?gl.ONE:gl.ONE_MINUS_SRC_ALPHA)}gl.bindVertexArray(c.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,c.v);nDib++}
 gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.DEPTH_TEST);
 /* oclusión, contacto y aire */
 gl.bindVertexArray(VACIO);enlaza(5,D.td);COMUN.uPr=pr;nC++;const ra=q.ray&&A.ray>0;
 if(q.ao){const v=cam.V,s=A.sol,lv=[v[0]*s[0]+v[4]*s[1]+v[8]*s[2],v[1]*s[0]+v[5]*s[1]+v[9]*s[2],-(v[2]*s[0]+v[6]*s[1]+v[10]*s[2])];pasa(RT.ao,PR.ao,u=>{u.uTa([ta*as,ta,cam.dx,cam.dy]);u.uLv(lv);u.uPx([1/RW,1/RH,0,0])});enlaza(6,RT.ao.t);pasa(RT.ao2,PR.aob,u=>u.uPx([2/RW,2/RH,0,0]));enlaza(6,RT.ao2.t)}
 if(q.ray){if(ra){pasa(RT.ra,PR.rayo,u=>{u.uIV(IVj);u.uAire([.0040*A.ray*(1-.85*A.ast[2]),70,.05,0])});for(const [a,b,k] of[['ra','rb',1],['rb','ra',2],['ra','rb',1]]){enlaza(4,RT[a].t);pasa(RT[b],PR.sube,u=>u.uPx([k/RT.ra.w,k/RT.ra.h,1,0]))}}else{gl.bindFramebuffer(gl.FRAMEBUFFER,RT.rb.f);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0])}enlaza(9,RT.rb.t)}
 enlaza(4,D.t);enlaza(8,D.t2);pasa(RT.jun,q.ao?PR.junta2:PR.junta0,u=>{u.uRe(M.por(VP0,IVj));u.uJ([0,0,2*j[0]/RW,2*j[1]/RH]);u.uEnf(cam.enf)});
 /* acumulación */
 let im=RT.jun;if(HDR){const a=RT['h'+(nFot&1)],b=RT['h'+(nFot&1^1)];enlaza(4,RT.jun.t);enlaza(8,RT.jun.t2);enlaza(7,b.t);pasa(a,PR.acum,u=>{u.uJ([j[0],j[1],0,0]);u.uK([nHis?.10:1,2.3,nHis<14?1/(nHis+1):0,0])});nHis++;im=a}
 /* resplandor y desenfoque */
 const um=.92/A.gr[0],fo=q.dof&&cam.enf[2]>.01;enlaza(4,im.t);pasa(RT.m1,PR.baja,u=>{u.uPx([.5/OW,.5/OH,0,0]);u.uUmb([0,1])});if(fo){enlaza(4,RT.m1.t);pasa(RT.foc,PR.foco,u=>{u.uPx([1/RT.m1.w,1/RT.m1.h,Math.max(2,RT.m1.h*.0165),0]);u.uPas(34)})}
 for(let i=2;i<7;i++){const a=RT['m'+(i-1)];enlaza(4,a.t);pasa(RT['m'+i],PR.baja,u=>{u.uPx([.5/a.w,.5/a.h,0,0]);u.uUmb([i===2?um:0,0])})}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=6;i>2;i--){const a=RT['m'+i];enlaza(4,a.t);pasa(RT['m'+(i-1)],PR.sube,u=>u.uPx([1/a.w,1/a.h,.62,0]))}gl.disable(gl.BLEND);
 enlaza(4,im.t);enlaza(7,RT.m2.t);if(fo)enlaza(10,RT.foc.t);
 pasa(null,fo?PR.fin1:PR.fin0,u=>{u.uPx([1/OW,1/OH,0,0]);u.uGr(A.gr);u.uTi(A.ti);u.uFun(E.fun);u.uNit(HDR?.10+.09*(1-RW/OW):.08);u.uVar(E.lente?[0,E.lente.r*OW/W,E.lente.x*OW/W,OH-E.lente.y*OH/H]:[0,1,0,0])});
 gl.bindVertexArray(null);cronoB();
 /* recuerda para el próximo */
 ANT.E=E;ANT.VP=cam.VP;ANT.e=cam.e;ANT.f=cam.fre;ANT.fv=cam.fv;for(const b of E.objs)if(b.hu)(b.hu0||=new Float32Array(b.hu.length)).set(b.hu);else b.M0=b.M}
/* varios cuadros del mismo instante: para una imagen quieta */
const asienta=(E,T,n=12)=>{for(let i=0;i<n;i++)revela(E,T)};
