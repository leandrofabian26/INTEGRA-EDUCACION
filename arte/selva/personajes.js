/*
  Personajes del juego de la selva. Miran hacia +x; +y es arriba y los pies están en y = 0.
  `uT` va de 0 a 1 en cada vuelta de la animación.
*/
const explorador = { id: "jugador", cuadros: 8, vista: [-1, 1, -0.45, 2.35], giro: 0.98, glsl: `
void figura(vec3 p){
  float w=uT*TAU,co=uQ,bob=mix(.018*sin(w),.075*abs(sin(w)),co);
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?0.:PI);
    vec3 a=vec3(0.,.66+bob,.15*s),b=vec3(.36*sin(f)*co,.17+.26*max(0.,cos(f))*co,.17*s);
    vec3 k=(a+b)*.5+vec3(.09*co,0.,0.);
    una(cap(p,a,mix(a,k,.95),.17,.155),#3d5a9e,.03,TELA);una(cap(p,k,b,.095,.085),#a86b43,.02,PIEL);
    una(cap(p,mix(k,b,.65),b,.105,.11),#f4f1e6,.01,TELA);
    una(eli(p,b+vec3(.07,-.06,0.),vec3(.2,.115,.125)),#c8452a,.02,LISO);una(caja(p-b-vec3(.07,-.13,0.),vec3(.185,.03,.115),.028),#fff3dc,.006,MATE);}
  vec3 q=p-vec3(0.,bob,0.);q.xy=rot(-.16*co)*(q.xy-vec2(0.,.62))+vec2(0.,.62);
  // morral
  una(caja(q-vec3(-.36,1.,0.),vec3(.19,.29,.25),.11),#e8772e,.01,TELA);una(caja(q-vec3(-.54,.88,0.),vec3(.07,.14,.17),.06),#f79a45,.01,TELA);
  una(cap(q,vec3(-.36,1.33,-.2),vec3(-.36,1.33,.2),.085,.085),#4aa3d8,.01,TELA);
  // camisa
  una(eli(q,vec3(0.,.93,0.),vec3(.27,.36,.29)),#17b9a4,.03,TELA);
  float ab=abs(q.z);pinta(borde(abs(ab-.15)-.045,.008)*step(q.y,1.25)*step(.72,q.y)*step(.0,q.x+.15),#a94c16);
  pinta(borde(abs(q.y-.67)-.045,.006),#6b3a1c);
  una(eli(q,vec3(.02,1.2,0.),vec3(.2,.075,.21)),#e23b4e,.02,TELA);una(cap(vec3(q.xy,abs(q.z)),vec3(.23,1.12,.02),vec3(.27,.99,.1),.045,.03),#e23b4e,.015,TELA);
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?PI:0.);
    vec3 a=vec3(0.,1.1,.27*s),b=vec3(.06+.3*sin(f)*co,.78+.13*max(0.,sin(f))*co,.36*s),k=(a+b)*.5+vec3(-.07,-.03,.05*s);
    una(cap(q,a,k,.105,.1),#17b9a4,.04,TELA);una(cap(q,k,b,.075,.065),#a86b43,.015,PIEL);una(esf(q,b,.088),#a86b43,.03,PIEL);}
  // cabeza
  vec3 h=q-vec3(.05,1.56,0.);
  una(eli(h,vec3(0.),vec3(.4,.385,.4)),#b5764c,.02,PIEL);una(eli(h,vec3(.05,-.13,0.),vec3(.35,.26,.35)),#b5764c,.08,PIEL);
  una(eli(h,vec3(-.09,.06,0.),vec3(.4,.4,.43)),#2a1712,.01,LISO);
  for(int i=0;i<6;i++){float a=float(i)/5.*2.-1.;una(cap(h,vec3(.2,.27,a*.32),vec3(.35-.13*a*a,.12+.05*az(float(i)),a*.33),.09,.03),#2a1712,.03,LISO);}
  vec3 z=vec3(h.xy,abs(h.z));
  una(eli(z,vec3(-.02,-.06,.4),vec3(.07,.09,.05)),#a86b43,.02,PIEL);
  ojo(z,vec3(.33,-.03,.155),vec3(.075,.115,.085),vec3(1.,.0,.28),#5a2f14,1.7,0.);
  una(cap(z,vec3(.375,.145,.09),vec3(.33,.13,.22),.022,.015),#2a1712,.004,MATE);
  una(eli(h,vec3(.4,-.095,0.),vec3(.045,.032,.042)),#a5633c,.03,PIEL);
  pinta(borde(length((z-vec3(.3,-.16,.26))*vec3(1.,1.3,1.))-.07,.03)*.55,#ef7a5e);
  vec2 bo=vec2(h.z,h.y+.145);if(h.x>.15){float b1=max(length(bo*vec2(1.,.95))-.1,bo.y);pinta(borde(b1,.007),#7d1828);pinta(borde(max(b1+.014,length(bo+vec2(0.,.115))-.06),.007),#ff7f86);}
  // sombrero
  vec3 g=h-vec3(-.03,.24,0.);g.xy=rot(.12)*g.xy;float r=length(g.xz);g.y-=.09*smoothstep(.3,.66,r)*(.4+.6*abs(g.z)/max(r,.01));
  una(cil(g,.66,.032,.03),#f5b62a,.01,TELA);una(eli(g,vec3(0.,.05,0.),vec3(.39,.33,.4)),#ffca3d,.03,TELA);
  if(g.y>.03&&g.y<.16&&r<.5)pinta(borde(abs(g.y-.09)-.05,.006),#d9304a);
  C*=.94+.12*ruido(p*26.);
}` };
/* El explorador visto desde cinco lados. El juego voltea estas imágenes para los lados que faltan. */
export const jugadores = [explorador, ...Object.entries({ frente: 1.45, lado: 0.42, "espalda-lado": -0.72, espalda: -1.45 }).map(([lado, giro]) => ({ ...explorador, id: `jugador-${lado}`, giro }))];

