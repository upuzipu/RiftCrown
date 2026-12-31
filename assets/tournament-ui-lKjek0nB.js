import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,j as n,n as r}from"./topbar-D9q1TiTa.js";import"./theme-B6j4xNsE.js";import{a as i,t as a}from"./jsx-runtime-DdYtHZtI.js";import"./scrims-ui-BIDYlHEf.js";import{t as o}from"./external-link-GB3afTkH.js";import{n as s,p,t as l}from"./tournament-store-B1N99hFy.js";var u=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,d=`#version 300 es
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
}`,f=(e,t,n,r)=>{let i=(e[0]-.5)*t,a=e[1]-.5,o=Math.PI/2.3/Math.max(n.zoom,.05),s=Math.hypot(i,a),p=o*s,l=[0,-Math.sin(p),-Math.cos(p)],u=s>1e-5?i/s:1,d=s>1e-5?a/s:0;l=[u*l[0]+d*l[1],-d*l[0]+u*l[1],l[2]];let f=n.tilt+r[1],c=Math.cos(f),m=Math.sin(f);l=[c*l[0]-m*l[2],l[1],m*l[0]+c*l[2]];let h=Math.cos(r[0]),g=Math.sin(r[0]);return l=[h*l[0]-g*l[1],g*l[0]+h*l[1],l[2]]},c=(e,t,n,r)=>{let i=f(e,t,n,r);if(i[2]>-.02)return null;let a=(30-n.height)/-i[2];return[i[0]*a,i[1]*a]};function m(){let e=getComputedStyle(document.documentElement).getPropertyValue(`--swatch`).trim();return[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255)}function h(e){let t=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,u],[e.FRAGMENT_SHADER,d]]){let i=e.createShader(n);e.shaderSource(i,r),e.compileShader(i),e.attachShader(t,i),e.deleteShader(i)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))return null;e.useProgram(t),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let n=e.getAttribLocation(t,`aPosition`);return e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),Object.fromEntries([`uResolution`,`uTime`,`uWave`,`uLook`,`uSun`,`uRipple`].map(n=>[n,e.getUniformLocation(t,n)]))}function g(){let e=document.createElement(`canvas`);e.className=`gradient-waves`,e.setAttribute(`aria-hidden`,`true`);let n=e.getContext(`webgl2`,{antialias:!1,depth:!1,powerPreference:`low-power`}),i=n&&h(n);if(!i)return;document.body.prepend(e);let a=m(),o=a,s=0,p=0,l=0,u=0,d=0,f=0,g=0,_;function v(){if(!i||n.isContextLost())return;let t=2.094+u,r=.52+d*.42;if(n.uniform2f(i.uResolution,e.width,e.height),n.uniform1f(i.uTime,2+s*.28),n.uniform2f(i.uLook,u*.16,d*.08),n.uniform3f(i.uSun,Math.cos(r)*Math.cos(t),Math.cos(r)*Math.sin(t),Math.sin(r)),n.uniform3fv(i.uWave,o),_&&s-_.at>=3.2&&(_=null),_){let e=s-_.at,t=5*(1-Math.exp(-e*4))*(1-e/3.2)**1.6;n.uniform3f(i.uRipple,_.x-e*12,_.y,t)}else n.uniform3f(i.uRipple,0,0,0);n.drawArrays(n.TRIANGLES,0,3)}function y(e){if(l=requestAnimationFrame(y),e-p<1e3/30-2)return;let t=Math.min((e-p)/1e3,.08);p=e,s+=t;let n=1-Math.exp(-t/.45);u+=(f-u)*n,d+=(g-d)*n,o=o.map((e,t)=>e+(a[t]-e)*n),v()}function b(){cancelAnimationFrame(l),document.hidden||!i||n.isContextLost()||(r()?(u=d=0,_=null,o=a,v()):l=requestAnimationFrame(y))}function x(){let t=Math.min(.65,Math.sqrt(28e4/(innerWidth*innerHeight)));e.width=Math.max(1,Math.round(e.clientWidth*t)),e.height=Math.max(1,Math.round(e.clientHeight*t)),n.viewport(0,0,e.width,e.height),v()}new ResizeObserver(x).observe(e),window.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(f=e.clientX/innerWidth-.5,g=e.clientY/innerHeight-.5)},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{f=g=0}),window.addEventListener(`pointerdown`,e=>{if(r()||e.button!==0||e.target.closest(`button,a,input,dialog`))return;let t=c([e.clientX/innerWidth,e.clientY/innerHeight],innerWidth/innerHeight,{zoom:1,tilt:1.117,height:5.5},[u*.16,d*.08]);t&&(_={x:t[0],y:t[1],at:s})},{passive:!0}),window.addEventListener(`themechange`,()=>{a=m(),b()}),document.addEventListener(`visibilitychange`,b),e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),cancelAnimationFrame(l)}),e.addEventListener(`webglcontextrestored`,()=>{i=h(n),x(),b()}),t(b),b()}var _=e(i(),1),v=a(),y=`/RiftCrown/tournaments/rift-crown/`,b=e=>y+`match/?id=`+e.id;function x(){let e=_.useSyncExternalStore(s,l);return{state:e,event:_.useMemo(()=>p(e),[e])}}function S({team:e,className:t=`opgg`}){return v.jsxs(`a`,{className:t,href:n(e),target:`_blank`,rel:`noreferrer`,"aria-label":`Мультипоиск OP.GG: `+e.name,children:[`OP.GG`,v.jsx(o,{"aria-hidden":`true`})]})}function C({team:e}){return v.jsx(`ul`,{className:`roster`,"aria-label":`Состав команды `+e.name,children:e.players.map(e=>v.jsxs(`li`,{children:[v.jsxs(`strong`,{children:[e.name,e.captain&&v.jsx(`small`,{children:`Капитан`})]}),v.jsx(`span`,{children:e.role}),v.jsx(`span`,{children:e.rank})]},e.id))})}export{x as a,b as i,C as n,g as o,y as r,S as t};