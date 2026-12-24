/* The lines of GLSL that belong to the summit: the sea of cloud, the sun and what it does to stones, ice and snow. They are put into the shared shader of src/world. */
import { DECK, PUFF } from "./clouds";
const f = (n: number) => (Number.isInteger(n) ? `${n}.` : `${n}`);
const TOP = `
uniform sampler2D uPuffs;   // the sea of cloud as a height: height, facing right and away, how open it lies
uniform vec4 uEye;          // height of the eye, columns the cloud has drifted, 0 to 1 how much sun, 0 to 1 how much day
uniform vec3 uSunTo;        // towards the sun
uniform vec4 uSpot;         // column and row of the sun, height the light has come down to, strength of the glow
uniform vec4 uHeap[6];      // the six cairns of the way: place, size (below 0: nobody has built it, it does not glow)
uniform vec4 uGlint[10];    // where ice flashes: column, row, strength
uniform vec4 uPage;         // last row of the window, last column and last row of the words, 1 when they stand beside the picture
const float CT=${f(DECK.top)},CL=${f(DECK.low)},TILE=${f(PUFF.tile)};
vec4 puff(vec2 p,float l){ return textureLod(uPuffs,(p+vec2(uEye.y,0.))/TILE,l); }
/* one point of the cloud: its colour. dn: how steep the look goes down */
bool cloud(vec2 a,float d,float D,out vec3 c,out float at_){
  float dn=(a.y+.5-ROWH)/F; c=vec3(0.); at_=1e5; if(dn<.0018) return false; float tx=(a.x+.5-COLH)/F, e=uEye.x, d0=(e-CT)/dn, d1=min((e-CL)/dn,9000.); if(d0>D||d0>7000.) { if(d0>D) return false; }
  float w=(d1-d0)/20., t=d0, u=d0, l=max(0.,.75+log2(d0/F*${f(PUFF.size)}/TILE)); bool in_=false;
  for(int i=0;i<=20;i++){ t=d0+w*float(i); float h=mix(CL,CT,puff(vec2(tx*t,t),l).r); if(e-dn*t<h){ in_=true; break; } u=t; }
  for(int i=0;i<5;i++){ float m=(u+t)*.5; if(e-dn*m<mix(CL,CT,puff(vec2(tx*m,m),l).r)) t=m; else u=m; }
  if(t>D) return false; at_=t; vec2 p=vec2(tx*t,t); vec4 q=puff(p,l); float z=mix(CL,CT,q.r); vec3 n=vec3(q.gb*2.-1.,0.); n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));
  // low sun behind it: edges burn, the side towards us lies in the shade, and every heap throws a long shadow over the next
  vec2 L=normalize(uSunTo.xy); float sl=max(.05,uSunTo.z), nl=dot(n,normalize(vec3(L,sl+.12))), s=1.; for(int i=0;i<7;i++){ float r=8.*pow(1.75,float(i)); float h=mix(CL,CT,puff(p+L*r,max(l,float(i)*.35)).r); s=min(s,smoothstep(5.,-2.,h-(z+sl*r))); }
  // two peaks stand in front of the sun: their shadows run over the whole sea
  for(int i=0;i<3;i++){ vec3 k=i==0?vec3(-260.,2100.,46.):i==1?vec3(430.,1900.,60.):vec3(-1150.,2300.,90.); vec2 v=p-k.xy; float al=-dot(v,L), si=abs(dot(v,vec2(L.y,-L.x))); s*=1.-.62*smoothstep(1.,.72,si/(k.z*max(.02,1.-al/3300.)))*step(0.,al); }
  float lane=exp(-pow((a.x-uSpot.x)/(80.+.6*(a.y-ROWH)),2.)), far=1.-exp(-t/900.), k=smoothstep(-.42,.62,nl)*mix(.10,1.,s)*.92+.16*smoothstep(.5,.9,q.r)*s; k=k*mix(.82,1.20,lane)*uEye.z*(.40+.60*smoothstep(.15,.75,q.a))+.10*q.a;
  vec3 lo=mix(uHour[12],uHour[11],far), hi=mix(uHour[14],uHour[13],far), mid=mix(lo,hi,.46); lo*=.62+.50*smoothstep(.1,.8,q.a); k=steps(clamp(k,0.,1.),7.,d,.62); c=k<.5?mix(lo,mid,k*2.):mix(mid,hi,k*2.-1.); c+=HALO*lane*steps(smoothstep(.55,1.,k)*uEye.z,4.,d,.6)*.55;
  float fog=1.-exp(-t/3600.); c=mix(c,mix(AIR,SKY0,.45),steps(fog,10.,d,.8)*.86); return true; }
`;
const LIT = `
  float day_=uEye.w; 
  if(m==4){ // ice: it lets the sun through
    alb=mix(vec3(.40,.60,.80),vec3(.62,.74,.80),day_); li+=vec3(.10,.13,.22)*(1.-day_)*(.6+.8*N.z); float thin=1.-abs(dot(N,normalize(P+vec3(0.,7.,0.)))); li+=KEY*uEye.z*(.16+.42*steps(thin,4.,d,.5))*smoothstep(uSpot.z-.3,uSpot.z+.3,P.z+uEye.x); }
  if(m==5){ float g=0.; for(int i=0;i<6;i++){ vec3 v=uHeap[i].xyz-P; if(uHeap[i].w>0.&&dot(v,v)<uHeap[i].w*uHeap[i].w*.5) g=1.; } float s5=steps(clamp(dot(N,vec3(-.30,-.55,.78))*.55+.5,0.,1.),4.,d,.4); if(g>0.){ alb=mix(vec3(1.,.42,.12),vec3(1.,.82,.52),s5); li=vec3(1.45); } else alb=vec3(.60,.44,.36); }
  else for(int i=0;i<6;i++){ float R=uHeap[i].w; if(R<=0.) continue; vec3 v=uHeap[i].xyz-P; float r=length(v), q=R*1.15; if(r>q*5.) continue; float k=steps(max(0.,dot(N,v)/r*.8+.2)*1.5*(1.-.55*day_)/(1.+r*r/(q*q))*smoothstep(q*5.,q*2.,r),7.,d,.5); li+=k*mix(vec3(1.,.30,.09),vec3(1.,.66,.34),min(1.,k)); }
`;
/* high thin cloud, lit from below, and the rays */
const SKY = `{ float up=(ROWH-b.y); vec2 q=vec2(b.x*.0065+up*.004-uEye.y*.0004,up*.052); float n=fb(q+3.)+.35*fb(q*vec2(3.1,2.3)+9.); float k=steps(smoothstep(.66,.98,n),3.,d,.8)*smoothstep(16.,60.,up); col=mix(col,mix(SKY0,SKY1,.35)*1.06,k*.30);
  vec2 v=b-uSpot.xy; float r=length(v), an=atan(v.y,v.x), ray=vn(vec2(an*7.,uTick*.010))*.6+vn(vec2(an*17.,4.+uTick*.013))*.4; float k2=steps(smoothstep(.42,.80,ray)*exp(-r/95.)*step(18.,r)*uSpot.w,7.,d,.8); col+=HALO*k2*.42; }`;
