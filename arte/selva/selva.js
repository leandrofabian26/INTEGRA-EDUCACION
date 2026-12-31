/* Plantas, piedras y objetos de la selva, y los efectos y el suelo que se pintan con pincel. */
const FRONDA = `
void fronda(vec3 p,vec3 o,float ang,float sube,float largo,float ancho,float cae,float dientes,vec3 c1,vec3 c2){
  vec3 q=p-o;q.xz=rot(ang)*q.xz;float t=clamp(q.x/largo,0.,1.),z=abs(q.z);
  float an=ancho*pow(max(sin(PI*(pow(t,.62)*.96+.03)),0.),.85)+.006;
  if(dientes>.1){float k=abs(fract((q.x-z*.8)*dientes)-.5)*2.;an*=.5+.5*smoothstep(.0,.4,k);an+=.012;}
  q.y-=sube*q.x-cae*q.x*q.x-z*.5;
  float d=max(max(z-an,abs(q.y)-.018),max(-q.x,q.x-largo));
  vec3 c=mix(c1,c2,.25+.75*t);c=mix(c*.72,c,smoothstep(0.,.07,z));c=mix(c,c2*1.35,borde(z-.018,.008)*.8);c*=.9+.2*abs(fract((q.x-z*.8)*max(dientes,9.))-.5)*2.;
  una(d*.5,c,.004,HOJA);
}`;

