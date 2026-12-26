/* ============ FORMAS: modelado por código ============ */
const COLC={};
const hex=c=>typeof c!=='string'?c:COLC[c]??=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const tono=(c,k)=>hex(c).map(v=>clamp(v*k,0,255)), mezC=(a,b,k)=>vmez(hex(a),hex(b),k);
/* color lineal para la tarjeta */
const linC=c=>hex(c).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
/* patrones de superficie que entiende el sombreador */
const PAT={liso:0,losa:1,teja:2,madera:3,marmol:4,muro:5,arena:6,pasto:7,roca:8,greca:9,bronce:10,tela:11,corteza:12,hoja:13,suelo:14,cal:15,corte:16,hondo:17,escama:18,mapa:19};

/* ruido de valor en 3D */
const ruido3=(()=>{const t=new Float32Array(4096),r=azar(3);for(let i=0;i<4096;i++)t[i]=r();const h=(x,y,z)=>t[(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791))&4095];
 return(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  const l=(p,q,k)=>p+(q-p)*k;return l(l(l(h(X,Y,Z),h(X+1,Y,Z),a),l(h(X,Y+1,Z),h(X+1,Y+1,Z),a),b),l(l(h(X,Y,Z+1),h(X+1,Y,Z+1),a),l(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),a),b),c)}})();
const fbm=(x,y,z,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=ruido3(x,y,z)*a;t+=a;a*=.5;x=x*2.03+7;y=y*2.03+3;z=z*2.03+11}return s/t};

