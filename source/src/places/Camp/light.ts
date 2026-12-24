import meta from "./meta.json";
/* The camp's own lines in the shader: the fire and what it does to five stones, the first light behind them, and the quiet behind the words. */
const f = (n: number) => { const s = String(+n.toFixed(5)); return /[.e]/.test(s) ? s : `${s}.`; }, [W, H] = meta.face;

export const TOP = `uniform vec4 uHearth;   // the fire: place in the world, strength
uniform vec4 uBlaze;    // foot of the flame: column, row; its height, how far its tip leans, all in pixels
uniform vec3 uFeel;     // reach of the fire, first light in the east 0 to 1, softness of the quiet boxes
uniform float uWho[5];  // how far each face has come out of its stone
uniform vec4 uFresh;    // the stone that has just landed: column, row of its foot, 0 to 1, glow
uniform vec4 uCalm[8];
const vec2 FACE[5]=vec2[5](${meta.faces.map(([x, y]) => `vec2(${f(x)},${f(y)})`).join()});
const vec3 EMBER=vec3(.92,.20,.045), CORE=vec3(1.,.70,.36);`;

/** `alb` is the colour of the stone, `li` the light on it. `q` is what the lantern gave */
export const LIT = `{ float lan=q, w=0.; int k=-1; bool face=false; if(D>14.4&&D<15.6) for(int i=0;i<5;i++) if(a.x>=FACE[i].x-3.&&a.x<FACE[i].x+${f(W + 3)}&&a.y>FACE[i].y-40.&&a.y<FACE[i].y+${f(H + 16)}) k=i;
  float open=0.; if(k>=0){ w=uWho[k]; vec2 e=a-FACE[k]; if(e.x>=0.&&e.x<${f(W)}&&e.y>=0.&&e.y<${f(H)}){ vec4 c=texelFetch(tX,ivec2(e)+ivec2(k*${W},0),0); if(c.a>.5){ face=true; float up=1.-e.y/${f(H)};
    // the colours climb up the stone from below, as the light does
    open=steps(clamp(max(w*1.75-up*.75,lan*1.5-.65),0.,1.),5.,d,.85); alb=mix(alb,pow(c.rgb,vec3(2.2))*1.06+.004,open); } } }
  vec3 s=uHearth.xyz-P; float r2=length(s), e=r2/uFeel.x; float t=max(0.,dot(N,s)/r2*.84+.16)*3.9/(1.+e*e/4.2)*smoothstep(15.,4.,e)*uHearth.w*(.5+.5*ao); if(k>=0) t*=mix(.13,1.30,w);
  if(t>.02){ if(k<0&&m!=3&&m!=7) t*=mix(.07,1.,shade(P+N*.05,uHearth.xyz,d)); if(face){ t=steps(min(t,1.7),9.,d,.5); li+=t*mix(mix(EMBER,CORE,smoothstep(0.,1.25,t)),vec3(.98,.86,.70),open); } else { t=steps(min(t,2.5),6.,d,m==7?.16:.20); li+=t*mix(EMBER,CORE,smoothstep(0.,1.25,t)); } }
  if(m==7) li+=(vec3(.34,.17,.10)+vec3(.55,.24,.09)*max(0.,dot(N,normalize(vec3(-.75,-.45,.45)))))*uHearth.w;      // he sits with his back to nobody: the fire reaches him from the side
  // the stone that has just been laid still glows
  if(uFresh.w>0.&&D<12.8){ vec2 o=(a-uFresh.xy+vec2(0.,4.))/vec2(13.,8.); li+=steps(uFresh.w*exp(-dot(o,o)*1.1),5.,d,.5)*vec3(2.6,1.35,.55); }
  // the rim of the first light: it comes from behind, so it only touches what faces up and to the sides
  li+=uFeel.y*steps(max(0.,dot(N,normalize(vec3(.35,.55,.75)))),4.,d,.3)*vec3(.55,.20,.22)*(k>=0?.45:.8)*ao; }`;