export const plantas = [
{ id: "ceiba", mundo: 50, vista: [-2.35, 2.35, -0.75, 4.6], giro: 0, paso: ".6", contorno: 0.35, glsl: `
const vec4 K[9]=vec4[9](vec4(0.,3.15,0.,1.),vec4(-1.15,2.65,.1,.78),vec4(1.15,2.7,.0,.8),vec4(-.55,3.55,-.2,.72),vec4(.65,3.6,-.1,.7),vec4(.0,2.6,.75,.75),vec4(-1.6,2.3,.2,.45),vec4(1.62,2.28,.25,.45),vec4(.1,3.95,-.1,.5));
float copa(vec3 p){float d=1e3;for(int i=0;i<9;i++){vec3 q=p-K[i].xyz;q.y*=1.28;d=min(d,length(q)-K[i].w);}return d*.8;}
void figura(vec3 p){
  float a=atan(p.z,p.x),raiz=exp(-max(p.y,0.)*2.6),r=.23+.05*sin(a*5.+p.y)+raiz*(.34+.3*cos(a*5.+.6));
  una(max((length(p.xz-vec2(.06*sin(p.y*1.5),0.))-r)*.6,max(p.y-2.5,-.03-p.y)),mix(#6b4a35,#a98764,ruido(vec3(a*3.,p.y*1.4,1.)*2.)),.02,MATE);
  C=mix(C,#6fae3e,smoothstep(.5,.7,ruido(p*4.))*smoothstep(1.1,.2,p.y));
  una(cap(p,vec3(0.,1.6,0.),vec3(-.9,2.4,.15),.16,.07),#8a6a4c,.1,MATE);una(cap(p,vec3(0.,1.7,0.),vec3(.95,2.45,.1),.16,.07),#8a6a4c,.1,MATE);
  float d=copa(p);una(d+.05+.09*ruido(p*7.),mix(#0d4a35,#1c7a40,ruido(p*5.)),.02,vec4(.95,0.,0.,.5));
  if(d<.4){const float S=.205;vec3 b=floor(p/S-.5);for(int i=0;i<8;i++){vec3 c=b+vec3(i&1,(i>>1)&1,i>>2);float n=az3(c+.37),m=az3(c+9.1),k=az3(c+4.7);vec3 e=(c+.5+(vec3(n,m,k)-.5)*.7)*S;float dc=copa(e);
    if(dc<.08&&dc>-.13){vec3 q=p-e;q.xz=rot(n*6.28)*q.xz;q.xy=rot(.5+m*.6)*q.xy;q.y+=abs(q.z)*.3;vec3 co=mix(#13693a,#4fb33f,smoothstep(1.9,4.2,e.y+n*.9));co=mix(co,#b4e04c,smoothstep(.72,1.,m)*.75);una(eli(q,vec3(0.),vec3(.2,.032,.12))*.8,co,.004,HOJA);}}}
  for(int i=0;i<4;i++){float g=float(i)*1.9+.5;vec3 o=vec3(cos(g)*1.25,2.25+.1*float(i),abs(sin(g))*.75);una(cap(p,o,o+vec3(.04*sin(p.y*6.),-.75-.2*float(i&1),.05),.022,.014),#3f8a3a,.01,HOJA);}
}` },
{ id: "moriche", mundo: 50, vista: [-2.1, 2.1, -0.65, 4.6], giro: 0, paso: ".55", contorno: 0.35, glsl: `${FRONDA}
void figura(vec3 p){
  vec3 q=p;q.x-=.16*sin(p.y*.9);float r=.2-.02*p.y+.16*exp(-max(p.y,0.)*4.)+.018*abs(sin(p.y*11.));una(max(length(q.xz)-r,max(p.y-3.05,-.03-p.y))*.7,mix(#7d5a3c,#b98f63,smoothstep(.2,.9,abs(sin(p.y*11.)))),.02,MATE);
  vec3 o=vec3(.16*sin(2.75),3.05,0.);
  for(int i=0;i<8;i++){float a=float(i)/8.*TAU+.2;fronda(p,o,a,.1,1.75,.36,.5,5.5,#0f6238,#3fa03f);}
  for(int i=0;i<7;i++){float a=float(i)/7.*TAU+.55;fronda(p,o+vec3(0.,.08,0.),a,.75,1.6,.32,.62,5.5,#1c7f41,#7fc744);}
  for(int i=0;i<3;i++){float a=float(i)*2.+.9;fronda(p,o+vec3(0.,.12,0.),a,1.7,1.05,.24,1.,6.,#2f9a45,#b2df55);}
  for(int i=0;i<9;i++){float n=az(float(i)+1.),m=az(float(i)+7.);una(esf(p,o+vec3((n-.5)*.62,-.28-.3*m,.26+.1*n),.11),mix(#c23a1e,#f0862c,m),.01,LISO);}
}` },
{ id: "platanillo", mundo: 44, vista: [-1.5, 1.5, -0.55, 2.5], giro: 0, paso: ".55", contorno: 0.4, glsl: `${FRONDA}
void figura(vec3 p){
  for(int i=0;i<6;i++){float a=float(i)/6.*TAU+.35;fronda(p,vec3(0.,.02,0.),a,2.1+.5*float(i&1),1.15,.3,.95,0.,#147240,#6cc548);}
  una(cap(p,vec3(0.,0.,0.),vec3(.05,2.05,.12),.05,.035),#c9382a,.02,LISO);
  for(int i=0;i<6;i++){float s=(i&1)==0?1.:-1.,y=.95+float(i)*.2;una(cap(p,vec3(.03,y,.1),vec3(.03+s*(.42-.045*float(i)),y+.2,.16),.095-.008*float(i),.012),#ea3327,.02,LISO);}
  if(p.y>.9&&abs(p.x)>.05&&p.z>-.2&&C.r>.5&&C.g<.2){float s=abs(p.x);pinta(smoothstep(.17,.34,s),#ffc62e);}
}` },
{ id: "helecho", mundo: 40, vista: [-1.3, 1.3, -0.65, 1.35], giro: 0, paso: ".55", contorno: 0.4, glsl: `${FRONDA}
void figura(vec3 p){
  for(int i=0;i<9;i++){float a=float(i)/9.*TAU+.2;fronda(p,vec3(0.,.02,0.),a,1.05,1.12,.27,.95,7.,#0f6a3f,#54b545);}
  for(int i=0;i<5;i++){float a=float(i)/5.*TAU+.6;fronda(p,vec3(0.,.05,0.),a,1.9,.72,.2,1.9,8.,#268c44,#a4dd52);}
}` },
{ id: "roca", mundo: 40, vista: [-1.25, 1.25, -0.6, 1.25], giro: 0.3, contorno: 0.45, glsl: `
void piedra(vec3 p,vec3 c,vec3 r,float g){vec3 q=p-c;q.xz=rot(g)*q.xz;q.xy=rot(g*.3)*q.xy;float d=caja(q,r,min(r.x,r.y)*.6)+.12*(ruido(q*2.6+g)-.5)+.03*(ruido(q*9.)-.5);una(d*.8,mix(#6d7486,#a9afbd,ruido(q*3.+g*5.)),.03,MATE);}
void figura(vec3 p){
  piedra(p,vec3(-.15,.38,-.05),vec3(.62,.44,.46),.3);piedra(p,vec3(.62,.2,.22),vec3(.32,.25,.3),1.1);piedra(p,vec3(-.72,.13,.34),vec3(.2,.16,.2),2.2);
  float m=smoothstep(.42,.62,ruido(p*3.1+2.)*.75+.42*smoothstep(.25,.85,p.y));D-=m*.05;C=mix(C,mix(#3c8a3a,#9ad24c,ruido(p*12.)),smoothstep(.2,.7,m));M=mix(M,HOJA,m);
  for(int i=0;i<3;i++){float x=float(i)*.17;vec3 b=vec3(.2+x,.0,.56+.06*float(i&1));una(cap(p,b,b+vec3(.02,.2+.08*float(i&1),0.),.035,.03),#fff1d8,.01,PIEL);vec3 c=p-b-vec3(.02,.22+.08*float(i&1),0.);una(max(eli(c,vec3(0.),vec3(.13,.11,.13)),-c.y-.02),#3fd8e8,.01,vec4(.2,.35,0.,.4));}
}` },
{ id: "flor", mundo: 38, vista: [-1.1, 1.1, -0.6, 1.45], giro: 0, paso: ".55", contorno: 0.4, glsl: `${FRONDA}
void petalos(vec3 p,vec3 o,float e,float g){vec3 q=(p-o)/e;q.yz=rot(.8)*q.yz;for(int i=0;i<6;i++){vec3 u=q;u.xz=rot(float(i)/6.*TAU+g)*u.xz;u.y-=u.x*.5-u.x*u.x*.7;float t=u.x/.46;una(eli(u,vec3(.24,0.,0.),vec3(.25,.035,.125))*e*.8,mix(#ffd0ea,#ff4f9d,smoothstep(.1,.9,t)),.006,PIEL);}una(eli(q,vec3(0.,.06,0.),vec3(.1,.09,.1))*e,#ffc928,.01,LISO);}
void figura(vec3 p){
  for(int i=0;i<7;i++){float a=float(i)/7.*TAU+.3;fronda(p,vec3(0.,.02,0.),a,.75,.88,.22,.75,0.,#126b42,#4fae45);}
  una(cap(p,vec3(0.),vec3(-.28,.75,.1),.035,.03),#3c8a3a,.02,HOJA);una(cap(p,vec3(0.),vec3(.34,.55,.25),.035,.03),#3c8a3a,.02,HOJA);una(cap(p,vec3(0.),vec3(.12,1.05,-.1),.035,.03),#3c8a3a,.02,HOJA);
  petalos(p,vec3(-.28,.77,.12),.95,.2);petalos(p,vec3(.34,.57,.27),.8,.5);petalos(p,vec3(.12,1.07,-.08),.72,.0);
}` },
{ id: "tronco", mundo: 40, vista: [-1.45, 1.45, -0.6, 1.1], giro: 0.25, contorno: 0.45, glsl: `
void figura(vec3 p){
  vec3 q=p-vec3(0.,.33,0.);float a=atan(q.y,q.z),r=length(q.yz);float d=max(r-.34-.03*sin(a*9.)-.03*ruido(vec3(q.x*2.,a*3.,1.)),abs(q.x)-1.12);d=max(d,-max(r-.23,1.-q.x));
  una(d*.7,mix(#573a28,#9a7048,ruido(vec3(q.x*2.,a*7.,2.))),.02,MATE);if(q.x>1.08)C=mix(#d9b078,#a9774a,smoothstep(.3,.7,abs(fract(r*16.)-.5)*2.));if(r<.25&&q.x<1.1)C=#2a1a14;
  float m=smoothstep(.45,.62,ruido(p*3.3+7.)*.7+.4*smoothstep(.35,.7,p.y));D-=m*.045;C=mix(C,mix(#3f8f3a,#9fd650,ruido(p*13.)),smoothstep(.2,.7,m));M=mix(M,HOJA,m);
  for(int i=0;i<4;i++){float x=-.75+.36*float(i)+.1*az(float(i));vec3 b=vec3(x,.55+.05*az(float(i)+3.),.2);una(cap(p,b,b+vec3(0.,.2,.05),.04,.035),#fff1d8,.01,PIEL);vec3 c=p-b-vec3(0.,.21,.05);float e=.13+.05*az(float(i)+9.);una(max(eli(c,vec3(0.),vec3(e,e*.8,e)),-c.y-.02),#ef4a34,.01,LISO);
    if(c.y>-.01&&length(c)<e+.01){vec3 n=normalize(c);pinta(smoothstep(.62,.7,ruido(n*3.2+float(i)*3.)),#fff7e6);}}
}` },
];

