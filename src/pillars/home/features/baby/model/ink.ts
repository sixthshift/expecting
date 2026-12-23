// The second pass: outlines, shading and colour, from what the first pass found (viewer.ts).
export const ink = `
uniform sampler2D N,M; uniform vec2 res; uniform float lw; uniform vec4 E,K; out vec4 o;
void main(){
  ivec2 P=ivec2(gl_FragCoord.xy), mx=ivec2(res)-1;
  vec4 c=texelFetch(N,P,0); vec4 m=texelFetch(M,P,0); bool in_=c.w<50.;
  float outer=0.,inner=0.,crease=0.,cnt=0.,id0=m.x;
  for(int k=0;k<3;k++){ float r=lw*(k==0?.35:k==1?.6:.85);
    for(int i=0;i<16;i++){ float a=float(i)*.3927; vec2 d=vec2(cos(a),sin(a))*r;
      ivec2 pa=clamp(P+ivec2(round(d)),ivec2(0),mx);
      vec4 A=texelFetch(N,pa,0),B=texelFetch(N,clamp(P-ivec2(round(d)),ivec2(0),mx),0);
      bool a_=A.w<50.,b_=B.w<50.; id0=max(id0,texelFetch(M,pa,0).x);
      if(a_!=in_) cnt+=1.;
      if(in_&&a_&&b_&&k<2){ float dd=abs(A.w+B.w-2.*c.w); inner=max(inner,smoothstep(.02,.05,dd));
        crease=max(crease,smoothstep(.28,.62,1.-dot(A.xyz,B.xyz))*.85); }
    } }
  inner=max(inner,m.w); outer=smoothstep(1.,9.,cnt); if(id0>2.5) outer*=.6;
  vec3 ink=vec3(.353,.192,.333);
  if(!in_){ o=vec4(ink,1.)*outer; return; }
  vec3 L=normalize(vec3(-.45,.75,.55)); float l=dot(c.xyz,L)*.5+.5; float id=m.x;
  vec3 hi=vec3(1.,.972,.955), mid=vec3(.992,.905,.898), sh=vec3(.925,.80,.865);
  if(id>1.5){ hi=vec3(.975,.955,.99); mid=vec3(.915,.885,.955); sh=vec3(.82,.77,.88);} 
  if(id>2.5){ hi=vec3(1.,.96,.86); mid=vec3(.985,.90,.78); sh=vec3(.93,.80,.74);} 
  vec3 col=mix(sh,mid,smoothstep(.22,.50,l)); col=mix(col,hi,smoothstep(.55,.85,l));
  if(id<1.5){
    float rim=1.-c.z; col=mix(col,vec3(.985,.80,.83),E.w*(.18+.55*rim*rim));      // see-through
    col=mix(col,col*vec3(.99,.865,.85),K.w);                                      // red, before the fat goes on
    col=mix(col,vec3(1.,.71,.77),max(m.z,0.)*.55);
    col=mix(col,vec3(1.,1.,.995),max(-m.z,0.)*.5);                               // vernix
  }
  // fine engraved lines, only where it turns into shade
  float sp=lw*2.6; float hx=(gl_FragCoord.x+gl_FragCoord.y)/sp+c.x*1.6; float hh=abs(fract(hx)-.5)*2.;
  float hatch=(1.-smoothstep(.12,.34,hh))*(1.-smoothstep(.16,.40,l))*.34;
  col=mix(col,ink,hatch);
  float e=max(outer,max(max(inner,crease)*(id>2.5?.5:.88),m.y*.9));
  o=vec4(mix(col,ink,e),1.);
}
`;