class Malla{
 constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.u=[];this.i=[];this.T=null;this.mat=[0,60,0,0]}
 get vacia(){return !this.i.length}
 /* material: viento, brillo, emisión (0 a 255) y patrón */
 de(pat,{viento=0,brillo=60,luz=0}={}){this.mat=[viento,brillo,luz,PAT[pat]??0];return this}
 con(T,f){const a=this.T;this.T=a?M.por(a,T):T;f(this);this.T=a;return this}
 en(x,y,z,g,f,e=1){return this.con(M.pon(x,y,z,g,e),f)}
 v(x,y,z,a,b,c,col,ao=1,u=0,w=0){if(this.T){const T=this.T,p=M.punto(T,[x,y,z]),n=M.dir(T,[a,b,c]);[x,y,z]=p;[a,b,c]=n}const h=hex(col);this.p.push(x,y,z);this.n.push(a,b,c);this.c.push(h[0],h[1],h[2],clamp(ao)*255);this.m.push(this.mat[0],this.mat[1],this.mat[2],this.mat[3]);this.u.push(u,w);return this.p.length/3-1}
 q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 /* caja con cantos matados: x,z al centro, y en la base */
 caja(x,y,z,w,h,d,c,{b=.03,ao=1,pie=.72}={}){const H=[w/2,h/2,d/2],B=Math.min(b,H[0]*.45,H[1]*.45,H[2]*.45),k0=this.p.length/3,K=.92*h,md=this.mat[3]===PAT.madera,L=w>=h&&w>=d?0:h>=d?1:2;
  for(let e=0;e<3;e++)for(let k=0;k<8;k++){const s=[k&1?1:-1,k&2?1:-1,k&4?1:-1],q=H.map((v,i)=>s[i]*(i===e?v:v-B)),n=[0,0,0];n[e]=s[e];this.v(x+q[0],y+H[1]+q[1],z+q[2],n[0],n[1],n[2],c,ao*(s[1]<0?pie:1),md?q[L]+x*.7+z*1.3:(e===0?z+q[2]:x+q[0])/K,md?q[(L+1)%3]+q[(L+2)%3]+x*.37+y*.9+z*.61:(q[1]+H[1])/h)}
  const I=(e,k)=>k0+e*8+k;for(let e=0;e<3;e++){const a=1<<((e+1)%3),f=1<<((e+2)%3),o=1<<e;for(const s of[0,o])this.q(I(e,s),I(e,s|a),I(e,s|a|f),I(e,s|f));
   const e2=(e+1)%3,o2=1<<e2;for(const s of[0,o])for(const t of[0,o2]){this.q(I(e,s|t),I(e,s|t|f),I(e2,s|t|f),I(e2,s|t))}}
  for(let k=0;k<8;k++)this.i.push(I(0,k),I(1,k),I(2,k));return this}
 /* torno: perfil=[[radio,altura,color?,ao?],...]; f(ángulo,altura) multiplica el radio */
 torno(x,y,z,perfil,seg,c,{f=null,a0=0,a1=TAU}={}){const S=[];for(let j=0;j<perfil.length-1;j++){const a=perfil[j],b=perfil[j+1],l=hip(b[0]-a[0],b[1]-a[1])||1;S.push([(b[1]-a[1])/l,-(b[0]-a[0])/l])}
  const nn=(j,k)=>{const o=S[k];if(!o)return S[j];return o[0]*S[j][0]+o[1]*S[j][1]>.72?[(o[0]+S[j][0]),(o[1]+S[j][1])]:S[j]};
  for(let j=0;j<S.length;j++){const A=perfil[j],B=perfil[j+1],na=nn(j,j-1),nb=nn(j,j+1);let pa=-1;
   for(let s=0;s<=seg;s++){const t=a0+(a1-a0)*s/seg,cs=Math.cos(t),sn=Math.sin(t);const pt=(P,n)=>{let k=1,dk=0;if(f){k=f(t,P[1]);dk=(f(t+.01,P[1])-f(t-.01,P[1]))/.02}const r=P[0]*k,l=hip(n[0],n[1])||1,nr=n[0]/l,ny=n[1]/l,tx=-sn*k+cs*dk,tz=cs*k+sn*dk,q=hip(tx,tz)||1;/* normal horizontal perpendicular a la tangente */return this.v(x+r*cs,y+P[1],z+r*sn,tz/q*nr,ny,-tx/q*nr,P[2]||c,P[3]??1,s/seg*(this.uv||1),P[1])};
    const i=pt(A,na),k=pt(B,nb);if(pa>=0)this.q(pa,pa+1,k,i);pa=i}}return this}
 /* tubo a lo largo de un camino */
 tubo(pts,r,seg,c,{tapa=true,ao=null,f=null}={}){const n=pts.length,R=typeof r==='function'?r:()=>r,C=typeof c==='function'?c:()=>c;let ref=[0,1,0],prev=-1,La=0;const k0=this.p.length/3,md=this.mat[3]===PAT.madera,co=this.mat[3]===PAT.corteza?Math.max(1,Math.round(R(0)*11)):0;
  for(let i=0;i<n;i++){const t=vnor(vres(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]));if(i===0&&Math.abs(vdot(t,ref))>.9)ref=[1,0,0];const x=vnor(vcru(ref,t)),y=vcru(t,x);ref=y;const rr=R(i/(n-1)),cc=C(i/(n-1)),b=this.p.length/3;
   for(let s=0;s<=seg;s++){const a=s/seg*TAU,d=vsum(vesc(x,Math.cos(a)),vesc(y,Math.sin(a)));let q=d,k=1;if(f){/* corte que no es redondo: troncos con nervios */const u=i/(n-1);k=f(a,u);const e=(f(a+.02,u)-f(a-.02,u))/.04;q=vnor(vsum(vesc(d,k),vesc(vsum(vesc(x,-Math.sin(a)),vesc(y,Math.cos(a))),-e)))}const p=vsum(pts[i],vesc(d,rr*k));this.v(p[0],p[1],p[2],q[0],q[1],q[2],cc,ao?ao(i/(n-1)):1,md?La:co?s/seg*co:s/seg,md?s/seg*Math.max(.12,rr*6):co?La*1.1:i/(n-1)*4)}if(i<n-1)La+=vdis(pts[i],pts[i+1]);
   if(prev>=0)for(let s=0;s<seg;s++)this.q(prev+s,prev+s+1,b+s+1,b+s);prev=b}
  if(tapa)for(const [i,b] of[[0,k0],[n-1,prev]]){const t=vnor(vres(pts[i],pts[i?i-1:1])),m=this.v(...pts[i],...t,C(i?1:0));for(let s=0;s<seg;s++)this.i.push(m,b+s,b+s+1)}return this}
 /* superficie paramétrica: f(u,v) da un punto */
 hoja(nu,nv,f,c,{uu=1,vv=1,ao=null}={}){const P=[],C=typeof c==='function'?c:()=>c,b=this.p.length/3,W=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=P[j*W+Math.max(0,i-1)],d=P[j*W+Math.min(nu,i+1)],e=P[Math.max(0,j-1)*W+i],g=P[Math.min(nv,j+1)*W+i],n=vnor(vcru(vres(d,a),vres(g,e))),p=P[j*W+i];this.v(p[0],p[1],p[2],n[0],n[1],n[2],C(i/nu,j/nv,p,n),ao?ao(i/nu,j/nv,p,n):1,i/nu*uu,j/nv*vv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*W+i;this.q(a,a+1,a+W+1,a+W)}return this}
 bola(x,y,z,r,c,{n=10,f=null,sx=1,sy=1,sz=1,ao=null}={}){return this.hoja(n*2,n,(u,v)=>{const a=u*TAU,b=v*Math.PI,d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)],k=r*(f?f(d):1);return[x+d[0]*k*sx,y+d[1]*k*sy,z+d[2]*k*sz]},c,{ao})}
 roca(x,y,z,r,sem,c,{sy=.7,n=10,k=.40}={}){/* catorce planos al azar cortan una esfera; la suma suave redondea las aristas */const q=azar(Math.abs(sem*97|0)+13),P=Array.from({length:14},()=>{const u=q()*2-1,a=q()*TAU,w=Math.sqrt(1-u*u),h=1/(.62+.36*q());return[w*Math.cos(a)*h,u*h,w*Math.sin(a)*h]});return this.bola(x,y,z,r,c,{n,sy,sx:1+.25*Math.sin(sem*3),sz:1+.25*Math.cos(sem*5),f:d=>{let s=.35;for(const p of P){const e=d[0]*p[0]+d[1]*p[1]+d[2]*p[2];if(e>.2){const g=e*e*e*e;s+=g*g*g*g}}return 1.05*Math.pow(s,-1/16)*(1-k*.22+k*.44*fbm(d[0]*1.9+sem*9,d[1]*1.9+sem*5,d[2]*1.9+sem*3,3))},ao:(u,v,p)=>clamp(.45+(p[1]-y+r*.5)/r*.7,.4,1)})}
 /* terreno por altura: h(x,z), color(x,z,altura,pendiente). cen:[x,z,ancho] junta las celdas cerca de ese punto y las abre a lo lejos */
 terreno(x0,z0,x1,z1,nx,nz,h,c,{ao=null,cen=null}={}){const b=this.p.length/3,W=nx+1,eje=(p,q,n,o)=>{const w=cen?cen[2]:0,s0=w&&Math.asinh((p-o)/w),s1=w&&Math.asinh((q-o)/w);return Array.from({length:n+1},(_,i)=>i===n?q:i&&w?o+w*Math.sinh(s0+(s1-s0)*i/n):p+(q-p)*i/n)},X=eje(x0,x1,nx,cen?.[0]),Z=eje(z0,z1,nz,cen?.[1]);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X[i],z=Z[j],y=h(x,z),e=cen?Math.max(.30,(X[Math.min(nx,i+1)]-X[Math.max(0,i-1)])*.25):.35,n=vnor([h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)]);const m=this.mat,k=c(x,z,y,n[1]);if(k.pat!==undefined){this.mat=[m[0],k.brillo??25,0,PAT[k.pat]];this.v(x,y,z,...n,k.c,ao?ao(x,z,y):1,k.h||0,k.r||0);this.mat=m}else this.v(x,y,z,...n,k,ao?ao(x,z,y):1)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=b+j*W+i;this.q(a,a+1,a+W+1,a+W)}return this}
 /* placa: polígono plano (x,y) con espesor en z */
 placa(pol,z0,z1,c,c2=c){const T=triangula(pol),n=pol.length;for(const [z,s] of[[z0,-1],[z1,1]]){const b=this.p.length/3;for(const p of pol)this.v(p[0],p[1],z,0,0,s,c,1,p[0],p[1]);for(const t of T)this.i.push(b+t)}
  for(let i=0;i<n;i++){const a=pol[i],d=pol[(i+1)%n],l=hip(d[0]-a[0],d[1]-a[1])||1,x=(d[1]-a[1])/l,y=-(d[0]-a[0])/l;const k=[[a,z0],[d,z0],[d,z1],[a,z1]].map(([p,z])=>this.v(p[0],p[1],z,x,y,0,c2));this.q(...k)}return this}
 /* agrega otra malla ya hecha */
 une(o,T){const b=this.p.length/3,A=this.T;if(T)this.T=A?M.por(A,T):T;for(let i=0,n=o.p.length/3;i<n;i++){this.mat=[o.m[i*4],o.m[i*4+1],o.m[i*4+2],o.m[i*4+3]];this.v(o.p[i*3],o.p[i*3+1],o.p[i*3+2],o.n[i*3],o.n[i*3+1],o.n[i*3+2],[o.c[i*4],o.c[i*4+1],o.c[i*4+2]],o.c[i*4+3]/255,o.u[i*2],o.u[i*2+1])}this.T=A;for(const k of o.i)this.i.push(k+b);return this}
}
/* recorte de orejas: suficiente para frontones, volutas y emblemas */
function triangula(p){const n=p.length,V=[...Array(n).keys()],o=[];let ar=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}if(ar<0)V.reverse();const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=n*n;
 while(V.length>3&&g-->0){for(let i=0;i<V.length;i++){const a=V[(i+V.length-1)%V.length],b=V[i],c=V[(i+1)%V.length];if(cr(p[a],p[b],p[c])<=1e-9)continue;let ok=true;for(const k of V)if(k!==a&&k!==b&&k!==c&&cr(p[a],p[b],p[k])>=0&&cr(p[b],p[c],p[k])>=0&&cr(p[c],p[a],p[k])>=0){ok=false;break}if(ok){o.push(a,b,c);V.splice(i,1);break}}}
 if(V.length===3)o.push(...V);return o}