export const objetos = [
{ id: "llave", cuadros: 6, mundo: 13, vista: [-1.1, 1.1, -1.1, 1.1], giro: 0, alto: 0.15, contorno: 0.8, glsl: `
void figura(vec3 p){
  p.xy=rot(.6)*p.xy;p.yz=rot(uT*PI)*p.yz;const vec4 V=vec4(.12,.45,0.,.3);
  float r=length(vec2(length(p.xy-vec2(-.45,0.))-.28,p.z))-.12;una(r,#38c8ff,.02,V);una(cap(p,vec3(-.1,0.,0.),vec3(.8,0.,0.),.105,.095),#38c8ff,.03,V);
  una(caja(p-vec3(.68,-.2,0.),vec3(.08,.19,.08),.04),#38c8ff,.03,V);una(caja(p-vec3(.42,-.16,0.),vec3(.07,.14,.08),.04),#38c8ff,.03,V);una(esf(p,vec3(-.45,0.,0.),.1),#ffffff,.01,LUZ);
}` },
{ id: "escudo", cuadros: 1, mundo: 19, vista: [-1.05, 1.05, -1.15, 1.1], giro: 0.35, alto: 0.1, contorno: 0.8, glsl: `
float esc(vec2 p,float e){p.x=abs(p.x);p/=e;float d=max(p.x-.72+.16*max(0.,p.y-.3)*0.,p.y-.62-.12*cos(p.x*4.2)*.6);d=max(d,dot(p-vec2(.72,.05),normalize(vec2(1.,-.62)))+.0);d=max(d,length(p-vec2(-.55,.35))-1.42);return d*e;}
void figura(vec3 p){
  float d=esc(p.xy,1.);una(length(max(vec2(d+.08,abs(p.z)-.1),0.))-.08,#ffc52e,.004,vec4(.22,0.,.8,0.));
  float e=esc(p.xy,.78);una(length(max(vec2(e+.06,abs(p.z)-.17),0.))-.06,mix(#0f7fe0,#46d6ff,smoothstep(-.6,.6,p.y)),.004,vec4(.15,.25,0.,.1));
  una(min(cap(p,vec3(-.28,.02,.22),vec3(-.07,-.22,.22),.085,.085),cap(p,vec3(-.07,-.22,.22),vec3(.34,.3,.22),.085,.085)),#ffffff,.01,vec4(.3,.3,0.,0.));
}` },
{ id: "bala", cuadros: 1, mundo: 12, vista: [-1.1, 1.1, -1.1, 1.1], giro: 0, alto: 0, contorno: 0.7, glsl: `
void figura(vec3 p){for(int i=0;i<3;i++){vec3 q=p;q.xy=rot(float(i)*PI/3.+.5)*q.xy;una(cap(q,vec3(-.72,0.,0.),vec3(.72,0.,0.),.2,.2),#ffc31f,.12,vec4(.15,.4,0.,.4));}una(esf(p,vec3(0.),.3),#fff2b0,.1,LUZ);}` },
{ id: "humo", cuadros: 5, mundo: 23, vista: [-2, 2, -2, 2], giro: 0, alto: 0.3, contorno: false, glsl: `
void figura(vec3 p){
  float t=.08+uT*1.12,e=1.-smoothstep(.35,1.05,t);const vec4 V=vec4(.9,.12,0.,.6);
  for(int i=0;i<11;i++){float n=az(float(i)+.5),m=az(float(i)+4.2),y=1.-2.*(float(i)+.5)/11.,r=sqrt(1.-y*y),g=float(i)*2.4;vec3 d=vec3(cos(g)*r,y,sin(g)*r);
    una(esf(p,d*(.35+1.05*sqrt(t))*(.8+.3*n),(.34+.26*m)*e*(1.-.1*t)+.0),mix(#ffffff,#b9c8ff,m),.16*e+.001,V);}
  if(uT<.3)una(esf(p,vec3(0.),.75-uT),#fff0a0,.1,LUZ);
  for(int i=0;i<12;i++){float n=az(float(i)+21.);float y=1.-2.*(float(i)+.5)/12.,r=sqrt(1.-y*y),g=float(i)*2.4+1.;vec3 d=vec3(cos(g)*r,y,sin(g)*r);vec3 q=p-d*(.5+1.25*sqrt(t))*(.85+.25*n);q.xy=rot(n*6.+t*3.)*q.xy;q.xz=rot(n*4.)*q.xz;
    una(caja(q,vec3((.08+.05*n)*(1.-.75*t)),.01),(i%3)==0?#ffd23f:(i%3)==1?#4fe0ff:#ff6fb5,.001,vec4(.4,.6,0.,0.));}
}` },
];

