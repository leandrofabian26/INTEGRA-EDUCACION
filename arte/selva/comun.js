/*
  Escultor de figuras: cada personaje es una fórmula que describe su volumen y sus colores.
  La tarjeta gráfica le pone luz, sombra y brillo, y el resultado se guarda como imagen.
  Esto solo se usa para fabricar las imágenes; el juego nunca lo carga.
*/

/* Los colores se escriben como #rrggbb dentro de las fórmulas. */
const color = (t) => t.replace(/#([0-9a-f]{6})\b/gi, (_, h) => `vec3(${[0, 2, 4].map((i) => ((parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2).toFixed(4)).join(",")})`);

const COMUN = `
#define PI 3.14159265
#define TAU 6.2831853
uniform vec2 uPaso; uniform vec2 uCentro; uniform float uU, uT, uGiro, uAlto, uQ;
out vec4 sale;
float D; vec3 C; vec4 M;               // distancia, color y material
const vec4 PIEL=vec4(.55,0.,0.,.7), TELA=vec4(.9,0.,0.,.15), LISO=vec4(.22,0.,0.,.1), METAL=vec4(.28,0.,1.,0.), LUZ=vec4(.5,1.,0.,0.), MATE=vec4(.8,0.,0.,.2), HOJA=vec4(.45,0.,0.,.8);
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float az(float n){return fract(sin(n*127.1)*43758.5453);}
float az3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ruido(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(az3(i),az3(i+vec3(1,0,0)),f.x),mix(az3(i+vec3(0,1,0)),az3(i+vec3(1,1,0)),f.x),f.y),mix(mix(az3(i+vec3(0,0,1)),az3(i+vec3(1,0,1)),f.x),mix(az3(i+vec3(0,1,1)),az3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ruido(p)*.55+ruido(p*2.1)*.28+ruido(p*4.3)*.17;}
float esf(vec3 p,vec3 c,float r){return length(p-c)-r;}
float eli(vec3 p,vec3 c,vec3 r){p-=c;float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float caja(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cil(vec3 p,float r,float h,float k){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+k;return min(max(d.x,d.y),0.)+length(max(d,0.))-k;}
float aro(vec3 p,float r,float g){return length(vec2(length(p.xz)-r,p.y))-g;}
/* une dos volúmenes; con k grande quedan fundidos como plastilina */
void una(float d,vec3 c,float k,vec4 m){k=max(k,.0005);float h=clamp(.5+.5*(D-d)/k,0.,1.),t=smoothstep(.3,.7,h);D=mix(D,d,h)-k*h*(1.-h);C=mix(C,c,t);M=mix(M,m,t);}
void resta(float d,vec3 c,float k,vec4 m){k=max(k,.0005);float h=clamp(.5-.5*(D+d)/k,0.,1.),t=smoothstep(.3,.7,h);D=mix(D,-d,h)+k*h*(1.-h);C=mix(C,c,t);M=mix(M,m,t);}
void pinta(float w,vec3 c){C=mix(C,c,clamp(w,0.,1.));}
float borde(float d,float s){return 1.-smoothstep(-s,s,d);}
void pierna(vec3 p,vec3 a,vec3 b,vec3 codo,float r1,float r2,vec3 c1,vec3 c2,vec4 m){vec3 k=(a+b)*.5+codo;una(cap(p,a,k,r1,mix(r1,r2,.5)),c1,.03,m);una(cap(p,k,b,mix(r1,r2,.5),r2),c2,.03,m);}
void ojo(vec3 p,vec3 c,vec3 r,vec3 d,vec3 iris,float tam,float em){
  vec3 q=(p-c)/r,n=normalize(q);d=normalize(d);float a=dot(n,d);
  vec3 col=mix(#ffffff,iris,smoothstep(1.-tam*.42-.02,1.-tam*.42+.02,a));col=mix(col,#0a0a1c,smoothstep(1.-tam*.17-.012,1.-tam*.17+.012,a));
  float b=smoothstep(.955,.97,dot(n,normalize(d+vec3(0.,.42,.22))));col=mix(col,vec3(1.),b);
  una(eli(p,c,r),col,.004,vec4(.12,max(em*step(1.-tam*.42,a),b*.8),0.,0.));}
`;

const LUZ = `
void mapa(vec3 p){float c=cos(uGiro),s=sin(uGiro);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);D=1e3;C=vec3(1.);M=MATE;figura(p);}
float dist(vec3 p){mapa(p);return D;}
vec3 normal(vec3 p){vec3 n=vec3(0.);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*dist(p+e*.004);}return normalize(n);}
void main(){
  vec2 uv=(gl_FragCoord.xy*uPaso.x+uCentro)/uU;
  float ce=cos(uAlto),se=sin(uAlto);
  vec3 f=vec3(0.,-se,-ce),ar=vec3(0.,ce,-se),ro=vec3(uv.x,0.,0.)+ar*uv.y-f*8.;
  float t=0.;bool toca=false;
  for(int i=0;i<220;i++){float d=dist(ro+f*t);if(d<.0015){toca=true;break;}t+=d*PASO;if(t>17.)break;}
  if(!toca){sale=vec4(0.);return;}
  vec3 p=ro+f*t,n=normal(p);mapa(p);vec3 col=C;vec4 m=M;
  vec3 l=normalize(vec3(-.55,.85,.6)),v=-f,h=normalize(l+v);
  float som=1.,s=.03;
  for(int i=0;i<40;i++){float d=dist(p+n*.01+l*s);som=min(som,9.*d/s+.02);s+=clamp(d*.7,.02,.16);if(som<.01||s>3.2)break;}
  som=smoothstep(0.,1.,clamp(som,0.,1.));
  float oc=0.,e=1.;for(int i=1;i<=6;i++){float r=.045*float(i)*float(i)*.45+.01;oc+=max(0.,r-dist(p+n*r))*e;e*=.72;}
  float ao=clamp(1.-1.9*oc,0.,1.);ao=mix(ao,1.,.06);
  float nl=dot(n,l),dif=clamp(nl,0.,1.)*som;
  float suave=clamp(nl*.5+.5,0.,1.);
  vec3 luz=vec3(1.,.93,.78)*2.75*dif;
  luz+=vec3(.46,.62,1.)*.85*(.5+.5*n.y)*ao;
  luz+=vec3(.42,.62,.30)*.42*(.5-.5*n.y)*ao;
  luz+=vec3(1.,.42,.26)*m.w*.55*suave*suave*(1.-dif*.7)*ao;                    // la luz se cuela un poco
  float fr=pow(clamp(1.-dot(n,v),0.,1.),3.);
  float contra=clamp(dot(n,normalize(vec3(.85,.35,-.55))),0.,1.);
  vec3 c=col*luz*(1.-m.z*.55);
  float ex=exp2(9.*(1.-m.x)+1.);float br=pow(clamp(dot(n,h),0.,1.),ex)*(ex+8.)/40.*som*(1.-m.x*.85);
  c+=mix(vec3(1.),col,m.z)*br*vec3(1.,.95,.85)*1.3;
  vec3 rf=reflect(f,n);float cielo=smoothstep(-.2,.9,rf.y);
  c+=mix(vec3(.35),col*1.6,m.z)*mix(vec3(.10,.2,.12),vec3(.75,.9,1.15),cielo)*(m.z*.9+fr*(1.-m.x))*ao;
  c+=(col*.6+vec3(.25,.4,.55))*contra*(.35+fr*1.6)*ao*.95;                       // contraluz que despega del fondo
  c=mix(c,col*1.75,m.y);
  c=c*(1.+c*.12)/(1.+c*.62)*1.22;                                               // color de cine, sin quemarse
  c=pow(clamp(c,0.,1.),vec3(1./2.2));
  float g=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(g),c,1.16),0.,1.);
  sale=vec4(c,1.);
}`;

const gl = document.createElement("canvas").getContext("webgl2", { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
const compilar = (tipo, t) => {
  const s = gl.createShader(tipo);
  gl.shaderSource(s, t); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
};
const hechos = new Map();
function programa(f) {
  if (hechos.has(f)) return hechos.get(f);
  const p = gl.createProgram();
  gl.attachShader(p, compilar(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}"));
  try { gl.attachShader(p, compilar(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;precision highp int;\n#define PASO ${f.paso ?? ".75"}\n${color(COMUN)}${color(f.glsl)}${LUZ}`)); } catch (e) { throw new Error(`${f.id}: ${e.message}`); }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${f.id}: ${gl.getProgramInfoLog(p)}`);
  hechos.set(f, p);
  return p;
}

/*
  Una figura en un cuadro. `u`: puntos por unidad en la imagen final; `vista`: [izquierda, derecha, abajo, arriba]
  en unidades, con los pies en el cero. Se pinta al triple de tamaño y se reduce para que los bordes queden lisos.
*/
const NITIDO = 3;
export async function esculpir(f, u, fase, quieto = false) {
  const [iz, de, ab, ar] = f.vista, w = Math.ceil((de - iz) * u), h = Math.ceil((ar - ab) * u), W = w * NITIDO, H = h * NITIDO;
  const p = programa(f);
  gl.canvas.width = W; gl.canvas.height = H;
  gl.viewport(0, 0, W, H); gl.useProgram(p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const n = (x) => gl.getUniformLocation(p, x);
  gl.uniform2f(n("uPaso"), 1 / NITIDO, 0); gl.uniform2f(n("uCentro"), iz * u, ab * u); gl.uniform1f(n("uU"), u); gl.uniform1f(n("uT"), fase);
  gl.uniform1f(n("uGiro"), f.giro ?? 0.85); gl.uniform1f(n("uAlto"), f.alto ?? 0.36); gl.uniform1f(n("uQ"), quieto ? 0 : 1);
  // Por pedazos, para no ahogar la tarjeta gráfica.
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) { gl.scissor(x, y, 256, 256); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); }
  gl.disable(gl.SCISSOR_TEST);
  const c = new OffscreenCanvas(w, h), x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(gl.canvas, 0, 0, w, h);
  return f.contorno === false ? c : contornear(c, f.contorno ?? 0.6);
}

/* Un filo oscuro y delgado para que la figura se distinga sobre el pasto. */
function contornear(c, fuerza) {
  const s = new OffscreenCanvas(c.width, c.height), a = s.getContext("2d");
  a.drawImage(c, 0, 0); a.globalCompositeOperation = "source-in"; a.fillStyle = "#0b1230"; a.fillRect(0, 0, c.width, c.height);
  const r = new OffscreenCanvas(c.width, c.height), b = r.getContext("2d");
  b.globalAlpha = fuerza * 0.5;
  for (let i = 0; i < 8; i++) b.drawImage(s, Math.cos(i * 0.785) * 1.3, Math.sin(i * 0.785) * 1.3);
  b.globalAlpha = 1; b.drawImage(c, 0, 0);
  return r;
}