export const enemigos = [
{ id: "virus", cuadros: 6, vista: [-1.1, 1.25, -0.45, 2.2], giro: 0.72, glsl: `
void figura(vec3 p){
  float w=uT*TAU,bob=.04*abs(sin(w));
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?0.:PI);vec3 a=vec3(0.,.6+bob,.17*s),b=vec3(.24*sin(f),.14+.12*max(0.,cos(f)),.19*s);
    pierna(p,a,b,vec3(.05,0.,0.),.16,.14,#3f4a86,#3f4a86,TELA);una(cap(p,mix(a,b,.75),b,.1,.09),#74b84e,.01,PIEL);una(eli(p,b+vec3(.08,-.05,0.),vec3(.21,.1,.13)),#74b84e,.04,PIEL);}
  vec3 q=p-vec3(0.,bob,0.);q.xy=rot(-.14)*q.xy;q.yz=rot(.07*sin(w))*q.yz;
  una(eli(q,vec3(0.,.88,0.),vec3(.31,.38,.34)),#7d4bb8,.02,TELA);
  float roto=q.y-.62-.07*abs(sin(atan(q.z,q.x)*5.));if(roto<0.&&q.y>.5)pinta(step(abs(q.x),.33)*.0,#74b84e);
  pinta(borde(abs(fract(q.y*4.6)-.5)-.17,.05)*step(0.,roto)*step(.6,q.y),#5a2f94);
  for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 a=vec3(.05,1.1,.3*s),b=vec3(.72,1.02+.09*sin(w+s),.27*s);
    una(cap(q,a,mix(a,b,.45),.125,.13),#7d4bb8,.05,TELA);una(cap(q,mix(a,b,.4),b,.085,.075),#82c65a,.01,PIEL);una(eli(q,b+vec3(.07,0.,0.),vec3(.12,.07,.1)),#82c65a,.04,PIEL);
    for(int j=0;j<3;j++)una(cap(q,b+vec3(.1,0.,(float(j)-1.)*.06),b+vec3(.24,-.06,(float(j)-1.)*.085),.033,.026),#82c65a,.02,PIEL);}
  vec3 h=q-vec3(.08,1.53,0.);h.yz=rot(.13)*h.yz;
  una(eli(h,vec3(0.,.03,0.),vec3(.43,.42,.42)),#86cb5b,.03,PIEL);una(eli(h,vec3(.12,-.2,0.),vec3(.33,.2,.33)),#86cb5b,.08,PIEL);
  C=mix(C,C*.72,smoothstep(.52,.75,fbm(h*5.+3.))*step(1.2,q.y));
  for(int i=0;i<7;i++){float a=float(i)*2.4,r=.1+.03*float(i);una(cap(h,vec3(cos(a)*r-.08,.38,sin(a)*r),vec3(cos(a)*r*1.9-.13,.56+.08*az(float(i)),sin(a)*r*1.9),.085,.02),#27402a,.05,MATE);}
  for(int i=0;i<4;i++){float a=float(i)*1.7+.4;vec3 c=normalize(vec3(-.25+.5*sin(a*2.),.55,cos(a)))*.42;una(esf(h,c,.055),#d6ff4f,.03,vec4(.2,.45,0.,.3));}
  resta(eli(h,vec3(.37,.05,.17),vec3(.13,.15,.145)),#3e6b2c,.05,PIEL);resta(eli(h,vec3(.37,.04,-.17),vec3(.13,.13,.13)),#3e6b2c,.05,PIEL);
  ojo(h,vec3(.32,.06,.17),vec3(.12,.135,.13),vec3(1.,-.05,.1),#e5352b,1.,.25);ojo(h,vec3(.33,.04,-.17),vec3(.09,.09,.09),vec3(1.,.1,.1),#e5352b,1.1,.25);
  resta(eli(h,vec3(.43,-.2,0.),vec3(.12,.075,.2)),#3a0f22,.03,PIEL);
  for(int i=0;i<4;i++){float z=(float(i)-1.5)*.1;una(caja(h-vec3(.4,-.245+.015*az(float(i)),z),vec3(.026,.05,.034),.014),#fff6d8,.004,LISO);}
  float c=abs(h.y-.27-.02*sin(h.z*9.));if(h.x>.1)pinta(borde(max(c-.012,abs(h.z+.02)-.15),.006)+borde(max(abs(fract(h.z*14.)-.5)*.07-.008,max(abs(h.y-.27)-.045,abs(h.z+.02)-.15)),.004),#33521f);
}` },
{ id: "spam", cuadros: 6, vista: [-1.35, 1.35, 0.0, 2.1], giro: 1.12, glsl: `
void ala(vec3 p,float s,float w){
  vec3 q=vec3(p.x,p.y-1.12,p.z*s-.24);q.yz=rot(-(.15+.75*sin(w)))*q.yz;float z=q.z;
  q.yz-=vec2(0.);float d2=max(0.,z-.5);q.y+=d2*d2*(.5-.8*cos(w));
  float largo=1.02,t=clamp(z/largo,0.,1.);
  float fr=.26-.18*t*t,at=-.42*(1.-t*t)-.04+.14*abs(sin(t*PI*3.));
  float d=max(max(q.x-fr,-(q.x-at)),max(-z-.05,z-largo));d=max(d,abs(q.y)-.022);
  una(d*.7,mix(#8f4fe8,#c06bff,t),.03,vec4(.5,0.,0.,1.));
  for(int i=0;i<3;i++){float k=(float(i)+1.)/3.;una(cap(q,vec3(.2,.01,.02),vec3(mix(-.3,.1,k),0.,k*largo),.035,.018),#4d2796,.02,PIEL);}
}
void figura(vec3 p){
  float w=uT*TAU;p.y-=.07*sin(w+2.2);
  ala(p,1.,w);ala(p,-1.,w);
  float pelo=.035*ruido(p*vec3(15.,11.,15.));
  una(eli(p,vec3(0.,1.02,0.),vec3(.35,.38,.36))+pelo-.02,#5b2fb0,.03,TELA);una(eli(p,vec3(.17,.95,0.),vec3(.22,.26,.24))+pelo-.02,#9268dd,.03,TELA);
  vec3 z=vec3(p.xy,abs(p.z));
  una(cap(z,vec3(.02,1.27,.18),vec3(-.04,1.66,.33),.15,.035),#5b2fb0,.05,TELA);una(eli(z-vec3(.07,1.45,.25),vec3(0.),vec3(.05,.15,.075)),#ff8fc4,.01,PIEL);
  ojo(z,vec3(.28,1.13,.145),vec3(.12,.135,.13),vec3(1.,0.,.05),#ff3d3d,1.1,.35);
  una(cap(z,vec3(.38,1.27,.04),vec3(.3,1.33,.27),.035,.025),#381a78,.01,TELA);
  una(eli(p,vec3(.37,1.02,0.),vec3(.06,.045,.06)),#ff8fc4,.02,PIEL);
  resta(eli(p,vec3(.36,.87,0.),vec3(.12,.06,.15)),#4a0c2c,.02,PIEL);
  una(cap(z,vec3(.35,.9,.09),vec3(.37,.77,.085),.035,.006),#ffffff,.004,LISO);
  for(int i=0;i<2;i++)una(cap(z,vec3(.02,.72,.12),vec3(.08,.58,.12+.06*float(i)),.04,.02),#381a78,.02,PIEL);
}` },
{ id: "spyware", cuadros: 6, vista: [-1.35, 1.2, -0.45, 2.15], giro: 0.9, glsl: `
void figura(vec3 p){
  float w=uT*TAU,bob=.04*abs(sin(w));const vec4 V=vec4(.85,0.,0.,.35);vec3 o=p;
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?0.:PI);vec3 a=vec3(0.,.6+bob,.17*s),b=vec3(.24*sin(f),.13+.13*max(0.,cos(f)),.19*s);
    pierna(p,a,b,vec3(.05,0.,0.),.17,.14,#efe2bd,#efe2bd,V);una(eli(p,b+vec3(.08,-.04,0.),vec3(.2,.1,.14)),#efe2bd,.05,V);}
  vec3 q=p-vec3(0.,bob,0.);q.yz=rot(-.06*sin(w))*q.yz;
  una(eli(q,vec3(0.,.88,0.),vec3(.31,.4,.35)),#efe2bd,.08,V);
  for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 a=vec3(.02,1.1,.31*s),b=vec3(.62,1.+.12*sin(w*1.+s*1.3)+.1*s,.33*s);
    una(cap(q,a,b,.125,.1),#efe2bd,.06,V);una(esf(q,b+vec3(.06,0.,0.),.125),#efe2bd,.05,V);}
  una(eli(q,vec3(.05,1.52,0.),vec3(.42,.43,.42)),#f5eacb,.07,V);
  // vendas
  float v=q.y*7.2+sin(atan(q.z,q.x)*1.+q.y*3.)*.75+ruido(q*3.)*.9,e=abs(fract(v)-.5)*2.;
  D-=.024*smoothstep(.0,.35,e)-.012;C*=mix(.5,1.,smoothstep(.0,.28,e))*(.84+.26*az(floor(v)));C*=.9+.2*ruido(q*vec3(9.,40.,9.));
  // ranura con lente de cámara
  vec3 h=q-vec3(.05,1.54,0.);
  resta(caja(h-vec3(.42,.0,0.),vec3(.2,.13,.36),.09),#1a1330,.03,MATE);
  vec3 l=h-vec3(.33,0.,.05);l=l.yxz;una(cil(l,.17,.1,.03),#3a3f5c,.01,METAL);una(aro(l-vec3(0.,.1,0.),.155,.028),#c9d2ea,.004,METAL);
  float r=length(l.xz);vec3 k=mix(#ffd0a0,mix(#ff3a1f,#5a0010,smoothstep(.05,.12,r)),smoothstep(.02,.05,r));una(esf(l,vec3(0.,.02,0.),.135),k,.004,vec4(.1,.75*(1.-smoothstep(.05,.13,r)),0.,0.));
  una(esf(h,vec3(.36,.01,-.22),.045),#ff5a3a,.004,LUZ);
  // tira suelta
  vec3 t=o-vec3(-.28,1.+bob,.1);t.y-=.13*sin(t.x*5.+w)-.2*t.x*0.;una(caja(t-vec3(-.32,.05*t.x,0.),vec3(.36,.075,.012),.01)*.6,#e3d3a6,.02,V);
}` },
{ id: "phishing", cuadros: 6, vista: [-1.75, 1.65, -0.6, 2.25], giro: 0.5, glsl: `
void figura(vec3 p){
  float w=uT*TAU,bob=.03*sin(w*2.);
  for(int i=0;i<4;i++){float s=(i&1)==0?1.:-1.,x=i<2?.36:-.42,f=w+((i==0||i==3)?0.:PI);vec3 a=vec3(x,.42,.26*s),b=vec3(x+.16*sin(f),.1+.1*max(0.,cos(f)),.4*s);
    una(cap(p,a,b,.15,.1),#3b9448,.06,PIEL);una(eli(p,b+vec3(.08,-.03,0.),vec3(.17,.07,.12)),#3b9448,.04,PIEL);}
  vec3 q=p-vec3(0.,bob,0.);q.z-=.16*sin(w+q.x*1.6)*smoothstep(0.,-1.4,q.x);
  una(eli(q,vec3(-.05,.52,0.),vec3(.72,.29,.36)),#47ab54,.1,PIEL);una(cap(q,vec3(-.5,.48,0.),vec3(-1.5,.26,0.),.24,.04),#3f9f4d,.12,PIEL);
  float panza=smoothstep(.42,.3,q.y);pinta(panza,#d9e79a);
  vec3 h=q-vec3(.62,.78,0.);h.xy=rot(.08)*h.xy;float ab=.13+.09*sin(w);
  una(eli(h,vec3(0.,.02,0.),vec3(.34,.28,.32)),#4fb85c,.14,PIEL);
  una(caja(h-vec3(.5,.02,0.),vec3(.42,.1,.2-.05*smoothstep(.2,.8,h.x)),.09),#4fb85c,.1,PIEL);
  vec3 j=h-vec3(.05,-.1,0.);j.xy=rot(-ab)*j.xy;una(caja(j-vec3(.44,-.08,0.),vec3(.42,.06,.18),.055),#d9e79a,.04,PIEL);una(caja(j-vec3(.42,-.025,0.),vec3(.36,.02,.12),.02),#d8486a,.01,PIEL);
  vec3 z=vec3(h.xy,abs(h.z)),zj=vec3(j.xy,abs(j.z));
  for(int i=0;i<5;i++){float x=.3+float(i)*.13;una(cap(z,vec3(x,-.05,.155-.012*float(i)),vec3(x+.02,-.17,.15-.012*float(i)),.036,.006),#ffffff,.004,LISO);if(i<4)una(cap(zj,vec3(x+.05,-.03,.145),vec3(x+.05,.07,.145),.032,.006),#ffffff,.004,LISO);}
  una(eli(z,vec3(.86,.1,.07),vec3(.06,.05,.05)),#3b9448,.03,PIEL);
  una(esf(z,vec3(.12,.24,.17),.15),#4fb85c,.06,PIEL);ojo(z,vec3(.17,.27,.185),vec3(.125,.13,.125),vec3(1.,.05,.35),#f2b91d,1.3,0.);
  una(cap(z,vec3(.28,.38,.1),vec3(.12,.44,.27),.04,.03),#2d7a3a,.02,PIEL);
  for(int i=0;i<8;i++){float x=.35-float(i)*.2;vec3 b=q-vec3(x,0.,0.);b.z=abs(b.z)-.09;float y=i<5?.76:.76-.1*float(i-4);una(cap(b,vec3(0.,y-.04,0.),vec3(-.05,y+.11,0.),.075,.012),#2f8540,.03,PIEL);}
  C*=.88+.22*smoothstep(.3,.7,ruido(q*vec3(11.,11.,11.)));
  // caña de pescar con un correo de carnada
  vec3 a=vec3(-.2,.7,.1),b=vec3(.62,2.02,.0);una(cap(p,a,b,.045,.018),#a3642d,.01,LISO);una(cap(p,a,mix(a,b,.2),.065,.06),#d9304a,.005,LISO);
  vec3 c=vec3(1.3+.05*sin(w),1.52+.04*sin(w),.05);una(cap(p,b,c+vec3(0.,.1,0.),.011,.011),#ffffff,.001,MATE);
  vec3 s=p-c;s.xy=rot(.12*sin(w))*s.xy;s.xz=rot(-.35)*s.xz;una(caja(s-vec3(0.,-.06,0.),vec3(.2,.14,.03),.025),#fffaf0,.004,TELA);
  if(length(s)<.4&&s.z>.0){float f=abs(s.y+.0-abs(s.x)*.75+.05);pinta(borde(max(f-.012,abs(s.x)-.19),.004),#8a94b8);pinta(borde(length(s.xy+vec2(0.,.07))-.045,.004),#e5304a);}
}` },
{ id: "gusano", cuadros: 6, vista: [-1.55, 1.2, -0.5, 1.95], giro: 0.62, glsl: `
void figura(vec3 p){
  float w=uT*TAU;const vec4 V=vec4(.35,0.,0.,.9);
  for(int i=0;i<5;i++){float f=float(i),x=-1.25+f*.31,y=.27+.02*f+.13*max(0.,sin(w-f*1.15)),r=.2+.03*f;
    una(eli(p,vec3(x,y,.09*sin(w*1.+f)),vec3(r*.92,r,r*1.05)),(i&1)==0?#ff7fae:#ffa3c4,.03,V);
    vec3 z=vec3(p.xy,abs(p.z));una(cap(z,vec3(x,y-r*.6,r*.6),vec3(x+.03,y-r-.02,r*.8),.065,.05),#c93f7c,.02,V);
    una(cap(p,vec3(x,y+r*.9,0.),vec3(x-.04,y+r+.13,0.),.06,.01),#ffd23f,.02,LISO);}
  float hy=.72+.05*sin(w+.5);vec3 h=p-vec3(.32,hy,0.);
  una(eli(h,vec3(0.),vec3(.5,.5,.5)),#ff6b9f,.1,V);una(eli(h,vec3(.17,-.18,0.),vec3(.34,.26,.38)),#ff8bb4,.06,V);
  vec3 z=vec3(h.xy,abs(h.z));
  una(cap(z,vec3(-.02,.42,.16),vec3(.05+.03*sin(w),.84,.3),.05,.03),#c93f7c,.03,V);una(esf(z,vec3(.05+.03*sin(w),.88,.31),.095),#ffd23f,.01,vec4(.2,.35,0.,.3));
  ojo(z,vec3(.37,.12,.19),vec3(.15,.175,.16),vec3(1.,.0,.15),#6a2bd0,1.25,0.);
  una(cap(z,vec3(.49,.28,.06),vec3(.36,.38,.33),.045,.03),#a32a63,.01,V);
  resta(eli(h,vec3(.47,-.2,0.),vec3(.17,.11+.03*sin(w),.25)),#5c0c35,.03,PIEL);una(eli(h,vec3(.36,-.28,0.),vec3(.12,.05,.14)),#ff5470,.01,V);
  for(int i=0;i<4;i++){float s=(float(i)-1.5)*.11;una(cap(h,vec3(.45-.15*abs(s),-.11,s),vec3(.46-.15*abs(s),-.19,s),.035,.008),#ffffff,.004,LISO);}
  pinta(borde(length((z-vec3(.33,-.09,.37))*vec3(1.,1.2,1.))-.08,.03)*.6,#ff3f7c);
}` },
{ id: "troyano", cuadros: 6, vista: [-1.35, 1.45, -0.55, 2.45], giro: 0.55, glsl: `
void figura(vec3 p){
  float w=uT*TAU;const vec4 V=vec4(.5,0.,0.,.25);vec3 z=vec3(p.xy,abs(p.z));
  una(caja(p-vec3(0.,.3,0.),vec3(.86,.07,.36),.03),#8a4f26,.01,V);
  for(int i=0;i<2;i++){vec3 c=z-vec3(i==0?.58:-.58,.24,.42);c.yz=c.zy;float a=atan(c.z,c.x)+w/2.*0.-w/5.;una(cil(c,.25,.06,.02),#b56c33,.005,V);una(cil(c,.09,.09,.02),#e8b23a,.005,METAL);
    if(length(c.xz)<.22&&length(c.xz)>.1&&c.y>0.)pinta(borde(abs(fract(a/TAU*5.)-.5)-.12,.03),#5b3012);pinta(borde(abs(length(c.xz)-.235)-.02,.006)*step(length(c),.35),#5b3012);}
  vec3 q=p-vec3(0.,.02*sin(w*2.),0.);q.xy=rot(.025*sin(w))*q.xy;vec3 y=vec3(q.xy,abs(q.z));
  una(cap(y,vec3(.42,.85,.2),vec3(.46,.38,.22),.13,.1),#c98242,.03,V);una(cap(y,vec3(-.42,.85,.2),vec3(-.46,.38,.22),.14,.1),#c98242,.03,V);
  float ba=length((q-vec3(0.,1.02,0.)).yz)-.36;ba=max(ba,abs(q.x)-.58);una(ba-.03,#d99550,.03,V);
  una(cap(q,vec3(.42,1.15,0.),vec3(.72,1.78,0.),.25,.2),#d99550,.05,V);una(cap(q,vec3(.7,1.85,0.),vec3(1.14,1.62,0.),.21,.145),#e2a35c,.05,V);
  una(cap(y,vec3(.6,1.98,.1),vec3(.56,2.2,.13),.075,.02),#c98242,.02,V);
  una(cap(q,vec3(-.6,1.18,0.),vec3(-.95,.8+.05*sin(w),0.),.1,.05),#7a3a18,.03,MATE);
  for(int i=0;i<6;i++){float t=float(i)/5.;vec3 c=mix(vec3(.28,1.3,0.),vec3(.58,2.1,0.),t);una(eli(q,c,vec3(.13,.11,.085)),(i&1)==0?#8b2f1c:#a83c22,.01,MATE);}
  // vetas y tablas
  float ve=ruido(vec3(q.x*2.,q.y*16.,q.z*16.));C*=.78+.34*ve;C*=mix(.55,1.,smoothstep(.0,.06,abs(fract(q.x*2.6+.5*0.)-.5)*2.-.0+step(1.4,q.y)+step(q.y,.62)));
  // cinchos y tuercas
  if(abs(q.y-1.02)<.45&&abs(q.x)<.6){float c=abs(abs(q.x)-.47)-.05;if(c<.0){C=#6f7890;M=METAL;D-=.015;}}
  // compuerta con alguien adentro
  vec3 v=q-vec3(.0,1.02,.36);una(caja(v,vec3(.23,.21,.06),.03),#5f6782,.004,METAL);resta(caja(v-vec3(0.,0.,.05),vec3(.17,.15,.12),.03),#120a1e,.01,MATE);
  vec3 e=vec3(abs(v.x)-.075,v.y-.01,v.z);una(eli(e,vec3(0.,.0,-.03),vec3(.05,.04+.0*sin(w),.03)),#ffdf3a,.003,LUZ);
  ojo(y,vec3(.86,1.89,.165),vec3(.085,.095,.06),vec3(.7,0.,1.),#e5352b,1.2,.3);una(cap(y,vec3(.96,1.97,.16),vec3(.78,2.04,.17),.03,.025),#7a3a18,.01,MATE);
  una(esf(y,vec3(1.2,1.65,.09),.03),#5b3012,.02,V);float bo=abs(q.y-1.53+.1*(q.x-1.1));if(q.x>.98&&q.y>1.4)pinta(borde(bo-.012,.005),#5b3012);
  una(cap(q,vec3(.92,1.7,-.2),vec3(.92,1.7,.2),.03,.03),#e8b23a,.004,METAL);
}` },
{ id: "keylogger", cuadros: 6, vista: [-1.45, 1.35, -0.6, 1.75], giro: 0.72, glsl: `
void figura(vec3 p){
  float w=uT*TAU;const vec4 V=vec4(.3,0.,0.,.2);float bob=.03*sin(w*2.);
  for(int i=0;i<8;i++){float s=(i&1)==0?1.:-1.;int k=i>>1;float a=.45+float(k)*.62,f=w+float((k+(i&1))&1)*PI;
    vec3 d=vec3(cos(a),0.,sin(a)*s),b=d*1.02;b.x+=.14*sin(f)-.05;b.y=.04+.13*max(0.,cos(f));vec3 h=vec3(.05,.5+bob,0.)+d*.2,r=h+d*.4+vec3(0.,.45+.06*sin(f),0.);
    una(cap(p,h,r,.075,.055),#2f3568,.03,V);una(cap(p,r,b,.055,.018),#434b8c,.02,V);una(esf(p,r,.07),#ff9d2e,.02,V);}
  vec3 q=p-vec3(0.,bob,0.);vec3 z=vec3(q.xy,abs(q.z));
  una(eli(q,vec3(-.38,.74,0.),vec3(.5,.42,.46)),#39407c,.03,V);
  // teclado en el lomo
  vec3 t=q-vec3(-.38,.74,0.);t.xy=rot(.2)*t.xy;float cup=eli(t,vec3(0.),vec3(.5,.42,.46));
  if(t.y>.1){vec2 g=vec2(t.x+.03,t.z)/.175,c=floor(g),f=abs(fract(g)-.5);if(abs(g.x)<2.05&&abs(g.y)<2.05&&abs(c.x+.5)<2.&&abs(c.y+.5)<2.){float a=caja(vec3((fract(g)-.5)*.175,cup).xzy,vec3(.068,.06,.068),.022);
    float n=az(c.x*3.+c.y*17.+5.);una(a,n>.72?#ff4f6d:n>.5?#3fd6ff:#f3f5ff,.004,vec4(.3,n>.5?.35:0.,0.,.1));
    vec2 l=(fract(g)-.5);if(cup>.045)pinta(borde(min(abs(length(l)-.16)-.035,abs(l.x-l.y*.4)-.03+step(.2,abs(l.y))),.02)*.75,#2a2f5a);}}
  una(eli(q,vec3(.24,.62,0.),vec3(.35,.31,.34)),#4b549e,.06,V);
  ojo(z,vec3(.47,.68,.14),vec3(.125,.14,.125),vec3(1.,0.,.12),#ff2f3f,1.2,.4);
  una(esf(z,vec3(.38,.87,.08),.055),#ff4f5f,.004,vec4(.1,.5,0.,0.));una(esf(z,vec3(.33,.82,.23),.045),#ff4f5f,.004,vec4(.1,.5,0.,0.));
  una(cap(z,vec3(.58,.79,.05),vec3(.5,.88,.25),.03,.02),#23284f,.01,V);
  una(cap(z,vec3(.5,.45,.09),vec3(.6,.29,.05),.05,.012),#ffffff,.01,LISO);
}` },
{ id: "adware", cuadros: 6, vista: [-1.5, 1.4, -0.05, 2.35], giro: 0.72, glsl: `
void ala(vec3 p,float s,float w){
  vec3 q=vec3(p.x+.04,p.y-1.18,p.z*s-.24);q.yz=rot(-(.25+.8*sin(w)))*q.yz;float z=q.z,t=clamp(z/1.,0.,1.);q.y+=.35*t*t*(.3-cos(w));
  q.x+=t*t*.35;float fr=.24-.1*t,at=-.46+.2*t*t+.05*abs(sin(z*15.)),d=max(max(q.x-fr,at-q.x),max(-z-.05,z-1.));d=max(d,abs(q.y)-.028);
  vec3 c=t<.34?#e8322f:t<.6?#ffc52b:#2277ea;c=mix(c,c*.7,smoothstep(.38,.5,abs(fract(z*4.8)-.5))*step(.3,t));una(d*.65,c,.02,TELA);}
void figura(vec3 p){
  float w=uT*TAU;p.y-=.08*sin(w+2.2);ala(p,1.,w);ala(p,-1.,w);
  for(int i=0;i<4;i++){float s=float(i)-1.5;vec3 a=vec3(-.28,.98,s*.06),b=vec3(-1.15+.1*abs(s),.4+.07*sin(w+s),s*.15);vec3 q=p;una(cap(q,a,b,.08,.035),(i&1)==0?#2277ea:#e8322f,.02,TELA);}
  una(eli(p,vec3(-.02,1.1,0.),vec3(.36,.43,.33)),#ea3631,.06,TELA);una(eli(p,vec3(.12,1.02,0.),vec3(.27,.33,.27)),#ff5a45,.05,TELA);
  vec3 h=p-vec3(.24,1.62,0.);h.xy=rot(.1*sin(w))*h.xy;vec3 z=vec3(h.xy,abs(h.z));
  una(eli(h,vec3(0.),vec3(.35,.35,.32)),#ee3a33,.08,TELA);
  for(int i=0;i<3;i++)una(cap(h,vec3(-.08-.07*float(i),.27-.04*float(i),0.),vec3(-.22-.1*float(i),.5-.1*float(i),0.),.075,.015),i==1?#ffc52b:#e8322f,.03,TELA);
  una(eli(z,vec3(.16,.0,.17),vec3(.17,.2,.14)),#fff7ea,.02,PIEL);
  ojo(z,vec3(.2,.07,.27),vec3(.085,.1,.06),vec3(.55,0.,1.),#ffb000,1.3,0.);una(cap(z,vec3(.31,.21,.17),vec3(.14,.2,.3),.03,.02),#8c1418,.01,TELA);
  float ab=.18+.12*sin(w*2.);
  vec3 u=h-vec3(.27,.03,0.);float d=max(eli(u,vec3(.05,-.04,0.),vec3(.34,.25,.15)),-(u.y+.08+u.x*u.x*.9));d=min(d,cap(u,vec3(.28,.02,0.),vec3(.35,-.17,0.),.08,.015));una(d*.8,#2a2438,.02,LISO);
  vec3 l=h-vec3(.24,-.13,0.);l.xy=rot(-ab)*l.xy;una(eli(l,vec3(.09,-.05,0.),vec3(.17,.075,.11)),#2a2438,.02,LISO);una(eli(l,vec3(.1,.03,0.),vec3(.12,.035,.06)),#ff7d96,.006,PIEL);
  for(int i=0;i<2;i++)una(cap(vec3(p.xy,abs(p.z)),vec3(.05,.72,.12),vec3(.16+.06*float(i),.56,.12),.045,.02),#4a4458,.02,MATE);
  C*=.88+.2*ruido(p*vec3(9.,20.,9.));
}` },
{ id: "ransomware", cuadros: 6, vista: [-1.15, 1.2, -0.3, 2.2], giro: 0.82, glsl: `
void figura(vec3 p){
  float w=uT*TAU;const vec4 V=vec4(.35,.22,0.,.6);p.y-=.06*sin(w);
  vec3 q=p;q.x+=.2*smoothstep(.9,.1,q.y)+.05*sin(w+q.y*4.)*smoothstep(1.,.2,q.y);
  float a=atan(q.z,q.x),r=.5+.12*smoothstep(1.1,.2,q.y)+.05*sin(a*7.+w)*smoothstep(.9,.25,q.y);
  float d=q.y>1.2?length((q-vec3(0.,1.2,0.))/vec3(1.,1.2,1.))-r:length(q.xz)-r;float b=.32+.09*sin(a*7.+w);d=max(d,b-q.y);d=max(d,-(max(length(q.xz)-r+.09,q.y-1.)));
  una(d*.7,mix(#7fc4ff,#e9f8ff,smoothstep(.3,1.3,q.y)),.02,V);
  vec3 z=vec3(q.xy,abs(q.z));
  una(cap(z,vec3(.12,1.05,.45),vec3(.42,.92+.05*sin(w),.6),.13,.09),#d4efff,.1,V);una(esf(z,vec3(.46,.92+.05*sin(w),.6),.11),#d4efff,.06,V);
  resta(eli(z,vec3(.5,1.42,.19),vec3(.13,.17,.12)),#1b1c52,.03,MATE);una(esf(z,vec3(.43,1.42,.19),.07),#ff3b56,.01,LUZ);
  una(cap(z,vec3(.47,1.6,.06),vec3(.36,1.69,.29),.035,.025),#3f6fc0,.02,V);
  resta(eli(q,vec3(.56,1.14,0.),vec3(.12,.06,.17)),#1b1c52,.03,MATE);
  // cadena y candado
  for(int i=0;i<22;i++){float t=float(i)/22.*TAU;vec3 c=vec3(cos(t)*.66,.86-.1*cos(t),sin(t)*.66),u=q-c;u.xz=rot(-t)*u.xz;if((i&1)==0)u=u.yxz;else u=u.xyz;u.z*=.72;una(aro(u,.09,.034)*.8,#9aa3bd,.002,METAL);}
  vec3 k=q-vec3(.74,.55,0.);una(caja(k,vec3(.1,.19,.23),.06),#ffc22e,.004,vec4(.25,0.,.75,0.));vec3 u=k-vec3(0.,.19,0.);u=u.xzy;u=u.yxz;float ar=length(vec2(length(k.zy-vec2(0.,.2))-.14,k.x))-.042;una(max(ar,.12-k.y),#cfd6ea,.004,METAL);
  if(k.x>.05){pinta(borde(min(length(k.zy-vec2(0.,.04))-.05,max(abs(k.z)-.022,abs(k.y+.04)-.07)),.006),#3a2408);}
}` },
{ id: "smishing", cuadros: 6, vista: [-1.25, 1.45, -0.55, 2.3], giro: 0.78, glsl: `
void figura(vec3 p){
  float w=uT*TAU,sa=max(0.,sin(w)),enc=.06*min(0.,sin(w));const vec4 V=vec4(.25,0.,0.,.8);
  vec3 q=p-vec3(0.,enc,0.);q.xy=rot(.18*sa)*q.xy;vec3 z=vec3(q.xy,abs(q.z));
  una(eli(q,vec3(-.05,.55,0.),vec3(.58,.42,.5)),#6cc23c,.05,V);una(eli(q,vec3(.13,.43,0.),vec3(.45,.32,.42)),#e6f3a4,.08,V);
  una(eli(q,vec3(.16,.84,0.),vec3(.47,.29,.47)),#76cf43,.1,V);
  // patas
  vec3 r=vec3(-.32,.35,.45),k=vec3(-.1-.2*sa,.42-.1*sa,.68),f=vec3(-.35-.35*sa,.08-.0*sa,.66);
  una(cap(z,r,k,.2,.14),#62b535,.06,V);una(cap(z,k,f,.12,.08),#62b535,.04,V);una(eli(z,f+vec3(.16,-.02,.03),vec3(.25,.06,.14)),#62b535,.04,V);
  una(cap(z,vec3(.3,.42,.34),vec3(.46+.06*sa,.1+.1*sa,.45),.1,.075),#76cf43,.05,V);for(int i=0;i<3;i++){float a=(float(i)-1.)*.5;una(cap(z,vec3(.46+.06*sa,.07+.1*sa,.45),vec3(.62+.06*sa,.045+.1*sa,.45+.13*a*1.6),.045,.05),#8fe05a,.02,V);}
  una(esf(z,vec3(.12,1.12,.27),.19),#76cf43,.06,V);ojo(z,vec3(.18,1.15,.29),vec3(.16,.165,.155),vec3(1.,.02,.25),#ffb51f,1.35,0.);
  float bo=abs(q.y-.77-.09*z.z*z.z*3.);if(q.x>.2)pinta(borde(max(bo-.018,z.z-.42),.006),#26561a);
  una(esf(z,vec3(.6,.9,.06),.022),#3a7a22,.02,V);
  C*=mix(1.,.72,smoothstep(.6,.68,ruido(q*5.+2.))*smoothstep(.55,.75,q.y));pinta(borde(length(z-vec3(.5,.72,.36))-.09,.04)*.5,#ff9a6b);
  // mensaje de texto
  vec3 g=p-vec3(.35,1.83+.04*sin(w),-.1);g.xz=rot(-.78)*g.xz;g.xz=rot(0.)*g.xz;float d=caja(g,vec3(.44,.24,.06),.055);d=min(d,cap(g,vec3(-.16,-.2,0.),vec3(-.25,-.4,0.),.08,.015));
  una(d,#2f8bff,.004,vec4(.3,.25,0.,.1));if(g.z>.0&&d<.03){pinta(borde(max(abs(abs(g.y-.03)-.055)-.027,abs(g.x-.09+.04*step(g.y,.03))-.2),.006),#ffffff);float e=min(max(abs(g.x+.26)-.032,abs(g.y-.055)-.085),length(g.xy+vec2(.26,.09))-.036);pinta(borde(e,.006),#ffe04a);}
}` },
{ id: "botnet", cuadros: 6, vista: [-1.0, 1.1, -0.45, 2.2], giro: 0.78, glsl: `
void figura(vec3 p){
  float w=uT*TAU,bob=.035*abs(sin(w));
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?0.:PI);vec3 a=vec3(0.,.55+bob,.18*s),b=vec3(.22*sin(f),.13+.13*max(0.,cos(f)),.2*s);
    una(cap(p,a,b,.07,.07),#4c5675,.01,METAL);una(caja(p-b-vec3(.05,-.02,0.),vec3(.2,.1,.14),.05),#e8513f,.01,LISO);}
  vec3 q=p-vec3(0.,bob,0.);vec3 z=vec3(q.xy,abs(q.z));
  una(caja(q-vec3(0.,.83,0.),vec3(.27,.29,.32),.1),#dfe6f5,.01,LISO);pinta(borde(abs(q.y-.62)-.03,.005)*step(q.y,1.1),#e8513f);
  vec3 c=q-vec3(.27,.88,0.);if(abs(c.x)<.06){float r=length(c.zy);if(r<.13){C=mix(#7dfcff,#0fa4d8,smoothstep(.0,.12,r));M=LUZ;}else if(r<.165){C=#4c5675;M=METAL;}}
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?PI:0.);vec3 a=vec3(0.,1.,.38*s),b=vec3(.32+.14*sin(f),.78+.08*sin(f),.46*s);una(esf(q,a,.12),#e8513f,.01,LISO);una(cap(q,a,b,.06,.06),#4c5675,.01,METAL);
    vec3 g=q-b-vec3(.08,0.,0.);una(esf(g,vec3(0.),.12),#dfe6f5,.01,LISO);una(cap(vec3(g.xy,abs(g.z)),vec3(.05,0.,.07),vec3(.22,0.,.06),.045,.03),#4c5675,.01,METAL);}
  una(cap(q,vec3(0.,1.1,0.),vec3(0.,1.25,0.),.11,.11),#4c5675,.005,METAL);
  vec3 h=q-vec3(.03,1.52,0.);h.yz=rot(.07*sin(w))*h.yz;vec3 y=vec3(h.xy,abs(h.z));
  una(caja(h,vec3(.34,.28,.4),.13),#eef3ff,.01,LISO);una(cil((y-vec3(0.,0.,.42)).xzy,.12,.05,.03),#e8513f,.005,LISO);
  una(caja(h-vec3(.3,.0,0.),vec3(.08,.19,.32),.07),#141a38,.005,vec4(.08,0.,0.,0.));
  if(h.x>.3){float e=length((y.zy-vec2(.14,.03))*vec2(1.,.8))-.065;e=max(e,-(.1-h.y+y.z*-.45+.03)*-1.-.0);float b=max(abs(h.y+.11+.02*sin(h.z*50.))-.014,y.z-.12);float k=borde(e,.008)+borde(b,.006);if(k>.0){C=mix(C,#ff3f4f,min(k,1.));M=mix(M,LUZ,min(k,1.));}}
  una(cap(h,vec3(0.,.25,0.),vec3(-.03,.5,0.),.03,.022),#4c5675,.01,METAL);una(esf(h,vec3(-.03,.54,0.),.08),#ff4f4f,.005,vec4(.2,.55+.4*sin(w),0.,0.));
}` },
{ id: "ingenieria", cuadros: 6, vista: [-1.3, 1.25, -0.6, 2.35], giro: 1.02, glsl: `
void figura(vec3 p){
  float w=uT*TAU;const vec4 V=vec4(.3,0.,0.,.5);float k=1e3;float an=0.;
  for(int i=0;i<18;i++){float t=float(i)/18.,a=t*TAU*1.35-1.;float r=.62-.3*t;vec3 c=vec3(cos(a)*r-.12,.17+.24*t,sin(a)*r);a=(t+1./18.)*TAU*1.35-1.;r=.62-.3*(t+1./18.);vec3 e=vec3(cos(a)*r-.12,.17+.24*(t+1./18.),sin(a)*r);
    float d=cap(p,c,e,mix(.06,.2,smoothstep(0.,.3,t)),mix(.06,.2,smoothstep(0.,.3,t+.05)));if(d<k){k=d;an=t*9.;}}
  una(k,mix(#f5891d,#ffd03a,smoothstep(.3,.4,abs(fract(an)-.5))),.03,V);
  float s1=.12*sin(w);vec3 a=vec3(-.25,.4,-.25),b=vec3(-.12+s1*.4,.95,s1),c=vec3(.08,1.45,s1*1.6);
  una(cap(p,a,b,.2,.18),#f5891d,.1,V);una(cap(p,b,c,.18,.17),#f5891d,.08,V);
  pinta(smoothstep(.28,.36,abs(fract(p.y*3.4)-.5))*step(.55,p.y),#ffd03a);
  vec3 h=p-vec3(.1,1.62,s1*1.7);vec3 z=vec3(h.xy,abs(h.z));
  // capucha
  una(eli(h,vec3(-.06,-.2,0.),vec3(.13,.55,.56)),#e06f12,.1,V);pinta(borde(abs(length((z.zy-vec2(.28,-.2)))-.13)-.035,.01)*step(-.05,h.x),#7b2fd0);
  una(eli(h,vec3(.12,.1,0.),vec3(.38,.27,.33)),#ff9d2e,.07,V);una(eli(h,vec3(.34,.0,0.),vec3(.25,.16,.24)),#ffb84d,.07,V);
  for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec3 e=h-vec3(.32,.2,.19*s);float d=length(e/vec3(.7,1.,1.))-.17;vec2 u=e.zy;float g=atan(u.y,u.x)*s,r=length(u);float f=fract(r*13.-g/TAU-uT*1.);una(d*.7,mix(#fff8ff,#8a2be8,smoothstep(.4,.5,f)*step(f,.97)),.004,vec4(.12,.45,0.,0.));}
  float bo=abs(h.y+.06-.16*z.z*z.z*2.);if(h.x>.2)pinta(borde(max(bo-.013,z.z-.23),.005),#8c3a05);
  una(cap(z,vec3(.53,-.07,.09),vec3(.55,-.19,.085),.026,.005),#ffffff,.003,LISO);
  float le=.12*sin(w*2.);una(cap(h,vec3(.5,-.08,0.),vec3(.78+le*.4,-.1,0.),.025,.02),#ff2f5a,.005,LISO);una(cap(z,vec3(.78+le*.4,-.1,0.),vec3(.88+le*.4,-.06,.07),.02,.012),#ff2f5a,.005,LISO);
}` },
{ id: "suplantacion", cuadros: 6, vista: [-1.1, 1.25, -0.45, 2.2], giro: 0.92, glsl: `
void figura(vec3 p){
  float w=uT*TAU,bob=.04*abs(sin(w));const vec4 V=vec4(.45,0.,0.,.35);
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?0.:PI);vec3 a=vec3(0.,.6+bob,.14*s),b=vec3(.26*sin(f),.13+.14*max(0.,cos(f)),.17*s),k=(a+b)*.5+vec3(.07,0.,0.);
    una(cap(p,a,k,.055,.05),#efeadb,.02,V);una(esf(p,k,.075),#efeadb,.03,V);una(cap(p,k,b,.05,.045),#efeadb,.02,V);una(eli(p,b+vec3(.08,-.06,0.),vec3(.18,.07,.1)),#efeadb,.03,V);}
  vec3 q=p-vec3(0.,bob,0.);vec3 z=vec3(q.xy,abs(q.z));
  una(eli(q,vec3(0.,.62,0.),vec3(.16,.1,.2)),#efeadb,.03,V);una(cap(q,vec3(-.03,.6,0.),vec3(-.03,1.2,0.),.06,.06),#efeadb,.02,V);
  for(int i=0;i<3;i++){vec3 c=q-vec3(.02,.8+.13*float(i),0.);c.xz/=vec2(.85,1.);una(aro(c,.2+.03*float(i),.042)*.8,#efeadb,.03,V);}
  // capa
  float cd=abs(length((q-vec3(.04,0.,0.)).xz*vec2(.9,1.))-(.3+.2*smoothstep(1.2,.35,q.y)+.03*sin(atan(q.z,q.x)*8.+w)))-.022;cd=max(cd,max(q.y-1.22,.36+.05*sin(q.z*15.)-q.y));cd=max(cd,q.x+.02);una(cd*.6,#7a1f4c,.01,TELA);
  una(aro(q-vec3(.02,1.2,0.),.22,.06),#9b2a60,.03,TELA);
  vec3 h=q-vec3(.05,1.6,0.);h.yz=rot(-.06*sin(w))*h.yz;vec3 y=vec3(h.xy,abs(h.z));
  una(eli(h,vec3(0.,.05,0.),vec3(.42,.38,.4)),#f8f4e6,.02,V);una(caja(h-vec3(.14,-.23,0.),vec3(.2,.13,.21),.08),#f8f4e6,.08,V);
  resta(eli(y,vec3(.38,.03,.165),vec3(.14,.13,.115)),#1d1230,.03,MATE);una(esf(y,vec3(.31,.03,.165),.045),#ff4b5e,.004,LUZ);resta(eli(y,vec3(.41,-.11,.03),vec3(.06,.055,.028)),#1d1230,.01,MATE);
  for(int i=0;i<5;i++){float s=(float(i)-2.)*.075;una(caja(h-vec3(.335-.3*s*s,-.255,s),vec3(.025,.055,.03),.014),#ffffff,.006,LISO);}
  // máscara sonriente en un palito
  vec3 m=h-vec3(.62,-.03+.03*sin(w),-.36);m.xz=rot(-.12)*m.xz;float r=length((m-vec3(-.28,0.,0.))/vec3(1.,1.1,.95));float d=abs(r-.42)-.022;d=max(d,.0-m.x+.0-.17+.0);d=max(d,.0-(m.x+.02)+.0);
  una(d*.8,#ffcf9e,.004,LISO);
  if(m.x>.0&&m.x<.25){vec2 u=vec2(abs(m.z),m.y);float k=borde(length((u-vec2(.12,.07))*vec2(1.,.75))-.045,.006);k+=borde(max(abs(length(u-vec2(0.,-.02))-.16)-.022,m.y+.09),.006);pinta(k,#4a1730);pinta(borde(length(u-vec2(.2,-.06))-.045,.012)*.7,#ff7d6b);pinta(borde(.24-m.y+.03*sin(m.z*30.),.01),#5b2f1a);}
  vec3 mano=vec3(.56,1.02,-.4);una(cap(q,vec3(.64,1.3+.03*sin(w),-.34),mano+vec3(0.,-.1,0.),.025,.025),#b5763a,.004,MATE);
  una(cap(q,vec3(0.,1.12,-.25),vec3(.2,.88,-.42),.05,.045),#efeadb,.02,V);una(cap(q,vec3(.2,.88,-.42),mano,.045,.04),#efeadb,.02,V);una(esf(q,mano,.085),#efeadb,.02,V);
  vec3 o=vec3(.12+.2*sin(w),.72,.4);una(cap(q,vec3(0.,1.12,.25),vec3(-.06,.88,.4),.05,.045),#efeadb,.02,V);una(cap(q,vec3(-.06,.88,.4),o,.045,.04),#efeadb,.02,V);una(esf(q,o,.08),#efeadb,.02,V);
}` },
{ id: "fuerza-bruta", cuadros: 6, vista: [-1.55, 1.55, -0.55, 2.7], giro: 0.85, paso: ".6", glsl: `
void roca(vec3 p,vec3 c,vec3 r,float n){vec3 q=p-c;q.xz=rot(n)*q.xz;float d=caja(q,r,min(r.x,min(r.y,r.z))*.55);d+=.07*(ruido(q*4.+n*7.)-.5)+.03*(ruido(q*10.)-.5);
  float g=abs(ruido(q*3.3+n*3.)-.5);vec3 k=mix(#7c7894,#aaa6bf,ruido(q*5.+n));una(d,k,.03,MATE);if(D==d||abs(D-d)<.02){float b=borde(g-.028,.012);C=mix(C,#ffb02e,b);M=mix(M,LUZ,b*.95);}}
void figura(vec3 p){
  float w=uT*TAU,bob=.05*abs(sin(w));
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?0.:PI);vec3 b=vec3(.24*sin(f),.24+.14*max(0.,cos(f)),.34*s);roca(p,b,vec3(.27,.24,.23),s+2.);roca(p,vec3(b.x*.5,.62,.3*s),vec3(.19,.22,.19),s+4.);}
  vec3 q=p-vec3(0.,bob,0.);q.yz=rot(.05*sin(w))*q.yz;
  roca(q,vec3(-.02,1.25,0.),vec3(.44,.5,.62),.3);roca(q,vec3(.05,.86,0.),vec3(.33,.24,.42),1.7);
  for(int i=0;i<2;i++){float s=i==0?1.:-1.,f=w+(s>0.?PI:0.);vec3 a=vec3(0.,1.55,.76*s),b=vec3(.12+.2*sin(f),.68+.09*max(0.,sin(f)),.98*s);roca(q,a,vec3(.3,.28,.28),s+6.);roca(q,mix(a,b,.55),vec3(.17,.24,.17),s+8.);roca(q,b,vec3(.31,.3,.27),s+9.);}
  vec3 h=q-vec3(.24,1.98,0.);roca(h,vec3(0.),vec3(.34,.33,.38),.15);roca(h,vec3(.12,-.24,0.),vec3(.3,.13,.33),.1);roca(h,vec3(.24,.2,0.),vec3(.16,.09,.38),.05);
  vec3 z=vec3(h.xy,abs(h.z));resta(eli(z,vec3(.38,.04,.17),vec3(.13,.09,.11)),#221a33,.03,MATE);una(eli(z,vec3(.31,.04,.17),vec3(.07,.065,.075)),#ffd23a,.01,LUZ);
  for(int i=0;i<2;i++)una(cap(z,vec3(.4,-.18,.16-.02*float(i)),vec3(.44,-.04,.17),.05,.015),#fff3d0,.01,LISO);
  // musgo y una matica
  float mu=smoothstep(.45,.62,ruido(q*3.2+4.)+.35*smoothstep(1.4,2.3,q.y)-.1)*(1.-smoothstep(.12,.26,h.x)*step(abs(h.z),.5));if(q.y>1.45){float al=mu*.05;D-=al;C=mix(C,mix(#4f9a34,#8fd14a,ruido(q*13.)),smoothstep(.2,.7,mu));M=mix(M,HOJA,mu);}
  for(int i=0;i<3;i++){float a=float(i)*2.1;una(cap(h,vec3(-.08,.3,0.),vec3(-.08+.2*cos(a),.58,.2*sin(a)),.05,.02),#6cc23c,.03,HOJA);}
}` },
{ id: "wifi", cuadros: 6, vista: [-1.35, 1.35, -0.6, 2.4], giro: 0.8, glsl: `
void figura(vec3 p){
  float w=uT*TAU;const vec4 V=vec4(.3,0.,0.,.9);
  for(int i=0;i<7;i++){float a=float(i)/7.*TAU+.3;vec3 q=p;q.xz=rot(a)*q.xz;float t=clamp(q.x/.98,0.,1.);float y=.1+.42*sin(t*2.6)+.03*sin(w+a);float an=.23*sin(PI*pow(t,.75))+.01;q.y-=y+.35*abs(q.z);
    float d=max(max(abs(q.z)-an,abs(q.y)-.022),max(-q.x,q.x-.98));vec3 c=mix(#1f7d3a,#63c94b,t*.7+.3*smoothstep(.02,.0,abs(q.z)));c=mix(c,#a8ec6a,borde(abs(q.z)-.013,.008));una(d*.55,c,.015,HOJA);}
  float s=.1*sin(w);vec3 a=vec3(0.,.1,0.),b=vec3(-.16,.6,0.),c=vec3(.0+s,1.15,0.);una(cap(p,a,b,.13,.1),#3fa543,.06,V);una(cap(p,b,c,.1,.12),#3fa543,.08,V);
  for(int i=0;i<4;i++){float y=.35+float(i)*.2;una(cap(p,vec3(-.12,y,0.),vec3(-.12+.2*(float(i&1)*2.-1.),y+.1,.13),.04,.005),#c9f08a,.01,LISO);}
  vec3 h=p-vec3(.08+s,1.48,0.);float ab=.42+.2*sin(w);
  for(int i=0;i<2;i++){float k=i==0?1.:-1.;vec3 q=h;q.x+=.36;q.xy=rot(-k*ab)*q.xy;q.y*=k;q.x-=.42;float d=eli(q,vec3(0.),vec3(.58,.36,.5));d=max(d,-q.y+.0);float in1=eli(q,vec3(.02,-.02,0.),vec3(.5,.27,.42));d=max(d,-in1);
    vec3 cc=in1<.03?#ff5f9e:(k>0.?#c22a86:#a81f78);una(d*.8,cc,.01,V);
    if(k>0.){float m=smoothstep(.56,.66,ruido(q*6.));if(in1>.05&&length(h)<.72&&h.y>-.6)pinta(m,#ffd23f);}
    for(int j=0;j<9;j++){float g=(float(j)/8.-.5)*4.1;vec3 e=vec3(cos(g)*.53,.02,sin(g)*.455);una(cap(q,e,e*vec3(.97,1.,.97)+vec3(0.,-.17,0.),.045,.006),#ffffff,.006,LISO);}}
  una(eli(h,vec3(.05,-.12,0.),vec3(.33,.06,.18)),#ff8fb8,.03,V);
  // la señal que atrae
  for(int i=0;i<3;i++){float r=.12+.13*float(i);vec3 u=h-vec3(.02,.52,0.);u.xz=rot(-.8)*u.xz;float f=length(vec2(length(u.xy)-r,u.z))-.032;f=max(f,abs(u.x)-u.y*.95);float on=step(float(i),mod(uT*4.,4.));una(f,on>.5?#5ff0ff:#2b86a8,.002,vec4(.3,on*.9,0.,0.));}
  una(esf(h,vec3(.02,.55,0.),.055),#5ff0ff,.002,LUZ);
}` },
{ id: "hackeo", cuadros: 6, vista: [-1.55, 1.6, -0.45, 2.75], giro: 0.95, u: 1.5, glsl: `
void figura(vec3 p){
  float w=uT*TAU;p.y-=.05*sin(w);
  vec3 q=p;q.x+=.12*smoothstep(1.,.1,q.y);float a=atan(q.z,q.x),pl=.045*sin(a*9.+w+q.y*2.)*smoothstep(1.5,.3,q.y);
  float r=.42+.42*smoothstep(1.7,.15,q.y)+pl;float d=length(q.xz*vec2(1.08,1.))-r;d=max(d,max(q.y-1.62,.16+.07*sin(a*6.+w)-q.y));una(d*.6,mix(#191442,#3a2f8a,smoothstep(.1,1.6,q.y)),.02,TELA);
  float bo=q.y-.24-.07*sin(a*6.+w);pinta(borde(abs(bo)-.035,.01)*step(q.y,.5),#3dff9a);if(abs(bo)<.03&&q.y<.5)M=LUZ;
  una(eli(p,vec3(-.02,1.52,0.),vec3(.44,.26,.62)),#3a2f8a,.12,TELA);
  // capucha
  vec3 h=p-vec3(.1,2.,0.);vec3 z=vec3(h.xy,abs(h.z));
  una(eli(h,vec3(-.06,0.,0.),vec3(.52,.55,.5)),#463aa6,.1,TELA);una(cap(h,vec3(-.2,.4,0.),vec3(-.5,.56,0.),.22,.04),#463aa6,.14,TELA);
  resta(eli(h,vec3(.36,-.05,0.),vec3(.34,.4,.345)),#07051a,.05,MATE);
  float bh=eli(h,vec3(.36,-.05,0.),vec3(.34,.4,.345));if(bh<.07&&bh>.0&&h.x>.1)pinta(.75,#7a6cf0);
  una(eli(h,vec3(.06,-.06,0.),vec3(.3,.34,.3)),#0b0824,.01,MATE);
  vec3 e=z-vec3(.33,.02,.135);e.yz=rot(-.42)*e.yz;una(eli(e,vec3(0.),vec3(.05,.05,.105)),#4dffa6,.004,LUZ);
  if(h.x>.1&&h.y<-.05){float s=abs(h.y+.22-.0-.12*z.z*2.*z.z*4.)-.02;s=max(s,z.z-.16);if(length(h)<.42&&s<.0){C=#4dffa6;M=LUZ;}}
  C=mix(C,C*1.35,.5*smoothstep(.55,.7,ruido(p*vec3(3.,6.,3.))));
  // brazos y guantes
  vec3 y=vec3(p.xy,abs(p.z));vec3 m=vec3(.72,1.2+.05*sin(w*2.),.42);
  una(cap(y,vec3(.02,1.5,.5),vec3(.32,1.15,.64),.19,.2),#3a2f8a,.08,TELA);una(cap(y,vec3(.32,1.15,.64),m,.17,.17),#463aa6,.06,TELA);una(esf(y,m+vec3(.09,0.,-.02),.125),#e9ecff,.01,LISO);
  for(int i=0;i<3;i++)una(cap(y,m+vec3(.13,0.,.06*(float(i)-1.)-.03),m+vec3(.27,-.05+.05*sin(w*2.+float(i)*2.),.06*(float(i)-1.)-.05),.045,.035),#e9ecff,.02,LISO);
  // teclado de luz
  vec3 t=p-vec3(1.02,1.08,0.);t.xy=rot(.3)*t.xy;float te=caja(t,vec3(.2,.025,.46),.02);una(te,#0d5a43,.004,vec4(.2,.35,0.,0.));
  if(te<.03&&t.y>.0){vec2 g=abs(fract(vec2(t.x,t.z)/.1+.5)-.5);float k=borde(max(g.x,g.y)-.33,.04);C=mix(C,#6dffb8,k);M=mix(M,LUZ,k);}
  // pedazos de datos que lo rodean
  for(int i=0;i<7;i++){float g=float(i)/7.*TAU+w/7.*1.,al=.75+.23*float((i*3)%7)+.05*sin(w+float(i));vec3 c=vec3(cos(g)*1.08,al,sin(g)*1.08);vec3 u=p-c;u.xz=rot(g+.8)*u.xz;una(caja(u,vec3(.07),.015),(i&1)==0?#4dffa6:#ff3f6f,.002,vec4(.3,.7,0.,0.));}
}` },
];