/* ---------- pintado con pincel ---------- */
const lienzo = (w, h, pintar) => { const c = new OffscreenCanvas(w, h); pintar(c.getContext("2d")); return c; };
const halo = (c, x, y, r, dentro, fuera) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, dentro); g.addColorStop(1, fuera); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const azarDe = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* Devuelve {id, mundo, imagen, ancla} con el ancla en el centro. `n`: puntos de imagen por punto del mundo. */
export function pintados(n) {
  const lista = [];
  const poner = (id, lado, alto, pintar) => lista.push({ id, imagen: lienzo(Math.ceil(lado * n), Math.ceil(alto * n), (c) => { c.scale(n, n); pintar(c); }), ancla: [lado * n / 2, alto * n / 2] });
  poner("sombra", 64, 28, (c) => { c.save(); c.scale(1, 28 / 64); halo(c, 32, 32, 32, "rgb(4 24 30 / 0.62)", "rgb(4 24 30 / 0)"); c.restore(); });
  poner("brillo", 56, 56, (c) => { halo(c, 28, 28, 28, "rgb(255 222 90 / 0.75)", "rgb(255 170 30 / 0)"); });
  poner("brillo-azul", 40, 40, (c) => { halo(c, 20, 20, 20, "rgb(90 220 255 / 0.6)", "rgb(60 170 255 / 0)"); });
  // Anillo de fuego del cortafuegos: las llamas salen de un ruido que da la vuelta completa.
  const f0 = azarDe(5), tabla = Array.from({ length: 40 * 12 }, f0);
  const ruido = (a, r) => { const i = Math.floor(a), j = Math.floor(r), u = a - i, v = r - j, en = (x, y) => tabla[(((y % 12) + 12) % 12) * 40 + (((x % 40) + 40) % 40)], s = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (en(i, j) * (1 - s) + en(i + 1, j) * s) * (1 - q) + (en(i, j + 1) * (1 - s) + en(i + 1, j + 1) * s) * q; };
  poner("fuego", 170, 170, (c) => {
    const L = Math.ceil(170 * n), d = c.createImageData(L, L), m = L / 2;
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const r = Math.hypot(x - m, y - m) / m, a = (Math.atan2(y - m, x - m) / 6.28318 + 0.5) * 40;
      const lengua = ruido(a, r * 5) * 0.6 + ruido(a * 2, r * 9 + 3) * 0.4, k = (r - 0.6) / 0.4;           // 0 en la base, 1 en la punta
      let calor = k < 0 ? 1 + k * 5 : 1.25 - k * (1.1 + 1.3 * (1 - lengua));
      calor = Math.max(0, Math.min(1, calor));
      const i = (y * L + x) * 4, luz = Math.max(0, 1 - Math.abs(r - 0.7) / 0.3) * 0.35;
      d.data[i] = 255; d.data[i + 1] = 70 + 175 * calor ** 1.3; d.data[i + 2] = 10 + 150 * Math.max(0, calor - 0.75) * 3; d.data[i + 3] = 255 * Math.min(1, Math.max(calor > 0.22 ? Math.min(1, (calor - 0.22) * 5) : 0, luz * (r < 1 ? 1 : 0)));
    }
    c.putImageData(d, 0, 0);
  });
  // Claro de tierra con hojas secas: rompe la repetición del pasto.
  poner("tierra", 330, 190, (c) => {
    const f = azarDe(23);
    for (let i = 0; i < 90; i++) { const a = f() * 6.283, d = Math.sqrt(f()), r = 16 + f() * 26; c.save(); c.translate(165 + Math.cos(a) * d * 115, 95 + Math.sin(a) * d * 58); c.scale(1, 0.62); halo(c, 0, 0, r, ["rgb(112 84 54 / 0.42)", "rgb(94 72 50 / 0.42)", "rgb(134 102 64 / 0.36)"][i % 3], "rgb(100 76 50 / 0)"); c.restore(); }
    for (let i = 0; i < 26; i++) { const a = f() * 6.283, d = Math.sqrt(f()), x = 165 + Math.cos(a) * d * 120, y = 95 + Math.sin(a) * d * 60, r = 2 + f() * 3.5; c.fillStyle = "rgb(20 30 26 / 0.35)"; c.beginPath(); c.ellipse(x + 1, y + 1.5, r * 1.2, r * 0.8, 0, 0, 6.283); c.fill(); c.fillStyle = ["#a79a86", "#8b8172", "#c0b299"][i % 3]; c.beginPath(); c.ellipse(x, y, r * 1.1, r * 0.75, 0, 0, 6.283); c.fill(); c.fillStyle = "rgb(255 255 255 / 0.25)"; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.25, r * 0.5, r * 0.25, 0, 0, 6.283); c.fill(); }
    for (let i = 0; i < 20; i++) hojaSeca(c, 165 + (f() - 0.5) * 250, 95 + (f() - 0.5) * 120, 6 + f() * 5, f() * 6.283, ["#c9803a", "#d9a441", "#a85a2c", "#8a9a3a"][i % 4]);
  });
  return lista;
}
function hojaSeca(c, x, y, l, a, k) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = "rgb(10 30 24 / 0.35)"; c.beginPath(); c.ellipse(1, 2, l, l * 0.42, 0, 0, 6.283); c.fill();
  c.fillStyle = k; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -l * 0.8, l, 0); c.quadraticCurveTo(0, l * 0.8, -l, 0); c.fill();
  c.strokeStyle = "rgb(255 240 200 / 0.4)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-l, 0); c.lineTo(l, 0); c.stroke(); c.restore();
}