const OVER = `
  { // the lantern has been drawn already, in front of everything
    bool lan=l.x>=0.&&l.x<LW&&l.y>=0.&&l.y<LH&&texelFetch(tL,ivec2(l),0).a>.3; if(lan){ D=7.; m=6; }
    vec3 cc; float at_; if(a.y>ROWH&&cloud(a,d,D,cc,at_)){ col=cc; m=-2; D=at_; }
    // banks of cloud far out: the edge of the sea is not a ruler
    if(m<0) for(int i=0;i<2;i++){ float fi=float(i), x=b.x+fi*217.+uEye.y*(2.-fi), g0=vn(vec2(x*.011,fi*7.+2.)), hp=0.; for(int j=0;j<3;j++){ float w0=j==0?46.:j==1?21.:9., o0=x/w0+fi*.37+float(j)*.31, cell=floor(o0), q0=fract(o0)*2.-1.; hp+=sqrt(max(0.,1.-q0*q0))*(j==0?6.:j==1?4.:2.2)*h1(vec2(cell,float(j)*5.+fi)); }
      float e0=a.y-(ROWH+2.+fi*5.-hp*smoothstep(.25,.75,g0)); if(e0<0.||e0>9.) continue; float side=clamp(1.-abs(x-fi*217.-uEye.y*(2.-fi)-uSpot.x)/260.,0.,1.), k0=steps(clamp(exp(-e0/2.2)*(.35+.65*side)*uEye.z+.12,0.,1.),5.,d,.5); vec3 c0=mix(mix(uHour[11],AIR,.45),mix(uHour[13],SKY0,.4),k0); col=mix(col,c0,steps(1.-smoothstep(3.,9.,e0),5.,d,.8)); }
    // mist lies on the far edge of the sea
    float edge_=exp(-abs(a.y-ROWH-1.)/5.5)*(m<0?1.:0.); col=mix(col,mix(AIR,SKY0,.7),steps(edge_,6.,d,.8)*.62);
    // the glow of the sun eats a little of every edge in front of it
    vec2 v=(a+.5-uSpot.xy); float r=length(v), gl=uSpot.w*(.62/(1.+r*r/900.)+.20*exp(-r/110.)); if(m>=0&&m!=6) gl*=D<30.?.20:.7; float k=steps(clamp(gl,0.,1.),D<30.?14.:22.,d,D<30.?.18:.75); if(m!=6) col+=HALO*k*.95;
    // small cairns shine, also by day
    for(int i=0;i<6;i++){ float R=uHeap[i].w; if(R<=0.||m==6) continue; float Dk=away(uHeap[i].xyz); vec2 e=pic(uHeap[i].xyz,Dk); float s=max(4.,R*F/Dk*.62), rr=length(a+.5-e)/s; if(rr>7.||D<Dk*.90) continue; float g=.42*(1.-.45*uEye.w)/(1.+rr*rr*.85)*smoothstep(7.,1.5,rr); col+=steps(g,24.,d,.75)*vec3(1.,.42,.12)*1.3; }
    // behind the words it stays light and even
    { float q=(1.-smoothstep(uPage.y-10.,uPage.y+44.,a.x))*(1.-smoothstep(uPage.z-6.,uPage.z+16.,a.y))*uPage.w*step(ROWH-46.,a.y); if(m<0) col=mix(col,mix(SKY0,SKY1,.42)*.97,steps(q*smoothstep(ROWH-46.,ROWH-20.,a.y),7.,d,.9)*.50); }
    // a breath of snow dust: it runs over the ground and off the edge, in the light
    if(!hush) for(int k2=0;k2<3;k2++){ float fk=float(k2), cs=15.+9.*fk; float gust=vn(vec2(uTick*.021+fk*4.,1.))+.25; vec2 p=a+vec2(-uTick*(1.5+fk*1.1),uTick*(.22+.12*fk)+3.*sin(uTick*.07+fk*2.+a.x*.02)); vec2 ci=floor(p/cs), pp=floor(vec2(h1(ci+fk*13.),h1(ci+fk*29.+3.))*(cs-2.)), e=p-ci*cs-pp; float low=smoothstep(uSpot.y+20.,uPage.x-34.,a.y); if(e.x>=0.&&e.x<(k2==2?2.:1.)&&e.y>=0.&&e.y<1.&&h1(ci+fk*7.)<.34*gust*low) col=mix(col,SNOW*(.55+.75*uEye.z),.72); }
    // ice flashes
    for(int i=0;i<10;i++){ vec3 g=uGlint[i].xyz; if(g.z<=.02) continue; vec2 e=abs(a-floor(g.xy)); float o=max(e.x,e.y), q=min(e.x,e.y); if(o<.5) col=mix(col,vec3(1.7,1.5,1.2),min(1.,g.z*1.6)); else if(q<.5&&o<1.+floor(g.z*3.6)) col=mix(col,vec3(1.5,1.2,.85),(.9-.22*o)*g.z); }
    float out_=smoothstep(24.,1.,uPage.x-a.y); col=mix(col,DEEP,steps(out_,9.,d,.85)*.94); }
`;
export const lights = (col: number, row: number, lamp: { w: number; h: number }) => ({ top: `const float COLH=${f(col)},ROWH=${f(row)},LW=${f(lamp.w)},LH=${f(lamp.h)};${TOP}`, lit: LIT, sky: SKY, over: OVER });

