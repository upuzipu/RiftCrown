import{i as e,n as t}from"./topbar-1fpiSh0e.js";import"./theme-B6j4xNsE.js";var n=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,r=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uLook;
uniform vec3 uWave;
uniform vec3 uSun;
uniform vec3 uRipple;
out vec4 outColor;

const float uWaveScale = 0.6;
const float uWaveRatio = 0.9;
const float uTurbulence = 20.0;
const float uSwell = 35.0;
const float uHeight = 5.5;
const float uTilt = 1.117;
const float uAmplitude = 2.5;
const float uSwellWidth = 8.0;

const float FAR = 4000.0;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 surface(vec2 xy) {
  vec2 freq = vec2(uWaveScale / 7.0, (uWaveScale * uWaveRatio) / 3.0);
  vec4 tc = vec4(uTime / 0.130, uTime / 0.810, uTime / 0.200, uTime / 0.710);
  float a = xy.x + tc.x;
  float swellPhase = (xy.y + a) / 20.0 + tc.y;
  float bend = uSwell * cos(swellPhase) / 20.0;
  float mx = a + uSwell * sin(swellPhase);
  float crossPhase = xy.x / 23.0 + tc.w;
  float my = xy.y - tc.z + uTurbulence * cos(crossPhase);
  float twist = -uTurbulence * sin(crossPhase) / 23.0;
  float cx = cos(mx * freq.x);
  float cy = cos(my * freq.y);
  float amp = uAmplitude;
  float h = (sin(mx * freq.x) + sin(my * freq.y)) * amp + uHeight;
  float dx = amp * (freq.x * cx * (1.0 + bend) + freq.y * cy * twist);
  float dy = amp * (freq.x * cx * bend + freq.y * cy);
  if (uRipple.z > 0.0) {
    vec3 sw = uRipple;
    float u = (xy.x - sw.x) / uSwellWidth;
    float v = (xy.y - sw.y) / (uSwellWidth * 3.5);
    float bump = sw.z * exp(-u * u - v * v);
    h += bump;
    dx += bump * (-2.0 * u / uSwellWidth);
    dy += bump * (-2.0 * v / (uSwellWidth * 3.5));
  }
  return vec3(h, dx, dy);
}

float march(vec3 origin, vec3 dir) {
  float dist = 0.0;
  for (int i = 0; i < 56; i++) {
    float gap = origin.z + dist * dir.z - surface(origin.xy + dist * dir.xy).x;
    if (abs(gap) < 0.002 * dist + 0.01) break;
    dist += 0.86 * gap;
    if (!(abs(dist) < FAR)) return FAR;
  }
  return dist;
}