/* Pasto que se repite sin costura: miles de hojitas pintadas de atrás hacia adelante. */
export function suelo(L) {
  return lienzo(L, L, (c) => {
    const f = azarDe(77), e = L / 1024;
    // Ruido que casa en los bordes.
    const R = 8, tabla = Array.from({ length: R * R * 2 }, f), en = (x, y, k) => tabla[(((y % R) + R) % R) * R + (((x % R) + R) % R) + k * R * R];
    const ruido = (x, y, k = 0) => { x = (x / L) * R; y = (y / L) * R; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (en(i, j, k) * (1 - u) + en(i + 1, j, k) * u) * (1 - v) + (en(i, j + 1, k) * (1 - u) + en(i + 1, j + 1, k) * u) * v; };
    const repetir = (x, y, r, pintar) => { for (const i of [-L, 0, L]) for (const j of [-L, 0, L]) { const a = x + i, b = y + j; if (a > -r && a < L + r && b > -r && b < L + r) pintar(a, b); } };
    c.fillStyle = "#2b6e4c"; c.fillRect(0, 0, L, L);
    for (let i = 0; i < 260; i++) { const x = f() * L, y = f() * L, r = (40 + f() * 90) * e, k = ruido(x, y) > 0.5 ? "rgb(66 138 74 / 0.30)" : "rgb(26 98 72 / 0.30)"; repetir(x, y, r, (a, b) => halo(c, a, b, r, k, k.replace(/0\.30/, "0"))); }
    const hojas = Array.from({ length: 15000 }, () => ({ x: f() * L, y: f() * L, h: (9 + f() * 13) * e, d: (f() - 0.5) * 11 * e, n: f() })).sort((a, b) => a.y - b.y);
    for (const o of hojas) {
      const luz = ruido(o.x, o.y) * 0.75 + ruido(o.x * 2, o.y * 2, 1) * 0.25, h = o.h * (0.6 + luz * 0.7), t = 140 - luz * 34 + (o.n - 0.5) * 14, cl = 28 + luz * 19 + o.n * 6;
      repetir(o.x, o.y, 30 * e, (x, y) => {
        const g = c.createLinearGradient(x, y, x + o.d, y - h); g.addColorStop(0, `hsl(${t + 8} 48% ${cl - 7}%)`); g.addColorStop(1, `hsl(${t - 14} 52% ${cl + 5}%)`);
        c.fillStyle = g; c.beginPath(); c.moveTo(x - 1.9 * e, y); c.quadraticCurveTo(x - 1.2 * e + o.d * 0.3, y - h * 0.6, x + o.d, y - h); c.quadraticCurveTo(x + 2.4 * e + o.d * 0.3, y - h * 0.5, x + 1.9 * e, y); c.fill();
      });
    }
    for (let i = 0; i < 46; i++) { const x = f() * L, y = f() * L, k = ["#ffe07a", "#ffffff", "#f7a3cf"][i % 3], r = (2.3 + f() * 1.2) * e; repetir(x, y, 14, (a, b) => { c.fillStyle = "rgb(8 40 34 / 0.4)"; c.beginPath(); c.ellipse(a + 1, b + 3 * e, r * 2, r, 0, 0, 6.283); c.fill(); for (let p = 0; p < 5; p++) { c.fillStyle = k; c.beginPath(); c.arc(a + Math.cos(p * 1.257) * r * 1.15, b + Math.sin(p * 1.257) * r * 0.95, r, 0, 6.283); c.fill(); } c.fillStyle = "#f29a1e"; c.beginPath(); c.arc(a, b, r * 0.8, 0, 6.283); c.fill(); }); }
    for (let i = 0; i < 26; i++) { const x = f() * L, y = f() * L, l = (7 + f() * 5) * e, a = f() * 6.283, k = ["#b9793a", "#c79a45", "#8f9a3f"][i % 3]; repetir(x, y, 20, (u, v) => hojaSeca(c, u, v, l, a, k)); }
  });
}