/** behind the stones, low in the sky: a glow that grows while the page scrolls */
export const SKY = `{ vec2 e=(b-vec2(492.,150.))/vec2(150.,40.); if(e.y>0.) e.y*=.55; float k=uFeel.y/(1.+dot(e,e)*1.5); col+=steps(clamp(k,0.,1.),16.,d,.8)*vec3(.95,.36,.20)*.80; k=uFeel.y*.7/(1.+dot(e*3.,e*3.)*1.2); col+=steps(clamp(k,0.,1.),12.,d,.8)*vec3(.55,.42,.16); }`;

export const OVER = `{ // the fire itself: four flat colours, twelve pictures a second
  vec2 e=a-uBlaze.xy; float tall=uBlaze.z, u=-e.y/tall, T=uTick;
  float r=length(e*vec2(1.,.86)+vec2(0.,tall*.42)); float k=uHearth.w*.52/(1.+r*r/(560.*uFeel.x*uFeel.x))*smoothstep(150.*uFeel.x,24.,r)*(m<0||D>18.?1.:.30); col+=steps(k,30.,d,m<0?.75:.3)*vec3(1.,.33,.07);
  if((m<0||D>12.44)&&u>-.10&&u<1.5&&abs(e.x)<30.){ float x=e.x-uBlaze.w*u*abs(u)-sin(T*.55+e.y*.16)*1.6*u, n=vn(vec2(x*.26+3.,e.y*.17+T*.60))*.62+vn(vec2(x*.55+9.,e.y*.33+T*.95))*.38;
    float wide=(u<.20?mix(.70,1.,max(0.,u)/.20):pow(max(0.,1.-(u-.20)/.95),.9))*tall*.34; float h=(1.-abs(x)/max(wide,.6))*.95+(n-.5)*(.30+1.7*max(0.,u))-max(0.,u)*.14;
    if(h>.08) col=h<.24?vec3(.80,.10,.03):h<.46?vec3(1.05,.30,.05):h<.74?vec3(1.25,.66,.14):vec3(1.45,1.20,.62); }
  // sparks
  for(int i=0;i<8;i++){ float h=h1(vec2(float(i),7.)), life=38.+30.*h, z=T/life+h*9., s=fract(z), c=h1(vec2(floor(z),float(i)+2.)); if(c>uHearth.w*.8) continue; vec2 o=uBlaze.xy+vec2((c-.35)*12.+uBlaze.w*s*1.6+sin(s*8.+h*6.)*(2.+5.*s),-tall*.55-s*(46.+34.*h)); if(floor(a)==floor(o)) col=mix(vec3(1.5,.85,.26),vec3(.75,.16,.05),s); }
  // the dust a stone throws up
  if(uFresh.w>0.&&uFresh.z<.85) for(int i=0;i<6;i++){ float z=uFresh.z, j=float(i/2), side=i%2==0?1.:-1.; vec2 o=floor(a)+.5-uFresh.xy-vec2(side*(8.+z*(5.+6.*j)),-1.-z*(2.+2.5*j)); if(length(o*vec2(.8,1.))<(2.6-.5*j)*(1.-z)+.35) col=mix(col,vec3(.50,.25,.20)*(.6+.6*uHearth.w),.62); }
  // quiet behind the words: less contrast and less light, and no edge anywhere
  float calm=1.; for(int i=0;i<8;i++){ vec4 c=uCalm[i]; if(c.z<=c.x) continue; vec2 o=max(max(c.xy-g,g-c.zw),0.); calm*=1.-exp(-dot(o,o)/(uFeel.z*(uFeel.z<500.&&c.y<-900.?6.:1.)*(m<0||D>18.?1.6:D>14.3&&a.x>330.||a.x>327.&&a.x<394.&&a.y>228.&&a.y<270.&&D<12.9?.33:1.)))*.999; } calm=steps(calm,16.,d,.9); vec3 still_=mix(vec3(.050,.022,.088),vec3(.088,.034,.088),uFeel.y); col=mix(col*mix(.22,.12,uFeel.y)+still_*mix(.62,.55,uFeel.y),col,calm); }`;

/** a tall narrow window looks further down than the picture goes: there the ground before the robot's feet goes on, to and fro. Without this the engine would mirror the fire and the faces behind the words */
export const CUT = `if(under>0.){ float t=mod(under+1.,68.); a.y=H-1.-(t<34.?t:68.-t); t_=a; C=in_?texelFetch(tC,ivec2(a),0):vec4(0.); }`;