/* ---- escultura: de una distancia con signo a una malla (redes de superficie) ---- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}, smax=(a,b,k)=>-smin(-a,-b,k);
const dElip=(x,y,z,a,b,c)=>{const p=x/a,q=y/b,r=z/c,k0=Math.sqrt(p*p+q*q+r*r),u=x/(a*a),v=y/(b*b),w=z/(c*c),k1=Math.sqrt(u*u+v*v+w*w);return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1};
const dCaps=(x,y,z,a,b,ra,rb=ra)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));const dx=px-bx*h,dy=py-by*h,dz=pz-bz*h;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(ra+(rb-ra)*h)};
const dCaja=(x,y,z,a,b,c,r)=>{const p=Math.abs(x)-a+r,q=Math.abs(y)-b+r,s=Math.abs(z)-c+r;const u=p>0?p:0,v=q>0?q:0,w=s>0?s:0,m=Math.max(p,q,s);return Math.sqrt(u*u+v*v+w*w)+(m<0?m:0)-r};
/* f(x,y,z) → distancia. Devuelve posiciones, normales, oclusión, filo e índices */
function esculpe(f,min,max,cel,{e=cel*.9,oc=[.05,.13],fino=0}={}){const nx=Math.ceil((max[0]-min[0])/cel)+1,ny=Math.ceil((max[1]-min[1])/cel)+1,nz=Math.ceil((max[2]-min[2])/cel)+1,D=new Float32Array(nx*ny*nz);
 const pinta=(i,j,k,B)=>{const h=(B-1)/2,d=f(min[0]+(i+h)*cel,min[1]+(j+h)*cel,min[2]+(k+h)*cel),i1=Math.min(i+B,nx),j1=Math.min(j+B,ny),k1=Math.min(k+B,nz);
  if(Math.abs(d)>B*cel*1.28)for(let c=k;c<k1;c++)for(let b=j;b<j1;b++)D.fill(d,(c*ny+b)*nx+i,(c*ny+b)*nx+i1);
  else if(B===6){for(let c=k;c<k1;c+=3)for(let b=j;b<j1;b+=3)for(let a=i;a<i1;a+=3)pinta(a,b,c,3)}
  else for(let c=k;c<k1;c++)for(let b=j;b<j1;b++)for(let a=i;a<i1;a++)D[(c*ny+b)*nx+a]=a===i+1&&b===j+1&&c===k+1?d:f(min[0]+a*cel,min[1]+b*cel,min[2]+c*cel)};
 for(let k=0;k<nz;k+=6)for(let j=0;j<ny;j+=6)for(let i=0;i<nx;i+=6)pinta(i,j,k,6); const V=new Int32Array(nx*ny*nz).fill(-1),p=[],id=[],NG=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],g=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=(k*ny+j)*nx+i;let m=0;for(let q=0;q<8;q++){const v=D[o+(q&1)+((q>>1&1)+(q>>2)*ny)*nx];g[q]=v;if(v<0)m|=1<<q}if(m===0||m===255)continue;
  let x=0,y=0,z=0,n=0;for(const [a,b] of E){const u=g[a],w=g[b];if(u<0===w<0)continue;const t=u/(u-w);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
  x/=n;y/=n;z/=n;const L=(a,b,c,d,s,t)=>(a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t,gx=L(g[1]-g[0],g[3]-g[2],g[5]-g[4],g[7]-g[6],y,z),gy=L(g[2]-g[0],g[3]-g[1],g[6]-g[4],g[7]-g[5],x,z),gz=L(g[4]-g[0],g[5]-g[1],g[6]-g[2],g[7]-g[3],x,y),gl_=Math.sqrt(gx*gx+gy*gy+gz*gz)||1;NG.push(gx/gl_,gy/gl_,gz/gl_);
  V[o]=p.length/3;p.push(min[0]+(i+x)*cel,min[1]+(j+y)*cel,min[2]+(k+z)*cel)}
 const X=1,Y=nx,Z=nx*ny;for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=(k*ny+j)*nx+i,s=D[o]<0;/* el primer plano de la rejilla también cierra: si no, quedan hoyos en las telas que la rozan */
  if(j&&k&&s!==D[o+X]<0)id.push([V[o],V[o-Y],V[o-Y-Z],V[o-Z],0,s]);if(i&&k&&s!==D[o+Y]<0)id.push([V[o],V[o-X],V[o-X-Z],V[o-Z],1,s]);if(i&&j&&s!==D[o+Z]<0)id.push([V[o],V[o-X],V[o-X-Y],V[o-Y],2,s])}
 const N=[],ao=[],fi=[],I=[],C=[];for(const q of id){if(q[0]<0||q[1]<0||q[2]<0||q[3]<0)continue;I.push(q[0],q[1],q[2],q[0],q[2],q[3]);C.push(q)}
 for(let i=0;i<p.length;i+=3){let x=p[i],y=p[i+1],z=p[i+2],n=[NG[i],NG[i+1],NG[i+2]];
  /* de cerca, el punto se lleva a la superficie exacta y la normal se mide en la fórmula, no en la rejilla */
  if(fino){const q=clamp(f(x,y,z),-cel*.55,cel*.55);x-=n[0]*q;y-=n[1]*q;z-=n[2]*q;p[i]=x;p[i+1]=y;p[i+2]=z;const h=fino,a=f(x+h,y-h,z-h),b=f(x-h,y-h,z+h),c=f(x-h,y+h,z-h),d=f(x+h,y+h,z+h),gx=a-b-c+d,gy=c+d-a-b,gz=b+d-a-c,l=Math.sqrt(gx*gx+gy*gy+gz*gz);if(l>1e-9)n=[gx/l,gy/l,gz/l]}
  N.push(n[0],n[1],n[2])}
 /* en un borde muy delgado la fórmula puede apuntar al revés: ahí manda la cara, que siempre mira hacia afuera */
 const G=new Float32Array(p.length);for(const q of C){const a=q[0]*3,b=q[1]*3,c=q[2]*3,d=q[3]*3,ux=p[c]-p[a],uy=p[c+1]-p[a+1],uz=p[c+2]-p[a+2],vx=p[d]-p[b],vy=p[d+1]-p[b+1],vz=p[d+2]-p[b+2],w=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],s=q[5]===(q[4]!==1)?1:-1;for(const v of[a,b,c,d]){G[v]+=w[0]*s;G[v+1]+=w[1]*s;G[v+2]+=w[2]*s}}
 for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2],n=[N[i],N[i+1],N[i+2]],l=Math.sqrt(G[i]*G[i]+G[i+1]*G[i+1]+G[i+2]*G[i+2]);if(l>1e-12&&(n[0]*G[i]+n[1]*G[i+1]+n[2]*G[i+2])/l<.35){N[i]=n[0]=G[i]/l;N[i+1]=n[1]=G[i+1]/l;N[i+2]=n[2]=G[i+2]/l}
  const s=t=>f(x+n[0]*t,y+n[1]*t,z+n[2]*t),u=s(oc[0]),w=s(oc[1]),q=s(e)+s(-e);ao.push(clamp(.30+.35*clamp(u/oc[0])+.35*clamp(w/oc[1])));fi.push(clamp(.5+q/e*.75))}
 return{p,n:N,ao,fi,i:I}}
/* guarda una escultura como malla de mundo, de un color o por función */
Malla.prototype.escultura=function(f,min,max,cel,c,o){const s=esculpe(f,min,max,cel,o),b=this.p.length/3,C=typeof c==='function'?c:()=>c;for(let i=0;i<s.ao.length;i++){const k=i*3,x=s.p[k],y=s.p[k+1],z=s.p[k+2];this.v(x,y,z,s.n[k],s.n[k+1],s.n[k+2],tono(C(x,y,z,s.fi[i]),.7+.5*s.fi[i]),s.ao[i])}for(const q of s.i)this.i.push(q+b);return this};
