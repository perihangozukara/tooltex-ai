var e=[1.6,1.25,.85,.55],t=26,n=24,r=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255);function i(i,a,{onReady:o,onUnavailable:s}){let c=i.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:`low-power`}),l=a,u=!1,d=0,f={update:e=>{l=e},destroy:()=>m()},p=()=>{};function m(){u||(u=!0,cancelAnimationFrame(d),p())}function h(){u||(m(),s())}if(!c)return queueMicrotask(h),f;let g=c.createProgram();for(let[e,t]of[[c.VERTEX_SHADER,`
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }
`],[c.FRAGMENT_SHADER,`
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uLook;    // -1..1 bakış yönü
uniform vec3 uAccent;  // kategori rengi
uniform vec3 uMood;    // x: buldu, y: arıyor, z: bulamadı (0..1)
uniform float uWave;    // 1: sağ el selam veriyor
uniform float uBlink;  // 0 açık, 1 kapalı

const float HEAD_Y = 0.30;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float box(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float ellipsoid(vec3 p, vec3 r){ float k0 = length(p / r); float k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / k1; }
float capsule(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }

vec3 toBody(vec3 p){
  p.y -= sin(uTime * 1.3) * 0.035 + uMood.x * abs(sin(uTime * 4.0)) * 0.035;
  return p;
}
vec3 toHead(vec3 p){
  p = toBody(p) - vec3(0.0, HEAD_Y, 0.0);
  p.xz *= rot(uLook.x * 0.42);
  p.yz *= rot(uLook.y * 0.26);
  p.xy *= rot(sin(uTime * 0.7) * 0.025 + uMood.y * 0.10 - uMood.z * 0.13);
  return p;
}

// Malzemeler: 1 gövde kabuğu, 2 vizör camı, 3 ışıklı parça, 4 koyu eklem
vec2 pick(vec2 a, vec2 b){ return a.x < b.x ? a : b; }

vec2 map(vec3 p){
  vec3 b = toBody(p);
  vec3 h = toHead(p);

  float shell = box(h, vec3(0.80, 0.58, 0.52), 0.40);
  // Vizörün oturduğu çerçeve
  shell = max(shell, -box(h - vec3(0.0, -0.02, 0.56), vec3(0.63, 0.41, 0.14), 0.13));
  float crest = capsule(h, vec3(0.0, 0.55, 0.0), vec3(0.0, 0.78, 0.0), 0.055);
  shell = smin(shell, crest, 0.12);
  vec2 res = vec2(shell, 1.0);

  res = pick(res, vec2(box(h - vec3(0.0, -0.02, 0.33), vec3(0.62, 0.40, 0.19), 0.17), 2.0));
  // Baştaki T: markanın harfi
  res = pick(res, vec2(capsule(h, vec3(-0.22, 0.83, 0.0), vec3(0.22, 0.83, 0.0), 0.062), 3.0));

  vec3 e = h; e.x = abs(e.x);
  res = pick(res, vec2(ellipsoid(e - vec3(0.82, -0.02, 0.0), vec3(0.10, 0.24, 0.24)), 4.0));
  res = pick(res, vec2(ellipsoid(e - vec3(0.89, -0.02, 0.0), vec3(0.055, 0.13, 0.13)), 3.0));

  // Gövde
  vec3 q = b - vec3(0.0, -0.74, 0.0);
  float torso = ellipsoid(q, vec3(0.44 + q.y * 0.16, 0.44, 0.36));
  res = pick(res, vec2(torso, 1.0));
  res = pick(res, vec2(length(b - vec3(0.0, -0.30, 0.0)) - 0.17, 4.0));
  res = pick(res, vec2(ellipsoid(b - vec3(0.0, -0.66, 0.335), vec3(0.10, 0.10, 0.05)), 3.0));

  // Havada duran eller; bulunca kalkar, bulamayınca açılır
  vec3 m = b; float side = sign(m.x); m.x = abs(m.x);
  float sway = sin(uTime * 1.3 + side * 0.8) * 0.04;
  vec3 hand = vec3(0.74 + uMood.z * 0.10, -0.68 + sway + uMood.x * 0.34 + uMood.z * 0.12, 0.20);
  if (side > 0.0) hand += uMood.y * vec3(-0.30, 0.42, 0.42); // eli çenede
  if (side > 0.0) hand = mix(hand, vec3(1.16 + sin(uTime * 9.0) * 0.09, 0.22, 0.24), uWave);
  res = pick(res, vec2(ellipsoid(m - hand, vec3(0.145, 0.18, 0.145)), 1.0));

  // Altındaki itiş halkası
  vec3 t = b - vec3(0.0, -1.28, 0.0);
  res = pick(res, vec2(length(vec2(length(t.xz) - 0.20, t.y)) - 0.022, 3.0));
  return res;
}

vec3 normalAt(vec3 p){
  vec2 k = vec2(1.0, -1.0) * 0.0015;
  return normalize(k.xyy * map(p + k.xyy).x + k.yyx * map(p + k.yyx).x + k.yxy * map(p + k.yxy).x + k.xxx * map(p + k.xxx).x);
}

// Hayali stüdyo: üstte yumuşak ışık kutusu, sağda ince şerit
vec3 studio(vec3 r){
  vec3 c = mix(vec3(0.01, 0.025, 0.09), vec3(0.10, 0.28, 0.62), smoothstep(-0.6, 0.9, r.y));
  float top = smoothstep(0.55, 0.80, r.y) * smoothstep(-0.75, -0.35, r.x) * smoothstep(0.55, 0.15, r.x);
  float strip = smoothstep(0.62, 0.72, r.x) * smoothstep(0.95, 0.85, r.x) * smoothstep(-0.5, 0.0, r.y);
  return c + vec3(0.85, 0.95, 1.0) * top * 1.5 + mix(vec3(0.3, 0.85, 1.0), uAccent, 0.5) * strip * 0.9;
}

float segment(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }

// Vizördeki yüz: negatif = dolu
float face(vec2 p){
  p -= vec2(uLook.x * 0.075, uLook.y * -0.05 - 0.01);
  p.x -= uMood.y * sin(uTime * 2.6) * 0.07;
  float s = sign(p.x);
  vec2 e = vec2(abs(p.x) - 0.235, p.y - 0.03);

  float openY = mix(0.085, 0.004, uBlink) * (1.0 - uMood.y * 0.45);
  float idle = segment(e, vec2(0.0, -openY), vec2(0.0, openY)) - 0.062;
  float arc = abs(length(e - vec2(0.0, -0.05)) - 0.105) - 0.030;
  float happy = max(arc, -(e.y + 0.035));
  float sad = segment(e, vec2(-0.075, 0.035), vec2(0.075, -0.035)) - 0.034;
  float eyes = mix(mix(idle, happy, uMood.x), sad, uMood.z);

  float curve = 5.0 + uMood.x * 4.0 - uMood.z * 11.0;
  float half_ = 0.065 + uMood.x * 0.03;
  float x = clamp(p.x, -half_, half_);
  float mouth = length(p - vec2(x, -0.20 + curve * x * x)) - 0.014;
  return min(eyes, mouth);
}

void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  vec3 ro = vec3(0.0, -0.17, 5.2);
  vec3 rd = normalize(vec3(uv * 0.305, -1.0));

  float t = 4.0, near = 10.0, nearId = 1.0; vec2 hit = vec2(0.0); bool found = false;
  for (int i = 0; i < 56; i++){
    hit = map(ro + rd * t);
    if (hit.x < near){ near = hit.x; nearId = hit.y; }
    if (hit.x < 0.0018){ found = true; break; }
    t += hit.x * 0.92;
    if (t > 6.4) break;
  }

  float vignette = smoothstep(1.0, 0.55, length(uv));
  if (!found){
    float halo = exp(-near * 5.5) * 0.20 * vignette;
    float edge = 1.0 - smoothstep(0.0, 3.4 * 0.305 * 5.2 / uRes.y, near);
    vec3 rim = nearId > 2.5 && nearId < 3.5 ? uAccent : mix(vec3(0.12, 0.38, 0.95), uAccent, 0.25);
    gl_FragColor = vec4(mix(uAccent * halo, rim, edge), max(edge, halo * 0.5));
    return;
  }

  vec3 p = ro + rd * t;
  vec3 n = normalAt(p);
  vec3 r = reflect(rd, n);
  float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
  float key = max(dot(n, normalize(vec3(-0.45, 0.75, 0.6))), 0.0);
  float ao = clamp(0.35 + 0.65 * map(p + n * 0.14).x / 0.14, 0.0, 1.0);
  vec3 col;

  if (hit.y < 1.5){
    float g = smoothstep(-1.1, 0.95, p.y);
    vec3 base = mix(vec3(0.035, 0.085, 0.42), vec3(0.07, 0.36, 0.98), g);
    // Gövdedeki ince birleşim çizgisi
    float seam = smoothstep(0.012, 0.004, abs(toBody(p).y + 0.93)) * step(abs(p.x), 0.5);
    base *= 1.0 - seam * 0.75;
    col = base * (0.30 + 0.95 * key) * ao + studio(r) * (0.13 + 0.65 * fres) * ao;
    col += mix(vec3(0.2, 0.7, 1.0), uAccent, 0.4) * fres * 0.55;
  } else if (hit.y < 2.5){
    vec3 h = toHead(p);
    col = vec3(0.006, 0.014, 0.045) + studio(r) * (0.07 + 0.5 * fres);
    if (h.z > 0.3){
      float d = face(h.xy);
      float px = 2.2 * 0.305 * 5.2 / uRes.y;
      vec3 light = mix(uAccent, vec3(1.0), 0.55);
      col = mix(col, light * 1.15, smoothstep(px, -px, d));
      col += uAccent * exp(-max(d, 0.0) * 17.0) * 0.38;
      // İnce tarama çizgileri: arama sırasında belirginleşir
      float scan = smoothstep(0.03, 0.0, abs(h.y - 0.34 + mod(uTime * 0.5, 0.8)));
      col += uAccent * scan * uMood.y * 0.30;
    }
  } else if (hit.y < 3.5){
    float pulse = 0.88 + 0.12 * sin(uTime * 2.2);
    col = (uAccent * 1.05 + vec3(0.42) * key + vec3(0.10)) * pulse + uAccent * fres * 0.3;
  } else {
    col = vec3(0.014, 0.03, 0.10) * (0.5 + key) * ao + studio(r) * (0.08 + 0.35 * fres);
  }

  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(0.80)), 1.0);
}
`]]){let n=c.createShader(e);n&&(c.shaderSource(n,t),c.compileShader(n),c.attachShader(g,n),c.deleteShader(n))}c.linkProgram(g);let _=c.getExtension(`KHR_parallel_shader_compile`);function v(){!u&&c&&(_&&!c.getProgramParameter(g,_.COMPLETION_STATUS_KHR)?d=requestAnimationFrame(v):c.getProgramParameter(g,c.LINK_STATUS)?y(c):(c.isContextLost()||console.warn(`Tex maskotu derlenemedi:`,c.getProgramInfoLog(g)),h()))}return d=requestAnimationFrame(v),f;function y(a){a.useProgram(g);let s=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,s),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);let c=a.getAttribLocation(g,`a`);a.enableVertexAttribArray(c),a.vertexAttribPointer(c,2,a.FLOAT,!1,0,0);let f=e=>a.getUniformLocation(g,e),m={res:f(`uRes`),time:f(`uTime`),look:f(`uLook`),accent:f(`uAccent`),mood:f(`uMood`),blink:f(`uBlink`),wave:f(`uWave`)},_=matchMedia(`(pointer: coarse)`).matches,v=+!!_,y=!0,b=!1,x=0,S=0,C=0,w=0,T=10,E=!1,D=2.5,O=0,k=2.4,A=l.waves,j=[0,0],M=[0,0],N=[0,0,0],P=r(l.accent);function F(e){let t=i.getBoundingClientRect(),n=e.clientX-(t.left+t.width/2),r=e.clientY-(t.top+t.height*.4);M[0]=Math.max(-1,Math.min(1,n/520)),M[1]=Math.max(-1,Math.min(1,r/420))}function I(s){d=requestAnimationFrame(I);let c=x?s-x:16;if(x=s,c<200){if(T>0)T--;else if(C+=c,++w===n){let r=C/n;if(C=w=0,r>t){if(v<e.length-1)v++,T=10;else if(r>45)return h()}}}let u=Math.min(c,50)/1e3;if(S+=u,E=_&&!E)return;let f=1-Math.exp(-u*(_?14:7)),p=[l.mood===`found`,l.mood===`search`,l.mood===`none`].map(Number),g=r(l.accent);for(let e=0;e<3;e++)N[e]+=(p[e]-N[e])*f,P[e]+=(g[e]-P[e])*f;let y=_?Math.sin(S*.5)*.45:M[0],F=_?Math.sin(S*.37)*.2:M[1];j[0]+=(y-j[0])*f,j[1]+=(F-j[1])*f,l.waves!==A&&(A=l.waves,k=S+1.8),O+=(Number(S<k)-O)*f,S>D+.16&&(D=S+2.2+Math.random()*3.5);let L=S>D?Math.sin((S-D)/.16*Math.PI):0;(function(){let t=Math.max(1,Math.round(i.clientWidth*e[v]));i.width!==t&&(i.width=i.height=t,a.viewport(0,0,t,t))})(),a.uniform2f(m.res,i.width,i.height),a.uniform1f(m.time,S),a.uniform2f(m.look,j[0],j[1]),a.uniform3f(m.accent,P[0],P[1],P[2]),a.uniform3f(m.mood,N[0],N[1],N[2]),a.uniform1f(m.wave,O),a.uniform1f(m.blink,Math.max(0,L)),a.drawArrays(a.TRIANGLES,0,3),b||(b=!0,o())}function L(){cancelAnimationFrame(d),x=0,!u&&y&&!document.hidden&&(d=requestAnimationFrame(I))}let R=new IntersectionObserver(([e])=>{y=e.isIntersecting,L()}),z=e=>{e.preventDefault(),h()};R.observe(i),document.addEventListener(`visibilitychange`,L),window.addEventListener(`pointermove`,F,{passive:!0}),i.addEventListener(`webglcontextlost`,z),p=()=>{R.disconnect(),document.removeEventListener(`visibilitychange`,L),window.removeEventListener(`pointermove`,F),i.removeEventListener(`webglcontextlost`,z),a.deleteBuffer(s),a.deleteProgram(g)},L()}}export{i as createMascot};