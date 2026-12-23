// Runs in a browser, for its graphics chip: works out the baby's shape and paints what's drawn on it. Called by make.ts.
const gl = document.getElementById("c").getContext("webgl2");
gl.getExtension("EXT_color_buffer_float");
const HEAD = "#version 300 es\nprecision highp float;\n",
  FULL = "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(p,0,1);}";
const program = (vs, fs) => {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
    gl.attachShader(p, x);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
};
const texture = (w, h, format, data) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
  if (data) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.FLOAT, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  return t;
};
const target = (...ts) => {
  const f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  for (const [i, t] of ts.entries()) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
  gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  return f;
};
const set = (p, look) => {
  gl.useProgram(p);
  const u = (n) => gl.getUniformLocation(p, n);
  gl.uniform4fv(u("J"), look.J);
  gl.uniform4fv(u("C"), look.C);
  for (const [k, v] of Object.entries(look.u)) gl.uniform4f(u(k), ...v);
  return u;
};
const pack = (a) => {
  const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
  let s = "";
  for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  return btoa(s);
};
const unpack = (s, T) => {
  const b = atob(s),
    a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return new T(a.buffer);
};
let field, own, surface, paint;

globalThis.setup = (shape, marks) => {
  field = program(
    FULL,
    `${HEAD}${shape}\nuniform vec3 lo; uniform float cell; uniform float z; out vec4 o; void main(){ o=vec4(baby(lo+vec3(floor(gl_FragCoord.xy),z)*cell)); }`
  );
  const normal =
    "vec3 slope(vec3 p){ vec2 e=vec2(.0015,0); return vec3(baby(p+e.xyy)-baby(p-e.xyy),baby(p+e.yxy)-baby(p-e.yxy),baby(p+e.yyx)-baby(p-e.yyx))/.003; }";
  own = program(
    FULL,
    `${HEAD}${shape}\nuniform sampler2D P; layout(location=0) out vec4 a; layout(location=1) out vec4 b;
    vec3 slope(vec3 p,int id){ vec2 e=vec2(.0015,0); return vec3(own(p+e.xyy,id)-own(p-e.xyy,id),own(p+e.yxy,id)-own(p-e.yxy,id),own(p+e.yyx,id)-own(p-e.yyx,id))/.003; }
    void main(){ vec4 q=texelFetch(P,ivec2(gl_FragCoord.xy),0); vec3 p=q.xyz; int id=int(q.w+.5); for(int i=0;i<6;i++){ vec3 g=slope(p,id); p-=g*clamp(own(p,id),-.08,.08)/max(dot(g,g),.3)*.8; } a=vec4(p,1); b=vec4(normalize(slope(p,id)),0); }`
  );
  surface = program(
    FULL,
    `${HEAD}${shape}\n${normal}\nuniform sampler2D P; layout(location=0) out vec4 a; layout(location=1) out vec4 b;
    void main(){ vec3 p=texelFetch(P,ivec2(gl_FragCoord.xy),0).xyz; for(int i=0;i<4;i++){ vec3 g=slope(p); p-=g*baby(p)/max(dot(g,g),.3)*.8; } a=vec4(p,1); b=vec4(normalize(slope(p)),0); }`
  );
  paint = program(
    "#version 300 es\nin vec3 pos; in vec3 nor; in vec2 uv; in float id; out vec3 vp; out vec3 vn; out float vi; void main(){ vp=pos; vn=nor; vi=id; gl_Position=vec4(uv*2.-1.,0,1); }",
    `${HEAD}${shape}\nin vec3 vp; in vec3 vn; in float vi; uniform float px; out vec4 o;
    void main(){ vec3 p=vp, n=normalize(vn); float line=0., blush=0.;
      ${marks.replace("if(hd<.02){", "if(hd<.02&&vi<.5){")}
      // lanugo: short fine hairs lying down the body
      if(E.x>0.){ float s=px*20., h=0.; vec3 g=floor(p/s), d=vec3(.18,-1.,.1); d=normalize(d-n*dot(d,n));
        for(int i=0;i<27;i++){ vec3 c=g+vec3(i%3-1,(i/3)%3-1,i/9-1); if(hash(c+.5)>.5) continue;
          vec3 v=p-(c+.5+.7*(vec3(hash(c+1.3),hash(c+2.7),hash(c+4.1))-.5))*s; if(abs(dot(v,n))>s*.5) continue; v-=n*dot(v,n);
          float al=dot(v,d); h=max(h,(1.-smoothstep(px*.5,px*1.5,length(v-d*al)))*(1.-smoothstep(s*.22,s*.42,abs(al)))); }
        line=max(line,h*E.x*.30*skinMask); }
      // where one part meets another: look a pixel or two around, along the skin
      vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))), b=cross(n,t); vec2 here=part(p); float seam=0., sw=here.y;
      for(int i=0;i<16;i++){ float a=float(i)*.3927; vec2 Q=part(p+(t*cos(a)+b*sin(a))*px*2.1); if(abs(Q.x-here.x)>.5&&Q.x<8.5&&here.x<8.5){ seam+=1.; sw=max(sw,Q.y); } }
      o=vec4(line,blush*.5+.5,smoothstep(0.,4.,seam)*sw,1); }`
  );
};
/** The distance to the skin at every point of a grid. */
globalThis.sample = (look, lo, cell, [nx, ny, nz]) => {
  const t = texture(nx, ny, gl.RGBA32F),
    f = target(t),
    u = set(field, look),
    out = new Float32Array(nx * ny * nz),
    row = new Float32Array(nx * ny * 4);
  gl.viewport(0, 0, nx, ny);
  gl.uniform3f(u("lo"), ...lo);
  gl.uniform1f(u("cell"), cell);
  for (let z = 0; z < nz; z++) {
    gl.uniform1f(u("z"), z);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, nx, ny, gl.RGBA, gl.FLOAT, row);
    for (let i = 0; i < nx * ny; i++) out[z * nx * ny + i] = row[i * 4];
  }
  gl.deleteFramebuffer(f);
  gl.deleteTexture(t);
  return pack(out);
};
/** Each point moved exactly onto the skin, and which way the skin faces there. */
globalThis.settle = (look, points, ids) => {
  const a = unpack(points, Float32Array),
    n = a.length / 3,
    w = 512,
    h = Math.ceil(n / w),
    src = new Float32Array(w * h * 4);
  const which = ids && unpack(ids, Float32Array);
  for (let i = 0; i < n; i++) {
    src.set(a.subarray(i * 3, i * 3 + 3), i * 4);
    if (which) src[i * 4 + 3] = which[i];
  }
  const s = texture(w, h, gl.RGBA32F, src),
    ts = [texture(w, h, gl.RGBA32F), texture(w, h, gl.RGBA32F)],
    f = target(...ts),
    u = set(ids ? own : surface, look),
    read = (i) => {
      const r = new Float32Array(w * h * 4),
        o = new Float32Array(n * 3);
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, r);
      for (let j = 0; j < n; j++) o.set(r.subarray(j * 4, j * 4 + 3), j * 3);
      return pack(o);
    };
  gl.viewport(0, 0, w, h);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, s);
  gl.uniform1i(u("P"), 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const out = [read(0), read(1)];
  gl.readBuffer(gl.COLOR_ATTACHMENT0);
  gl.deleteFramebuffer(f);
  for (const t of [s, ...ts]) gl.deleteTexture(t);
  return out;
};
/** What's drawn on the skin, as a texture: red the lines, green the colour (over half rosy, under half vernix), blue the seams. */
globalThis.bake = (look, positions, normals, uvs, ids, indices, size, px) => {
  const t = texture(size, size, gl.RGBA8),
    f = target(t),
    u = set(paint, look),
    vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  for (const [name, data, n] of [
    ["pos", positions, 3],
    ["nor", normals, 3],
    ["uv", uvs, 2],
    ["id", ids, 1],
  ]) {
    const at = gl.getAttribLocation(paint, name);
    if (at < 0) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, unpack(data, Float32Array), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n, gl.FLOAT, false, 0, 0);
  }
  const idx = unpack(indices, Uint32Array);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.viewport(0, 0, size, size);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(u("px"), px);
  gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_INT, 0);
  const out = new Uint8Array(size * size * 4);
  gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, out);
  gl.bindVertexArray(null);
  gl.deleteFramebuffer(f);
  gl.deleteTexture(t);
  return pack(out);
};