/* the ground: snow that the wind has combed, bare rock where it was swept away */
export const PAINT = [`uniform vec4 uRim; float fb3(vec3 p){ return n3(p)*.55+n3(p*2.1+7.)*.29+n3(p*4.3+3.)*.16; }`, `
  if(id==2){ float s=fb3(vec3(W.xy*.62,2.))+.30*(fb3(vec3(W.xy*2.3,9.))-.5), sc=1.+max(0.,vFar-9.)*.05; float st=fb3(vec3(W.xy*.30+W.z*.12,W.z*.55)); bool snow=(vFar<11.?N.z>.52:st+.30*(.62-N.z)*1.4<.62)&&s>.345-.22*smoothstep(10.,30.,vFar);
    if(snow){ m=1; vec2 w=vec2(W.x*.5+W.y*1.9,W.x*1.7-W.y*.35)/sc; float a0=n3(vec3(w*1.7,1.)), a1=n3(vec3(w*1.7+vec2(.25,0.),1.)), a2=n3(vec3(w*1.7+vec2(0.,.25),1.)); N=normalize(N+vec3((a1-a0)*1.1,(a2-a0)*1.5,0.)); c=vec3(.600,.700,.870)*(.95+.08*n3(vec3(w*6.,2.))); if(s<.365-.22*smoothstep(10.,30.,vFar)) c*=.80; }
    else { m=0; float g=exp2(floor(log2(uLens.x/(max(1.,vFar)*7.))+.5)), n=n3(W*g*vec3(1.,1.,2.4)); c=vec3(.082,.070,.108)*(n<.38?.72:n>.66?1.35:1.); } }
  else if(m==0&&vFar<14.&&N.z>.46&&fb3(W*vec3(2.6,2.6,5.))>.43){ m=1; c=vec3(.600,.700,.870)*(.9+.12*n3(W*9.)); }
`] as const;
/* what the sun does to the finished drawing: it comes down the stones from above, burns along every edge that stands against it, and reaches a little round the corners */
export const AFTER = ["uniform vec4 uRim,uRim2;", `
  if(C.r+C.g>0.&&m!=5){ float z=uRim2.y-(float(a.y)+.5-uLens.z)/uLens.x*D, down=smoothstep(uRim2.x-.14*(1.+D*.05),uRim2.x+.14*(1.+D*.05),z), up_=uRim.z; vec3 q=vec3(n.x,-n.z,n.y);
    sun=(1.-exp(-sun*(m==1||m==2?5.2:2.6)))*(put?up_:1.); float wrap=smoothstep(-.62,.35,dot(q,uSunAt3)); if(m!=1&&m!=2) sun=max(sun,.30*wrap*up_);
    vec2 go=uRim.xy-vec2(a)-.5; float far=length(go); go/=max(far,1.); float rim=0.; ivec2 one=ivec2(round(go*1.05)), two=ivec2(round(go*2.1)); float d1=dec(un(texelFetch(gS,a+one,0).b).rg), d2=dec(un(texelFetch(gS,a+two,0).b).rg); if(put){ vec4 Z1=texelFetch(kC,a+one,0),Z2=texelFetch(kC,a+two,0); d1=Z1.r+Z1.g>0.?D:d1; d2=Z2.r+Z2.g>0.?D:d2; } else { vec4 Z1=texelFetch(kC,a+one,0); if(Z1.r+Z1.g>0.&&dec(Z1.rg)<D) d1=0.; }
    float gap=.35+.05*D; if(d1>D+gap) rim=1.; else if(d2>D+gap) rim=.5; rim*=up_*(.40+.75*exp(-far/70.)); if(rim>.05&&k<.9) A.rgb=mix(A.rgb,sqrt(A.rgb),.35); sun=max(sun,rim); if(rim>.2) A.rgb=mix(A.rgb,vec3(1.,.90,.72),min(.92,rim*1.15));
    sun=clamp(sun*down,0.,1.); }
`] as const;