void main() {
  float c;
  float s;
  float vfov = (3.14159 / 2.3);
  vec3 cam = vec3(0.0, 0.0, 30.0);
  vec2 uv = gl_FragCoord.xy / uResolution - 0.5;
  uv.x *= uResolution.x / uResolution.y;
  uv.y *= -1.0;

  vec3 dir = vec3(0.0, 0.0, -1.0);
  float ulen = length(uv);
  float xrot = vfov * ulen;
  c = cos(xrot);
  s = sin(xrot);
  dir = mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c) * dir;
  vec2 nuv = ulen > 1e-5 ? uv / ulen : vec2(1.0, 0.0);
  dir = mat3(nuv.x, -nuv.y, 0.0, nuv.y, nuv.x, 0.0, 0.0, 0.0, 1.0) * dir;
  c = cos(uTilt + uLook.y);
  s = sin(uTilt + uLook.y);
  dir = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c) * dir;
  c = cos(uLook.x);
  s = sin(uLook.x);
  dir = mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0) * dir;

  if (dir.z >= 0.0) { outColor = vec4(0.0); return; }
  float dist = march(cam, dir);
  vec3 pos = cam + dist * dir;
  vec3 field = surface(pos.xy);
  vec3 view = -dir;

  float crest = clamp((field.x - uHeight) / max(2.0 * uAmplitude, 0.001) * 0.5 + 0.5, 0.0, 1.0);
  vec3 uHorizon = uWave * 0.38;
  vec3 uCrest = mix(uWave, vec3(1.0), 0.56);
  vec3 body = mix(uWave, uCrest, smoothstep(0.45, 1.0, crest) * 0.5);
  vec3 normal = normalize(vec3(-field.yz * 2.5, 1.0));
  float diffuse = clamp(dot(normal, uSun) * 0.5 + 0.5, 0.0, 1.0);
  float lightness = diffuse * diffuse * (3.0 - 2.0 * diffuse);
  float sheen = pow(clamp(dot(normal, normalize(uSun + view)), 0.0, 1.0), 14.0) * 0.18;
  float rim = pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 3.0);

  float haze = 1.0 - exp(-dist / 75.0);
  vec3 lit = mix(uHorizon * 0.18, body, lightness) + uCrest * sheen;
  lit = mix(lit, uHorizon, rim * 0.15);
  vec3 col = mix(lit, uHorizon, smoothstep(0.0, 1.0, haze));
  float grain = (hash(gl_FragCoord.xy) - 0.5) * 0.08;
  float alpha = (1.0 - smoothstep(0.35, 1.0, haze)) * (1.0 + grain);
  outColor = vec4(col * alpha, alpha);
}`,i=(e,t,n,r)=>{let i=(e[0]-.5)*t,a=e[1]-.5,o=Math.PI/2.3/Math.max(n.zoom,.05),s=Math.hypot(i,a),c=o*s,l=[0,-Math.sin(c),-Math.cos(c)],u=s>1e-5?i/s:1,d=s>1e-5?a/s:0;l=[u*l[0]+d*l[1],-d*l[0]+u*l[1],l[2]];let f=n.tilt+r[1],p=Math.cos(f),m=Math.sin(f);l=[p*l[0]-m*l[2],l[1],m*l[0]+p*l[2]];let h=Math.cos(r[0]),g=Math.sin(r[0]);return l=[h*l[0]-g*l[1],g*l[0]+h*l[1],l[2]]},a=(e,t,n,r)=>{let a=i(e,t,n,r);if(a[2]>-.02)return null;let o=(30-n.height)/-a[2];return[a[0]*o,a[1]*o]};function o(){let e=getComputedStyle(document.documentElement).getPropertyValue(`--swatch`).trim();return[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255)}function s(e){let t=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,r]]){let n=e.createShader(i);e.shaderSource(n,a),e.compileShader(n),e.attachShader(t,n),e.deleteShader(n)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))return null;e.useProgram(t),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let i=e.getAttribLocation(t,`aPosition`);return e.enableVertexAttribArray(i),e.vertexAttribPointer(i,2,e.FLOAT,!1,0,0),Object.fromEntries([`uResolution`,`uTime`,`uWave`,`uLook`,`uSun`,`uRipple`].map(n=>[n,e.getUniformLocation(t,n)]))}function c(){let n=document.createElement(`canvas`);n.className=`gradient-waves`,n.setAttribute(`aria-hidden`,`true`);let r=n.getContext(`webgl2`,{antialias:!1,depth:!1,powerPreference:`low-power`}),i=r&&s(r);if(!i)return;document.body.prepend(n);let c=o(),l=c,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_;function v(){if(!i||r.isContextLost())return;let e=2.094+p,t=.52+m*.42;if(r.uniform2f(i.uResolution,n.width,n.height),r.uniform1f(i.uTime,2+u*.28),r.uniform2f(i.uLook,p*.16,m*.08),r.uniform3f(i.uSun,Math.cos(t)*Math.cos(e),Math.cos(t)*Math.sin(e),Math.sin(t)),r.uniform3fv(i.uWave,l),_&&u-_.at>=3.2&&(_=null),_){let e=u-_.at,t=5*(1-Math.exp(-e*4))*(1-e/3.2)**1.6;r.uniform3f(i.uRipple,_.x-e*12,_.y,t)}else r.uniform3f(i.uRipple,0,0,0);r.drawArrays(r.TRIANGLES,0,3)}function y(e){if(f=requestAnimationFrame(y),e-d<1e3/30-2)return;let t=Math.min((e-d)/1e3,.08);d=e,u+=t;let n=1-Math.exp(-t/.45);p+=(h-p)*n,m+=(g-m)*n,l=l.map((e,t)=>e+(c[t]-e)*n),v()}function b(){cancelAnimationFrame(f),document.hidden||!i||r.isContextLost()||(t()?(p=m=0,_=null,l=c,v()):f=requestAnimationFrame(y))}function x(){let e=Math.min(.65,Math.sqrt(28e4/(innerWidth*innerHeight)));n.width=Math.max(1,Math.round(n.clientWidth*e)),n.height=Math.max(1,Math.round(n.clientHeight*e)),r.viewport(0,0,n.width,n.height),v()}new ResizeObserver(x).observe(n),window.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(h=e.clientX/innerWidth-.5,g=e.clientY/innerHeight-.5)},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{h=g=0}),window.addEventListener(`pointerdown`,e=>{if(t()||e.button!==0||e.target.closest(`button,a,input,dialog`))return;let n=a([e.clientX/innerWidth,e.clientY/innerHeight],innerWidth/innerHeight,{zoom:1,tilt:1.117,height:5.5},[p*.16,m*.08]);n&&(_={x:n[0],y:n[1],at:u})},{passive:!0}),window.addEventListener(`themechange`,()=>{c=o(),b()}),document.addEventListener(`visibilitychange`,b),n.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),cancelAnimationFrame(f)}),n.addEventListener(`webglcontextrestored`,()=>{i=s(r),x(),b()}),e(b),b()}export{c as t};