// The two moving pictures: the lake of Lakes of Legends and the lava lamp behind Underlay Notes.
{
// The lake, its dots and its letters come straight from glow.js of the game, which draws them to fit any shape.
const HEAD = `precision highp float; uniform vec2 N; uniform float t; uniform sampler2D I;
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+7.)*.15+ns(p*8.7+1.)*.08;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
const LAKE = HEAD + `uniform vec3 top,low,land,lit,fly; uniform vec4 look,mood; uniform vec2 sun; uniform float logo,seed;
/* look: kind of land, aurora, stars, clouds. mood: what drifts, how much, flashes, brightness of the water */
float ridge(float x,float s){float a=0.,w=.62;for(int i=0;i<5;i++){a+=w*abs(fract(x+s)-.5)*2.;x*=2.17;s+=.37;w*=.36;}return a;}
vec3 aur(vec2 p,float A){vec3 c=vec3(0);for(int i=0;i<2;i++){float k=float(i),b=.60+k*.10+.085*sin(p.x*1.9+t*.10+k*2.+seed)+.05*sin(p.x*4.3-t*.13+k)+.018*sin(p.x*11.+t*.3),d=p.y-b;
 float ray=.35+.65*pow(ns(vec2(p.x*26.+t*.35+k*9.,t*.22+k)),1.6),up=exp(-max(d,0.)*(6.5-ray*3.));float on=(d<0.?exp(d*26.)*.7:up)*ray*(.55+.45*sin(p.x*1.3-t*.17+k*3.));
 c+=on*mix(mix(vec3(.25,1.,.42),vec3(.1,.75,.72),smoothstep(.03,.2,d)),vec3(.55,.2,.85),smoothstep(.14,.4,d))*(1.25-k*.45);c+=vec3(.95,.35,.75)*exp(-pow(d/.016,2.))*.32*ray*(1.-k*.5);}return c*A;}
vec3 world(vec2 p,float asp,float H){
 float y=(p.y-H)/(1.-H),x=p.x+seed*3.7; vec3 c=mix(low,top,pow(clamp(y,0.,1.),.65));
 if(look.w>0.){float f=fbm(vec2(x*2.2+t*.03,y*5.+t*.01));c=mix(c,mix(low,lit,.55),smoothstep(.45,.8,f)*look.w*(.3+.7*y));}
 vec2 g=floor(p*N.y);float s=h2(g+seed);if(s>1.-.012*look.z)c+=vec3(.8,.9,1.)*(.55+.45*sin(t*(1.+s*300.-floor(s*300.))+s*900.))*smoothstep(.05,.3,y);
 vec2 m=vec2(p.x-sun.x*asp,p.y-sun.y);float d=length(m);if(sun.y>0.)c+=lit*(smoothstep(.062,.05,d)*1.1+.16*exp(-d*7.))+lit*.06*exp(-d*2.2);
 c+=aur(p,look.y);
 if(mood.z>0.){float b=floor(t*.45),q=h1(b+seed),f=fract(t*.45);if(q>.55){float X=(h1(b*3.)-.5)*asp*.8+asp*.5,w=X+(ns(vec2(y*9.,b))-.5)*.35;c+=vec3(.75,.8,1.)*(exp(-f*9.)*(.3+smoothstep(.014,.0,abs(p.x-w))*2.*step(.0,y)))*mood.z;}}
 /* far hills */
 float hf=.10+.16*fbm(vec2(x*1.6+4.,seed));if(y<hf)c=mix(c,mix(land,low,.55),.85)*(.75+.25*y/hf);
 /* snowy mountains, taller towards the sides */
 {  float e=abs(p.x/asp-.5)*2.,h=(.10+.62*smoothstep(.1,1.,e))*ridge(x*1.35,.3)*1.12,h2n=(.10+.62*smoothstep(.1,1.,e))*ridge(x*1.35+.012,.3)*1.12;if(y<h){float sl=clamp((h2n-h)*26.+.5,0.,1.),r=fbm(vec2(x*11.+y*9.,y*13.));float snow=smoothstep(.34,.62,r+(y/h-.45)*.55);c=mix(land*.5,lit*(.32+.75*sl),snow)*(.55+.55*y/h);c+=vec3(.05,.3,.2)*look.y*sl*.5;}
 }
 return c;}
void main(){
 vec2 u=gl_FragCoord.xy/N;float asp=N.x/N.y,H=.30;vec2 p=vec2(u.x*asp,u.y);vec3 c;
 /* the sky itself, or below the waterline its reflection: the same landscape, asked for once */
 bool wet=p.y<H;float d=(H-p.y)/H,r=(ns(vec2(p.x*7.,p.y*60.-t*.9))-.5)*.05*(.3+d)+sin(p.y*90.+t*1.7)*.004;c=world(wet?vec2(p.x+r,H+(H-p.y)*(1.55)+r*.4):p,asp,H);
 if(wet){c=c*mix(.62,.20,d)*mood.w+low*.05;float gl=pow(ns(vec2(p.x*9.-t*.2,p.y*70.+t*.5)),7.);c+=mix(lit,vec3(1),.3)*gl*(.35+.5*exp(-pow((p.x-sun.x*asp)*3.,2.)))*.8;c+=low*.18*smoothstep(.03,.0,H-p.y);}
 if(logo>.5){
  /* the cabin, with light in its windows */
  vec2 b=vec2(p.x-asp*.862,p.y-H);float m=1.;if(b.y<0.){b.y=-b.y*1.5;b.x+=sin(p.y*110.+t*2.)*.006;m=.55;}
  if(abs(b.x)<.115&&b.y<.12){c=vec3(.34,.10,.05)*(.6+.4*step(.4,fract(b.y*42.)))*m;vec2 w=vec2(abs(abs(b.x)-.055),abs(b.y-.062));if(w.x<.024&&w.y<.03)c=vec3(1.,.66,.18)*(.9+.12*sin(t*3.1)*sin(t*1.7))*m*step(.004,w.x)*step(.003,w.y)+vec3(.35,.12,.03)*m;}
  if(b.y>=.115&&b.y<.215-abs(b.x)*.72)c=vec3(.75,.85,1.)*(.55+.4*step(0.,-b.x))*m; if(m>.9){float sx=b.x-.055-sin(b.y*14.-t*.9)*.012*(b.y*4.);c+=vec3(.4,.45,.55)*smoothstep(.03,.0,abs(sx))*smoothstep(.19,.23,b.y)*smoothstep(.5,.2,b.y)*.5;c+=vec3(1.,.5,.15)*.22*exp(-length(b-vec2(0.,.06))*9.);}
  /* the name, standing in the lake */
  vec2 q=u;float mir=1.;if(p.y<H){q.y=(H+(H-p.y)*1.25)+ (ns(vec2(p.x*6.,p.y*50.-t))-.5)*.02;q.x+=(ns(vec2(p.x*5.,p.y*55.-t*1.1))-.5)*.018;mir=.5*(1.-smoothstep(.0,H,H-p.y)*.75);}
  vec4 L=texture2D(I,q);float up=clamp((q.y-H)/.32,0.,1.);c*=1.-.82*smoothstep(.05,.6,L.r)*(mir>.9?1.:.6);
  vec3 ice=mix(vec3(.16,.55,1.),vec3(.78,.97,1.),smoothstep(.1,.8,up));ice=mix(ice,vec3(.45,1.,.66),.55*smoothstep(.35,1.,up)*(.5+.5*sin(p.x*1.9+t*.4)));float sweep=exp(-pow((p.x-up*.12-fract(t*.085)*(asp+1.6)+.6)*6.,2.));ice+=vec3(1.,.85,.6)*sweep*1.1;float sp=step(.988,h2(floor(gl_FragCoord.xy)+floor(t*3.)));c=mix(c,(ice*(.86+.14*sin(t*1.3+p.x*3.))+sp*.6)*mir,smoothstep(.25,.75,L.g));}
 /* what drifts through the air: 1 fireflies, 2 snow, 3 embers, 4 rain, 5 falling stars, 6 bubbles of light */
 float D=mood.x;if(D>.5)for(int i=0;i<26;i++){float k=float(i);if(k>mood.y*26.)break;float a=h1(k+1.3),b=h1(k*2.7+4.),z=.4+h1(k*5.1)*.6;vec2 q;float s=.011,v=1.;
  if(D<1.5){q=vec2(a*asp+sin(t*.4*z+k)*.12,.2+b*.6+sin(t*.6*z+k*2.)*.06);v=pow(.5+.5*sin(t*1.7*z+k*3.),2.);}else if(D<2.5){q=vec2(mod(a*asp+sin(t*.5+k)*.08+t*.03*z,asp),fract(b-t*.07*z));s=.009;v=.8*z;}else if(D<3.5){q=vec2(a*asp+sin(t*.9*z+k*2.)*.10,fract(b+t*.11*z));v=(1.-q.y)*(.6+.4*sin(t*7.+k));s=.010;}else if(D<4.5){q=vec2(mod(a*asp-t*.12,asp),fract(b-t*1.1*z));vec2 e=p-q;v=smoothstep(.05,.0,abs(e.y))*.45;s=.005;c+=lit*v*smoothstep(s,.0,abs(e.x+e.y*.1));continue;}else if(D<5.5){float f=fract(t*.13*z+b);q=vec2(a*asp*1.2-f*.6,1.1-f*.9);vec2 e=(p-q)*rot(.98);c+=fly*smoothstep(.007,.0,abs(e.x))*smoothstep(.12,.0,e.y)*step(0.,e.y)*step(k,5.)*(1.-f);continue;}else{q=vec2(a*asp+sin(t*.3*z+k)*.05,fract(b+t*.05*z));v=.5+.5*sin(t+k);s=.012*z;}
  c+=fly*v*smoothstep(s,s*.25,length(p-q));c+=fly*v*.10*exp(-length(p-q)*40.);}
 gl_FragColor=vec4(c,1.);}`;
const DOTS = `precision highp float; uniform sampler2D I; uniform vec2 N; uniform float P,G,X,t; float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 p=gl_FragCoord.xy/P,c=floor(p),f=fract(p)-.5;float q=h2(c),on=step(.001,X),gone=on*step(q,X*1.15),edge=on*step(q-.12,X*1.15)*(1.-gone);vec2 lift=vec2((q-.5)*.05,-X*.10*q)*step(.001,X);vec3 s=texture2D(I,(c+.5)/N+lift).rgb*(1.-gone);s+=vec3(1.,.5,.15)*edge*step(.001,X)*.9*min(1.,length(s)*3.);s=s/(1.+max(max(s.r,s.g),s.b)*.22);s=pow(max(s,0.),vec3(.80));float l=max(max(s.r,s.g),s.b);
 float r=mix(.13,.60,pow(clamp(l,0.,1.),.62)),a=smoothstep(.75/P,-.75/P,length(f)-r);vec3 k=s/max(l,.001)*mix(.30,1.,smoothstep(.0,.75,l));k=mix(vec3(.085,.10,.17),k,smoothstep(.015,.10,l));
 vec3 b=texture2D(I,p/N).rgb;b=pow(max(b,0.),vec3(.8));vec3 o=vec3(.012,.016,.035)+b*G*(1.-X);gl_FragColor=vec4(mix(o,k,a),1.);}`;
const NIGHT = { top: '050a20', low: '0c2c48', land: '14233e', lit: 'c8dcff', fly: 'ffffff', look: [0, 1.15, 1.2, 0], sun: [.12, -1], mood: [2, .35, 0, 1.15] };
/* the letters of the logo: red = room around them, green = the letters */
function letters(document, w, h) {
  const m = document.createElement('canvas'); m.width = w; m.height = h; const x = m.getContext('2d'), two = w / h < 2.2, L = two ? ['LAKES OF', 'LEGENDS'] : ['LAKES OF LEGENDS']; x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  const mx = two ? w * .40 : w * .43, wide = two ? w * .66 : w * .74, f = Math.min(two ? h * .21 : h * .40, w * (two ? .15 : .115)); x.textAlign = 'center'; x.font = '900 ' + f + 'px Georgia, "Times New Roman", serif'; x.lineJoin = 'round';
  const put = c => { x.fillStyle = x.strokeStyle = c; L.forEach((s, i) => { const y = h * .695 - (L.length - 1 - i) * f * .92; x.lineWidth = c === '#f00' ? f * .22 : f * .035; x.strokeText(s, mx, y, wide); x.fillText(s, mx, y, wide); }); };
  put('#f00'); x.globalCompositeOperation = 'lighter'; put('#0f0'); return m;
}
const LAVA = `precision highp float; uniform vec2 N; uniform float t;
/* wax: warm wax rises, cools and sinks; blobs that come close melt together */
void main(){
 vec2 p=gl_FragCoord.xy/N;float asp=N.x/N.y;p.x*=asp;float f=0.;
 for(int i=0;i<11;i++){float k=float(i),a=fract(sin(k*91.7+3.)*4375.5),b=fract(sin(k*37.3+1.)*9341.3);
  float w=.16+.13*a,y=.5-.66*cos(t*w+b*6.28),x=(k+.5)/11.*asp+.07*sin(t*.21*(.6+a)+k*2.4),r=.085+.085*b;
  float s=1.+.35*abs(sin(t*w+b*6.28));vec2 d=vec2((p.x-x)*s,(p.y-y)/s);f+=r*r/(dot(d,d)+.0012);}
 f+=.05/(p.y+.10)*(.8+.2*sin(p.x*4.+t*.3))+.025/(1.08-p.y);
 vec3 c=mix(vec3(.030,.075,.24),vec3(.010,.022,.095),p.y);
 c+=vec3(.05,.17,.46)*smoothstep(.25,1.15,f)*.75;
 float in_=smoothstep(1.08,1.26,f),deep=1.-exp(-max(f-1.1,0.)*.55);
 vec3 wax=mix(vec3(.10,.30,.80),vec3(.44,.74,1.),deep*.6+(1.-p.y)*.36);
 c=mix(c,wax,in_);gl_FragColor=vec4(c,1.);}`;

const still = matchMedia('(prefers-reduced-motion: reduce)'), button = document.getElementById('motion'), notes = document.getElementById('notes');
const rgb = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255), lin = s => rgb(s).map(v => Math.pow(v, 1.3));

function screen(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false });
  if (!gl) return null;
  const shader = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  return {
    gl,
    program(s) {
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, s));
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
      return u => {
        gl.useProgram(p);
        for (const n in u) { const l = gl.getUniformLocation(p, n), v = u[n]; if (l) typeof v === 'number' ? gl.uniform1f(l, v) : gl['uniform' + v.length + 'fv'](l, v); }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    },
    texture() {
      const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return x;
    },
  };
}

function lakeScene(canvas) {
  const s = screen(canvas); if (!s) return null;
  const { gl } = s, lake = s.program(LAKE), dots = s.program(DOTS), name = s.texture(), small = s.texture(), fb = gl.createFramebuffer();
  const look = { look: NIGHT.look, sun: NIGHT.sun, mood: [2, .8, 0, 1.15], fly: rgb(NIGHT.fly), logo: 1, seed: 0 };
  for (const k of ['top', 'low', 'land', 'lit']) look[k] = lin(NIGHT[k]);
  let w, h, px;
  return {
    size(W, H, dpr) {
      px = Math.max(1, Math.round((W > 560 ? 4 : 3) * dpr)); w = Math.ceil(W * dpr / px); h = Math.ceil(H * dpr / px);
      canvas.width = w * px; canvas.height = h * px;
      gl.bindTexture(gl.TEXTURE_2D, name); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters(document, w, h));
      gl.bindTexture(gl.TEXTURE_2D, small); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    },
    draw(t) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small, 0);
      gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, name); lake({ ...look, N: [w, h], t });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w * px, h * px); gl.bindTexture(gl.TEXTURE_2D, small); dots({ N: [w, h], P: px, G: .3, X: 0, t });
    },
  };
}

function lavaScene(canvas) {
  const s = screen(canvas); if (!s) return null;
  const lava = s.program(LAVA);
  return {
    size(W, H) { canvas.width = W; canvas.height = H; s.gl.viewport(0, 0, W, H); },
    draw(t) { lava({ N: [canvas.width, canvas.height], t: t + 20 }); },
  };
}

const scenes = [];
let paused = still.matches, looping = false, last = 0, clock = 4, slow = 0;
const drawAll = () => { for (const s of scenes) if (s.ready) s.draw(clock); };
function frame(now) {
  if (paused || document.hidden || !scenes.some(s => s.seen)) { looping = false; last = 0; return; }
  requestAnimationFrame(frame);
  const gap = now - last;
  if (last && gap < 36) return;
  // a computer that can't keep up gets the still pictures
  slow = last && gap > 400 ? slow + 1 : 0;
  if (slow > 6) return pause(true);
  if (last) clock = (clock + Math.min(gap, 100) / 1000) % 3600;
  last = now;
  for (const s of scenes) if (s.seen && s.ready) s.draw(clock);
}
const go = () => { if (!looping) { looping = true; requestAnimationFrame(frame); } };
function pause(on) {
  paused = on; slow = 0;
  notes.classList.toggle('paused', on);
  button.textContent = on ? 'Play motion' : 'Pause motion';
  if (!on) { notes.classList.add('moving'); go(); }
}
for (const [id, make] of [['lake', lakeScene], ['lava', lavaScene]]) {
  const canvas = document.getElementById(id);
  let s = null; try { s = make(canvas); } catch (e) { console.warn(id, e); }
  if (!s) { canvas.remove(); continue; }
  scenes.push(s);
  canvas.addEventListener('webglcontextlost', () => { canvas.remove(); s.seen = false; s.ready = false; });
  new ResizeObserver(() => {
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H) return;
    s.size(W, H, Math.min(devicePixelRatio || 1, 2)); s.ready = true; s.draw(clock);
  }).observe(canvas);
  new IntersectionObserver(e => { s.seen = e[0].isIntersecting; go(); }).observe(canvas);
}
button.hidden = false;
button.addEventListener('click', () => pause(!paused));
document.addEventListener('visibilitychange', go);
still.addEventListener('change', () => pause(still.matches));
pause(paused);
}
