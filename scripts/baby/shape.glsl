// The baby as formulas: what the models are made from.
uniform vec4 J[24]; uniform vec4 C[33]; uniform vec4 H; // H: tilt, head scale, features 0..1, finger length
uniform vec4 B,D,E,G,K; 
// B eye angle, eye (0 dark, 1 shut, 2 open), ear height, ear size · D brow, hair, lashes, yawn · E lanugo, vernix, wrinkles, see-through · G spine, soft spot, fingernails, toenails · K toes, yolk sac, cord twist, red
#define CHEST J[0]
#define BELLY J[1]
#define BUM J[2]
#define HEAD J[3]
#define NECK J[4]
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float cap(vec3 p,vec4 a,vec4 b){ vec3 pa=p-a.xyz,ba=b.xyz-a.xyz; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-mix(a.w,b.w,h); }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0<1e-4?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1; }
float ball(vec3 p,vec3 c,float r){ return length(p-c)-r; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 headLocal(vec3 p){ vec3 q=p-HEAD.xyz; q.xy=rot(H.x)*q.xy; return q/HEAD.w; }

float head(vec3 q){
  vec3 m=vec3(q.xy,abs(q.z)); float ch=H.y;
  float d=ell(q-vec3(.05,.10,0),vec3(1.,.93,.96));
  d=smin(d,ball(m,vec3(-.38,-.40,.30+.05*ch),.27+.15*ch),.32);
  d=smin(d,ball(q,vec3(-.60,-.62,0),.17),.28);
  if(H.z>.05) d=smin(d,ball(q,vec3(-.985+.09*(1.-H.z),-.20,0),.085*H.z),.09);
  if(B.w>.05){ vec3 e=m-vec3(.12,B.z,.93-.35*max(0.,-B.z-.16)); e.xy=rot(-.2)*e.xy;
    float ear=ell(e,vec3(.17,.21,.10)*B.w); ear=smax(ear,-ell(e-vec3(-.02,.01,.10)*B.w,vec3(.09,.12,.06)*B.w),.06*B.w); d=smin(d,ear,.04); }
  return d*HEAD.w;
}
float hand(vec3 p,vec4 el,vec4 h,float s){
  vec3 f=normalize(h.xyz-el.xyz), z=normalize(vec3(.25,0,s)-f*dot(vec3(.25,0,s),f)), n=cross(z,f)*s;
  vec3 q=p-h.xyz; q=vec3(dot(q,f),dot(q,n),dot(q,z))/h.w;
  float d=ell(q-vec3(.35,0,0),vec3(.95,.85,.5));
  for(int i=0;i<4;i++){ float y=(float(i)-1.5)*.43; float L=H.w*(1.-.12*abs(float(i)-1.3));
    float o=.95*min(1.,.45+1.4*H.w); vec4 a=vec4(o,y*.95,.08,.24),b=vec4(o+.75*L,y*1.02,-.02,.225),c=vec4(o+1.15*L,y*.95,(s>0.?-.42:-.12)*L,.2); // the far hand is seen from its palm, so its fingers curl less
    d=smin(d,min(cap(q,a,b),cap(q,b,c)),.09); }
  float th=min(1.,.3+1.6*H.w);
  float t=min(cap(q,vec4(.1,.6*th,-.1,.27),vec4(.65,1.1*th,-.15,.24)),cap(q,vec4(.65,1.1*th,-.15,.24),vec4(1.1,1.15*th,-.2,.2)));
  return smin(d,t,.12)*h.w;
}
float foot(vec3 p,vec4 an,vec4 to,float s){
  vec3 f=normalize(to.xyz-an.xyz); vec3 z=normalize(vec3(0,.25,s)-f*dot(vec3(0,.25,s),f)); 
  vec3 heel=an.xyz-f*to.w*.55;
  float d=smin(ball(p,heel,to.w*.95),cap(p,vec4(an.xyz,to.w*.8),to),to.w);
  d=smin(d,cap(p,vec4(to.xyz-z*to.w*.4,to.w*.75),vec4(to.xyz+z*to.w*.5,to.w*.65)),to.w*.6);
  for(int i=0;i<5;i++){ float t=float(i)/4.; vec3 c=to.xyz+z*to.w*mix(-1.,1.05,t)+f*to.w*(1.15-.5*t*t)*K.x;
    d=smin(d,ball(p,c,to.w*mix(.44,.27,t)),to.w*.14); }
  return d;
}
// Where a limb stops being one skin with the body, in its own thicknesses from the shoulder or hip.
#define NEAR 1.4
#define FAR 3.1
float limb(vec3 p,float body,vec4 a,vec4 b,vec4 c,float end,float k){
  float l=smin(cap(p,a,b),cap(p,b,c),.07); l=smin(l,end,.05);
  float near=smoothstep(a.w*NEAR,a.w*FAR,length(p-a.xyz));
  return smin(body,l,mix(k,.012,near));
}
// The body and head, without the arms and legs.
float trunk(vec3 p){
  float b=smin(cap(p,CHEST,BELLY),cap(p,BELLY,BUM),.2);
  b=smin(b,cap(p,NECK,CHEST),.45);
  b=smin(b,smin(cap(p,J[21],J[22]),cap(p,J[22],J[23]),.05),.12);                                // the last of the tail, at week 8
  float h=head(headLocal(p));
  return smin(b,h,.07);
}
float baby(vec3 p){
  float d=trunk(p);
  d=limb(p,d,J[5],J[6],J[7],hand(p,J[6],J[7],1.),.2);
  d=limb(p,d,J[8],J[9],J[10],hand(p,J[9],J[10],-1.),.2);
  d=limb(p,d,J[11],J[12],J[13],foot(p,J[13],J[14],1.),.12);
  d=limb(p,d,J[15],J[16],J[17],foot(p,J[17],J[18],-1.),.12);
  return d;
}
// One part by itself (0 the body and head, 1 and 2 the arms, 3 and 4 the legs), softened only where it joins the body.
// So a hand on a cheek is a hand and a cheek, not one skin.
float own(vec3 p,int id){
  float T=trunk(p), d=T;
  for(int i=1;i<5;i++){
    if(id!=0&&id!=i) continue;
    int o=i==1?5:i==2?8:i==3?11:15; vec4 a=J[o],b=J[o+1],c=J[o+2]; float s=(i==1||i==3)?1.:-1.;
    float l=smin(cap(p,a,b),cap(p,b,c),.07); l=smin(l,i<3?hand(p,b,c,s):foot(p,c,J[o+3],s),.05);
    float far=smoothstep(a.w*NEAR,a.w*FAR,length(p-a.xyz)), joined=smin(d,l,mix(i<3?.2:.12,.012,far)); // as limb() has it
    d=mix(joined,id==0?d:l,smoothstep(.6,1.,far));
  }
  return d;
}
// Which part a point is on (0 the body, then each leg), and how far from the hip, so a line can fade in from there.
vec2 part(vec3 p){
  float best=min(min(cap(p,CHEST,BELLY),cap(p,BELLY,BUM)),min(min(cap(p,NECK,CHEST),head(headLocal(p))),min(cap(p,J[21],J[22]),cap(p,J[22],J[23])))); vec2 r=vec2(0.);
  float d; vec4 a;
  #define PART(D,A,I,LO,HI) d=D; a=A; if(d<best){ best=d; r=vec2(I,smoothstep(a.w*LO,a.w*HI,length(p-a.xyz))); }
  // the arms already stand clear of the body, so they take no seam
  PART(min(min(cap(p,J[5],J[6]),cap(p,J[6],J[7])),hand(p,J[6],J[7],1.)),J[5],9.,1.,2.)
  PART(min(min(cap(p,J[8],J[9]),cap(p,J[9],J[10])),hand(p,J[9],J[10],-1.)),J[8],9.,1.,2.)
  PART(min(min(cap(p,J[11],J[12]),cap(p,J[12],J[13])),foot(p,J[13],J[14],1.)),J[11],3.,2.,2.9)
  PART(min(min(cap(p,J[15],J[16]),cap(p,J[16],J[17])),foot(p,J[17],J[18],-1.)),J[15],4.,2.,2.9)
  return r;
}
vec2 cord(vec3 p){ float d=1e3,t=0.; for(int i=0;i<32;i++){ vec3 pa=p-C[i].xyz,ba=C[i+1].xyz-C[i].xyz; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); float e=length(pa-ba*h); if(e<d){d=e;t=mix(C[i].w,C[i+1].w,h);} } return vec2(d,t); }
float yolk(vec3 p){ return K.y<.02?1e3:min(ball(p,J[19].xyz,J[19].w*K.y),cap(p,vec4(J[19].xyz,.018),vec4(C[1].xyz,.018))); }
float hash(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5); }
float noise(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
// How near a point is to a nail: x on the fingers, y on the toes. In nail widths.
vec2 nails(vec3 p){ vec2 n=vec2(9.);
  for(int s=0;s<2;s++){ vec4 el=s==0?J[6]:J[9],h=s==0?J[7]:J[10]; float sg=s==0?1.:-1.;
    vec3 f=normalize(h.xyz-el.xyz), z=normalize(vec3(.25,0,sg)-f*dot(vec3(.25,0,sg),f)), nn=cross(z,f)*sg; vec3 q=p-h.xyz; q=vec3(dot(q,f),dot(q,nn),dot(q,z))/h.w;
    for(int i=0;i<4;i++){ float y=(float(i)-1.5)*.43,L=H.w*(1.-.12*abs(float(i)-1.3)); float o=.95*min(1.,.45+1.4*H.w); n.x=min(n.x,length((q-vec3(o+.98*L,y,.20-.10*L))*vec3(.8,1.2,1.))/.17); }
    vec4 an=s==0?J[13]:J[17],to=s==0?J[14]:J[18]; f=normalize(to.xyz-an.xyz); z=normalize(vec3(0,.25,sg)-f*dot(vec3(0,.25,sg),f)); vec3 u=cross(z,f)*sg; u*=sign(u.y);
    for(int i=0;i<5;i++){ float t=float(i)/4.; vec3 c=to.xyz+z*to.w*mix(-1.,1.05,t)+f*to.w*(1.15-.5*t*t)*K.x; float R=to.w*mix(.44,.27,t); n.y=min(n.y,length(p-c-normalize(u+f*.7)*R)/(R*.62)); }
  } return n; }
float cr(){ return J[20].w; }
vec2 map(vec3 p){ vec2 r=vec2(baby(p),1.); float c=cord(p).x-cr(); if(c<r.x) r=vec2(c,2.); float y=yolk(p); if(y<r.x) r=vec2(y,3.); return r; }
