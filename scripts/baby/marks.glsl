// What's drawn on the skin (face, hair, nails, vernix…) at point p with normal n; px is a pixel's size. Sets line and blush.
    vec3 q=headLocal(p); float hd=abs(head(q)), P=px/HEAD.w, lw=3.*P;
    #define INK(d,w) (1.-smoothstep((w)*.55,(w),d))
    float skinMask=1.;
    if(hd<.02){
      vec3 w=vec3(q.xy,abs(q.z));
      vec3 ey=vec3(-cos(B.x),-.13,sin(B.x)), tn=vec3(sin(B.x),0,cos(B.x)); vec3 r=w-ey*vec3(.92,1.,.92); vec2 g=vec2(dot(r,tn),r.y);
      if(dot(normalize(vec3(w.x,0,w.z)),vec3(ey.x,0,ey.z))>.5){
        skinMask*=smoothstep(.18,.26,length(g));
        if(B.y<.5){ line=max(line,1.-smoothstep(.10,.10+P*2.,length(g))); if(length(g-vec2(-.03,.035))<.028) line=0.; }
        else {
          float open=step(1.5,B.y), a=abs(g.y+.055-2.6*g.x*g.x), up=abs(g.y-.085+3.0*g.x*g.x);
          line=max(line,INK(mix(a,up,open),lw*1.05)*(1.-smoothstep(.145,.165,abs(g.x))));
          if(open>.5){ float ed=length(g*vec2(1.,.86)-vec2(0.,-.012)); line=max(line,1.-smoothstep(.088,.088+P*2.,ed)); if(length(g-vec2(-.028,.032))<.027||length(g-vec2(.03,-.045))<.013) line=0.; }
          float la=mix(g.y+.055-2.6*g.x*g.x,g.y-.085+3.*g.x*g.x,open)*mix(-1.,1.,open);
          if(D.z>0.&&la>0.&&la<.045&&abs(g.x)<.15) line=max(line,.8*D.z*INK(abs(fract(g.x*22.)-.5)/22.,lw*.8));
          float br=abs(g.y-.21+1.6*g.x*g.x); line=max(line,D.x*.6*INK(br,lw*(.7+.5*D.x))*(1.-smoothstep(.09,.13,abs(g.x))));
        }
      }
      if(q.x<0.&&H.z>.3){
        float mo=abs(w.y+.475-2.2*w.z*w.z); if(D.w<.5) line=max(line,INK(mo,lw*.95)*(1.-smoothstep(.095,.115,w.z)));
        else { float y=length(vec2(w.z/.10,(w.y+.50)/.115)); line=max(line,.62*(1.-smoothstep(.95,1.02,y))); line=max(line,INK(abs(y-1.)*.10,lw)); }
        skinMask*=smoothstep(.13,.2,length(vec2(w.z,w.y+.48)));
        blush=H.y*(1.-smoothstep(.04,.27,length(vec2(w.z-.58,(w.y+.36)*1.25))));
      }
      if(B.w>.05){ // the fold inside the ear
        vec3 e=w-vec3(.12,B.z,.93-.35*max(0.,-B.z-.16)); e.xy=rot(-.2)*e.xy; e=e/B.w-vec3(-.02,.01,0);
        if(e.z>-.06){ vec2 f=e.xy/vec2(.09,.125); line=max(line,.7*smoothstep(.3,.6,B.w)*INK(abs(length(f)-1.)*.10*B.w,lw*.9)*smoothstep(-.9,.1,f.x+f.y*.5)); } }
      if(q.y>.35&&D.y>0.){ vec2 Kk=vec2(q.z-.12,q.x+.34); float an=atan(Kk.y,Kk.x),rr=length(Kk),N=floor(mix(9.,17.,D.y));
        float sw=abs(fract((an+rr*2.2)/6.2832*N)-.5)/N*6.2832*rr, R=mix(.26,.50,D.y); // fuller, not only darker
        float spot=G.y>0.?smoothstep(1.2,1.6,abs((q.x+.62)*1.25)/.17+abs(q.z)/.13):1.; // none over the soft spot
        line=max(line,spot*mix(.22,.75,D.y)*INK(sw,lw*.9)*smoothstep(.06,.10,rr)*(1.-smoothstep(R*.6,R,rr))); }
      if(G.y>0.&&q.y>.3){ vec2 f=vec2((q.x+.62)*1.25,q.z); float dm=abs(f.x)/.17+abs(f.y)/.13; // the soft spot, and the seams running from it
        if(dm<1.&&q.x<.2) blush=max(blush,.6*G.y); line=max(line,G.y*.7*INK(abs(dm-1.)*.10,lw*1.1));
        if(f.x>.17) line=max(line,G.y*.4*(1.-smoothstep(.2,.3,f.x))*INK(abs(q.z+.012*sin(q.x*30.)),lw)); }
    }
    if(G.x>0.){ // the bones of the back, showing as beads
      for(int i=0;i<9;i++){ float u=float(i)/4.; vec4 at=u<1.?mix(CHEST,BELLY,u):mix(BELLY,BUM,u-1.); vec3 c=at.xyz; float R=at.w;
        vec3 o=c+vec3(.80,.0,.60)*R*(1.-.0*u); if(abs(dot(p-o,vec3(.6,0,-.8)))<.05) line=max(line,.55*G.x*INK(abs(length(vec2(dot(p-o,vec3(.6,0,-.8)),p.y-o.y))-.032),px*2.6)); } }
    vec2 nl=nails(p); line=max(line,.75*max(G.z*INK(abs(nl.x-1.)*.17*J[7].w,px*2.2),G.w*INK(abs(nl.y-1.)*J[14].w*.22,px*2.2)));
    if(E.z>0.){ float nz=noise(p*4.5), v=(p.y*.8+p.x*.45)*13.+nz*1.3; float cr_=abs(fract(v)-.5)/13.; line=max(line,E.z*.34*INK(cr_,px*2.1)*smoothstep(.45,.62,noise(p*5.+7.))*skinMask); }
    if(E.w>0.&&hd>.02&&abs(trunk(p))<.02){ vec3 b=p*2.6+3.; b+=.35*vec3(noise(p*6.),noise(p*6.+5.),noise(p*6.+9.)); // winding, and faint where they go deeper; only on the body, as on a face or a hand they read as scratches
      float v=abs(noise(b)-.5); line=max(line,E.w*.17*(1.-smoothstep(.008,.03,v))*smoothstep(.40,.62,noise(p*2.1+17.))*skinMask); }
    if(E.y>0.){ float v=smoothstep(.46,.74,noise(p*4.2+11.)*.65+noise(p*11.)*.35)*smoothstep(-.25,.45,n.x*.35+n.z*.5+n.y*.3)*(hd<.02?smoothstep(-.35,.25,q.x):1.); if(blush<.05) blush=-v*E.y*skinMask; }
