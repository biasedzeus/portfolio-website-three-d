precision highp float;varying vec2 v;
// A: normal xy, distance. B: when the sun first and last reaches each point, ambient light.
// M: snow, rock tone, and where the terrain ends and the sky begins.
// Su: a sharper view of the mountain VFX AI reframes around. Upper half: normal xy, terrain or sky. Lower half: snow, rock tone, ambient light.
// top: the part of the valley it covers. topOn: how much of it to use. tip: the mountain's highest point, in the valley.
// La: the name of the current crop, lab pixels in size. fo: where an effect starts. amt: fades effects at a scene's edges.
// No: random numbers, see noise.js.
uniform sampler2D A,B,M,Ti,La,No,Su;uniform vec4 top;uniform float topOn;uniform vec2 tip,R,C,E,Pa,win0,win1,fo,lab;uniform float S,t,fx,k,gray,lt,amt;
// the random numbers at a whole-numbered point and its three neighbours
vec4 corners(vec2 i){return texture2D(No,fract((i+.5)/256.));}
float h2(vec2 i){return corners(i).r;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 c=corners(i);return mix(mix(c.r,c.g,f.x),mix(c.b,c.a,f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return r;}
// the sky is at least this wide, so an upright screen still shows the curves of the clouds and northern lights
float wide(){return max(R.x/R.y,1.);}
// one possible star per cell; each layer's grid is turned, and stars sit anywhere in their cell
vec3 stars(vec2 p,float cells,float turn,float size){
 float cs=cos(turn),sn=sin(turn);vec2 g=mat2(cs,sn,-sn,cs)*((p-.5)*vec2(R.x/R.y,1.))*cells+200.,id=floor(g);
 float r=h2(id),big=h2(id+vec2(31.,87.));big*=big*big;vec2 at=vec2(h2(id+vec2(113.,19.)),h2(id+vec2(57.,141.)))*.84+.08;
 float px=length(g-id-at)/cells*900.;
 return step(.68,r)*smoothstep(.75+1.15*big,.2,px/size*.8)*(.22+.78*big)*(.75+.25*sin(t*2.+r*900.))*mix(vec3(1.,.88,.74),vec3(.80,.89,1.),h2(id+vec2(71.,53.)));}
vec3 aurora(vec2 p){
 vec2 q=vec2((p.x-.5)*wide(),p.y);vec3 c=vec3(0.);
 for(int i=0;i<3;i++){float f=float(i);float w=q.x*(1.15+f*.35)+f*5.3;
  float fold=(vn(vec2(w*1.5+t*.10,f*7.+t*.05))-.5)*.34+(vn(vec2(w*4.2-t*.13,f*3.+t*.07))-.5)*.09;
  float hem=.47-f*.085+fold+q.x*(.07-f*.05);float h=hem-p.y;
  float x=w+fold*2.2;float ray=.38+.62*vn(vec2(x*15.+t*.28,f*9.+t*.12))*(.55+.75*vn(vec2(x*46.-t*.4,f)));
  float amp=smoothstep(.22,.70,vn(vec2(w*.95-t*.06,f*11.+t*.045)));float tall=.15+.15*vn(vec2(x*5.+t*.1,f*2.));
  float I=smoothstep(-.012,.022,h)*exp(-max(h,0.)/tall)*ray*amp;
  vec3 k=mix(vec3(.10,1.,.46),vec3(.16,.62,.86),smoothstep(.02,.20,h));k=mix(k,vec3(.60,.22,.88),smoothstep(.14,.40,h));
  c+=k*I*(1.05-f*.24);}
 return c;}
vec2 sunp(float s){return vec2(mix(.05,.95,s),.60-.47*sin(3.14159*s));}
// one frame of the valley, lit for time of day s
vec3 scene(vec2 p,float s,float fog,out float sky){
 float el=sin(3.14159*s),day=smoothstep(.0,.55,el),night=smoothstep(.02,-.38,el);
 vec2 uv=C+(p-.5)*E;float d0=texture2D(A,uv).b;uv+=Pa*(1.-min(d0,.9)/.9)*.9;
 vec4 a=texture2D(A,uv),b=texture2D(B,uv),m=texture2D(M,uv);
 vec2 tp=(uv-top.xy)/top.zw,te=min(tp,1.-tp);
 if(topOn>0.&&min(te.x,te.y)>.002){float near=topOn*smoothstep(.002,.07,min(te.x,te.y*1.5));vec3 s0=texture2D(Su,tp*vec2(1.,.5)).rgb,s1=texture2D(Su,tp*vec2(1.,.5)+vec2(0.,.5)).rgb;
  a.rg=mix(a.rg,s0.rg,near);b.b=mix(b.b,s1.b,near);m.rgb=mix(m.rgb,vec3(s1.rg,s0.b),near);}
 sky=1.-smoothstep(.12,.88,m.b);
 vec2 sp=sunp(s),q=(p-sp)*vec2(R.x/R.y,1.);float ds=length(q);
 vec3 zen=mix(mix(vec3(.17,.20,.42),vec3(.13,.36,.68),day),vec3(.012,.022,.062),night);
 vec3 hz=mix(mix(vec3(.98,.50,.24),vec3(.62,.80,.93),day),vec3(.055,.085,.19),night);
 vec3 sunc=mix(vec3(1.,.42,.12),vec3(1.,.93,.80),smoothstep(0.,.6,el));
 float up=1.-night;
 vec3 col=hz;
 if(sky>0.){
 float yy=clamp(p.y/.62,0.,1.);col=mix(zen,hz,pow(yy,mix(1.7,2.1,day)));
 float gl=(exp(-ds*2.4)*.55+exp(-ds*9.)*.6)*up;col+=sunc*gl*mix(.95,.55,day);
 // clouds are stretched by perspective and lit from the sun's side
 vec2 cp=vec2((p.x-.5)*wide(),1.)/(.70-min(p.y,.62)+.04);cp=cp*vec2(.55,.62)+vec2(t*.035+s*2.2+C.x*1.1,s*.8);
 vec2 cw=cp*1.5+(vec2(vn(cp*2.3),vn(cp*2.3+7.))-.5)*.7;float fine=fb(cp*vec2(7.,9.)+cw);
 float c1=fb(cw)+(fine-.48)*.20,cd=smoothstep(.50,.74,c1),c2=fb(cw+normalize(sp-p+.001)*.14)+(fine-.48)*.10;
 vec3 cc=mix(hz*.62+zen*.25,sunc*1.12+.05,clamp((c1-c2)*3.2+.42+gl*.5,0.,1.))*mix(1.,.20,night);
 cd*=1.-.85*night;col=mix(col,cc,cd*.80*smoothstep(.62,.30,p.y));
 col+=sunc*2.*smoothstep(.034,.028,ds)*up*(1.-cd*.55);
 if(night>.01){
  col+=night*(1.-cd)*(stars(p,34.,.42,1.)+stars(p,71.,-.93,.55))*1.5;}
 vec3 au=vec3(0.);if(night>.01){au=aurora(p)*night*smoothstep(-.02,.12,p.y+.06);col+=au*.95;}
 // the title stands between the sky and the mountains
 float ti=texture2D(Ti,p).r;vec3 tc=mix(vec3(1.,.975,.93),vec3(1.,.70,.26),smoothstep(.10,.03,ds)*.85*up)*mix(1.,.93,night);col=mix(col,tc,ti);
 }
 vec3 fc=mix(hz*.86,zen*.6+hz*.4,.35)+sunc*exp(-ds*2.6)*.38*up;
 vec3 g=col;float ss=clamp(s,0.,1.),A1=3.14159*ss;vec3 l=normalize(vec3(-cos(A1),-.30,sin(A1)*.62+.02));
 if(sky<1.){
 // terrain
 vec3 n=vec3(a.rg*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float dist=a.b*a.b/.9604*2900.;float z=265.+((1.-2.*uv.y)*.30+.07)*dist;
 float vis=smoothstep(b.r-.035,b.r+.02,ss)*(1.-smoothstep(b.g-.02,b.g+.035,ss))*step(b.r,b.g+.01);
 float df=max(0.,dot(n,l))*vis*up;// grain finer than a pixel would crawl as the camera moves
 float px=R.x/E.x;float dn=mix(.5,vn(uv*vec2(2900.,1630.)),smoothstep(1500.,4200.,px))*.6+mix(.5,vn(uv*vec2(1300.,730.)),smoothstep(700.,1900.,px))*.4;
 float sn=m.r;vec3 rock=mix(vec3(.070,.064,.064),vec3(.235,.200,.165),clamp(m.g+(dn-.5)*.30,0.,1.));
 rock=mix(rock,mix(vec3(.060,.070,.036),vec3(.135,.120,.070),m.g),smoothstep(.55,.80,n.z)*smoothstep(225.,130.,z));
 vec3 al=mix(rock,vec3(.83,.87,.93)*(.93+.10*dn),sn);
 vec3 amb=mix(zen*.8+hz*.35,vec3(.045,.065,.13),night)*(.25+.95*b.b);
 // Lumen: cloud shadow slides off the range and the sun reaches the peaks
 if(fx==4.){float full=df;float cs=fb(vec2(uv.x*3.1-k*2.1,uv.y*2.6+z*.004+k*.35)+4.7);df*=mix(.10,1.,smoothstep(.40,.60,cs+(k-.45)*.55));df=mix(full,df,amt);}
 // snow and rock pick up the glow overhead
 vec3 gl2=night*vec3(.05,.34,.20)*(.55+.45*sin(t*.35+uv.x*5.))*max(0.,n.z*.55+.35)*b.b;
 g=al*(df*sunc*mix(3.3,2.9,day)+amb*1.25+gl2);
 g=mix(g,vec3(dot(g,vec3(.3,.6,.1))),.08);
 float f=1.-exp(-max(0.,dist-160.)/1750.);
 float mist=fb(vec2(uv.x*7.+t*.05,uv.y*16.-t*.01))*exp(-max(0.,z-(70.+fog*170.))/(26.+fog*40.))*smoothstep(150.,900.,dist);
 f=clamp(f+mist*(.75+fog*1.5),0.,.96);
 g=mix(g,fc,f);
 g=mix(g,col,sky);}
 // wind tears loose snow off the tip; w is in metres, downwind and down from it
 vec2 w=(C+(p-.5)*E+Pa*.23-tip)/vec2(.011,.0195);
 if(topOn>0.&&w.x>-.05&&w.x<4.2&&abs(w.y)<1.5){
  float s1=max(w.x,0.),wide1=.05+.24*s1,yc=.06-.05*s1+.10*s1*(vn(vec2(s1*.9-t*.8,3.))-.5);
  float y1=(w.y-yc)/wide1,n1=fb(vec2(s1*1.5-t*1.5,w.y*3.4+t*.12)),n2=fb(vec2(s1*4.2-t*3.1,w.y*9.));
  float d1=exp(-y1*y1*1.6)*smoothstep(.30,.72,n1*.72+n2*.36)*smoothstep(-.05,.12,w.x)*exp(-s1*.62)*smoothstep(4.2,2.6,s1);
  g=mix(g,sunc*up*.95+zen*.45+hz*.18,min(.85*d1*topOn,.8));}
 return g;
}
float zAt(vec2 uv){float b=texture2D(A,uv).b;float d=b*b/.9604*2900.;return 265.+((1.-2.*uv.y)*.30+.07)*d;}
void main(){
 float sky;vec3 c;
 // Upframe: the mountains start out low resolution, and each block splits into finer ones at its own moment.
 // Blocks are fixed to the valley, so they do not shimmer as the camera moves.
 if(fx==7.){vec2 uv=C+(v-.5)*E,g=vec2(.0045,.0080);float lv=floor(k*4.-h2(floor(uv/g)));sky=1.;
  if(lv<3.){g/=exp2(max(lv,0.));c=scene(((floor(uv/g)+vec2(.5,.9))*g-C)/E+.5,S,0.,sky);}
  if(sky>.5)c=scene(v,S,0.,sky);else if(amt<1.)c=mix(scene(v,S,0.,sky),c,amt);}
 else if(fx==6.){float rad=length((v-fo)*vec2(R.x/R.y,1.));c=scene(v,S,0.,sky);float m=smoothstep(0.,.02,k-rad);
  if(m>0.){float cs=max(7.,R.x/150.);mat2 r=mat2(.866,.5,-.5,.866);vec2 g=r*(v*R)/cs,ce=(floor(g)+.5);vec2 cp=(ce*cs)*r/R;float sk;vec3 o=scene(cp,S,0.,sk);float l=dot(o,vec3(.3,.59,.11));float dd=length(g-ce);vec3 ink=mix(vec3(.10,.10,.36),vec3(.92,.22,.36),step(ce.y*cs/R.y,.52)*0.+smoothstep(.2,.55,o.r-o.b+.25));vec3 pr=mix(vec3(.985,.95,.88),ink,smoothstep(.08,-.08,dd-.74*sqrt(clamp(1.08-l,0.,1.))));c=mix(c,pr,m);}}
 else if(fx==2.){bool in1=all(greaterThan(v,win0))&&all(lessThan(v,win1));c=scene(v,S,0.,sky);if(!in1){c=mix(c,mix(vec3(dot(c,vec3(.3,.6,.1))),c,.4)*.55,amt);}
  vec2 e=max(win0-v,v-win1)*R;float o=max(e.x,e.y);float w=R.y/360.;c=mix(c,vec3(1.),smoothstep(w,0.,abs(o)-w*.35)*amt);vec2 cn=min(abs(v-win0),abs(v-win1))*R;if(max(cn.x,cn.y)<w*3.4)c=mix(c,vec3(1.),amt);
  vec2 lp=((v-win0)*R-w*5.)/lab;if(all(greaterThan(lp,vec2(0.)))&&all(lessThan(lp,vec2(1.))))c=mix(c,mix(c*.12,vec3(1.),texture2D(La,lp).r),amt);}
 else if(fx==3.){c=scene(v,S,(1.-k)*amt,sky);}
 else{c=scene(v,S,0.,sky);
  vec2 uv=C+(v-.5)*E;float d0=texture2D(A,uv).b;uv+=Pa*(1.-min(d0,.9)/.9)*.9;
  if(fx==5.){float up=1.5/R.y*E.y*1.3,q=0.;for(int i=-3;i<4;i++){float o=float(i)*up;q+=step(.5,1.-texture2D(M,uv+vec2(0,o)).b);}float ln=smoothstep(3.5,0.,abs(q-3.5))*step(.5,q)*step(q,6.5);float on=step(uv.x,k)*amt;
   float hd=exp(-abs(uv.x-k)/E.x*28.)*step(uv.x,k+.004);c+=vec3(1.,.58,.18)*ln*on*(.9+hd*3.);float bar=step(.12,fract(uv.x*58.));c=mix(c,c+vec3(.55,.24,.05)*bar*.42*smoothstep(1.,.45,v.y),(1.-sky)*on);}
  // GraniteStack: a surveyor's drawing, shaded and contoured, that turns into the mountain
  if(fx==8.){float w=k-(v.x*.8+.05)-.10*vn(v*7.);vec2 e=E*1.1/(R*900./R.y);
   vec3 na=texture2D(A,uv).rgb;float sd=clamp((na.r-.5)*1.5+.55-(na.g-.5)*.4,0.,1.);
   float z=zAt(uv),gap=18.,slope=max(abs(zAt(uv+vec2(0.,e.y*1.5))-zAt(uv-vec2(0.,e.y*1.5)))/3.,.35);
   float ln=smoothstep(1.15,.45,abs(fract(z/gap)-.5)*-gap/slope+gap*.5/slope);
   float edge=abs(texture2D(M,uv+vec2(0.,e.y)).b-texture2D(M,uv-vec2(0.,e.y)).b);
   vec3 pl=mix(vec3(.030,.105,.235),vec3(.115,.300,.520),sd);pl=mix(pl,vec3(.80,.90,1.),clamp(ln*.55+edge,0.,.9));
   float land=1.-sky,m=smoothstep(.0,-.012,w)*land*amt;c=mix(c,pl,m);c+=vec3(1.,.6,.25)*exp(-abs(w)*90.)*land*amt;}
  if(fx==9.){vec2 g=uv*vec2(210.,118.);vec2 id=floor(g);float r=h2(id+7.);float z=zAt(uv);float d=texture2D(A,uv).b;float on=step(.925,r)*smoothstep(235.,150.,z)*step(d,.80)*step(.10,d);float a=smoothstep(r*9.-8.1,r*9.-7.95,k);vec2 o=(fract(g)-.5+(vec2(h2(id),h2(id+3.))-.5)*.8);c+=vec3(1.,.66,.26)*on*a*(exp(-dot(o,o)*26.)*3.6+exp(-dot(o,o)*6.)*.22)*(1.-sky)*amt;}
 }
 // finish: exposure, print grain, and a darker foreground for the words
 c=c/(1.+max(max(c.r,c.g),c.b)*.16)*1.12;c=pow(max(c,0.),vec3(.80));
 float lo=smoothstep(.56,.90,v.y);c*=1.-.78*lo;float cs=length((v-vec2(.13,.76))*vec2(min(1.,R.x/R.y*.8),1.45));c=mix(c,c*vec3(.26,.28,.32),smoothstep(.50,.10,cs)*.92);if(R.x<R.y)c*=1.-.66*smoothstep(.40,.60,v.y);c*=1.-.24*smoothstep(.16,.0,v.y);
 c+=(h2(floor(gl_FragCoord.xy)+floor(fract(t*vec2(11.3,17.9))*256.))-.5)*.016;
 c=mix(c,vec3(dot(c,vec3(.32,.56,.12)))*1.04,gray);c*=lt;
 gl_FragColor=vec4(c,1.);}
