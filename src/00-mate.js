/* ============ MATE: matemática pura. Este bloque también corre en los hilos que esculpen figuras ============ */
const TAU=Math.PI*2;
/* largo de un vector; mucho más rápido que Math.hypot */
const hip=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,k)=>a+(b-a)*k;
const suave=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const cerca=(a,b,vel,dt)=>lerp(a,b,1-Math.exp(-vel*dt));            // acercamiento independiente de los cuadros
const FACIL={sale:t=>1-(1-t)**3,entra:t=>t*t*t,ambos:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,lin:t=>t,rebota:t=>{const c=1.70158;return 1+(c+1)*(t-1)**3+c*(t-1)**2}};
const mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* azar con semilla: los paisajes salen iguales cada vez */
const azar=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* --- vectores y matrices (columnas, como en WebGL) --- */
const vsum=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vres=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vesc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vcru=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vlen=a=>hip(a[0],a[1],a[2]),vnor=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},vmez=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const vdis=(a,b)=>hip(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const vcerca=(a,b,vel,dt)=>vmez(a,b,1-Math.exp(-vel*dt));
const M={
 id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 por(a,b){const o=new Array(16);for(let c=0;c<16;c+=4)for(let r=0;r<4;r++)o[c+r]=a[r]*b[c]+a[4+r]*b[c+1]+a[8+r]*b[c+2]+a[12+r]*b[c+3];return o},
 cad:(...m)=>m.reduce((a,b)=>M.por(a,b)),
 tras:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
 esc:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 rx(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
 ry(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 rz(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 /* lugar: posición, giro en y, escala */
 pon:(x,y,z,g=0,e=1)=>{const c=Math.cos(g)*e,s=Math.sin(g)*e;return[c,0,-s,0,0,e,0,0,s,0,c,0,x,y,z,1]},
 base:(x,y,z,o)=>[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,o[0],o[1],o[2],1],
 persp(f,a,n,l){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(l+n)/(n-l),-1,0,0,2*l*n/(n-l),0]},
 orto(l,r,b,t,n,f){return[2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]},
 mira(e,c,u=[0,1,0]){const z=vnor(vres(e,c)),x=vnor(vcru(u,z)),y=vcru(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-vdot(x,e),-vdot(y,e),-vdot(z,e),1]},
 punto:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
 inv(m){const o=[],[a,b,c,d,e,f,g,h,i,j,k,l,q,n,p,r]=m,s0=a*f-b*e,s1=a*g-c*e,s2=a*h-d*e,s3=b*g-c*f,s4=b*h-d*f,s5=c*h-d*g,c5=k*r-l*p,c4=j*r-l*n,c3=j*p-k*n,c2=i*r-l*q,c1=i*p-k*q,c0=i*n-j*q;
  const D=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
  o[0]=(f*c5-g*c4+h*c3)*D;o[1]=(-b*c5+c*c4-d*c3)*D;o[2]=(n*s5-p*s4+r*s3)*D;o[3]=(-j*s5+k*s4-l*s3)*D;
  o[4]=(-e*c5+g*c2-h*c1)*D;o[5]=(a*c5-c*c2+d*c1)*D;o[6]=(-q*s5+p*s2-r*s1)*D;o[7]=(i*s5-k*s2+l*s1)*D;
  o[8]=(e*c4-f*c2+h*c0)*D;o[9]=(-a*c4+b*c2-d*c0)*D;o[10]=(q*s4-n*s2+r*s0)*D;o[11]=(-i*s4+j*s2-l*s0)*D;
  o[12]=(-e*c3+f*c1-g*c0)*D;o[13]=(a*c3-b*c1+c*c0)*D;o[14]=(-q*s3+n*s1-p*s0)*D;o[15]=(i*s3-j*s1+k*s0)*D;return o}
};

