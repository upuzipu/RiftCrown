import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,j as n,n as r}from"./topbar-Cof9VpYA.js";import"./theme-B6j4xNsE.js";import{a,n as i}from"./createLucideIcon-BcfStkAo.js";import"./scrims-ui-eVv-Qp6i.js";import{t as o}from"./external-link-CEg7ogQS.js";import{n as s,p,t as l}from"./tournament-store-Cx53BSB4.js";var u=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,d=`#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[3];
uniform vec2 uPointer;
uniform float uReveal;
out vec4 outColor;

const float HEIGHT = 0.4;
const float BLEND = 0.55;
const float GLOW = 0.6;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

// The stops are OKLab, so the way between two colours has no grey in the middle.
vec3 oklabToSrgb(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  c = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * 2.0;
  int i = int(min(floor(x), 1.0));
  float f = x - float(i);
  return oklabToSrgb(mix(uStops[i], uStops[i + 1], f * f * (3.0 - 2.0 * f)));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / uResolution.y;
  float reach = uPointer.y * exp(-pow((X - uPointer.x) / 0.38, 2.0));

  vec3 glow = vec3(0.0);
  float cover = 0.0;
  for (int k = 0; k < 2; k++) {
    float layer = float(k);
    float seed = layer * 13.7;
    float pace = uTime * (1.0 - layer * 0.18);
    float warp = snoise(vec2(X * 0.45 + pace * 0.02 + seed, pace * 0.05 + seed));
    float wave = snoise(vec2(X * 0.75 + warp * 0.35 - pace * 0.03 + seed, pace * 0.07 - seed)) * 0.72
      + snoise(vec2(X * 1.6 + warp * 0.5 + pace * 0.04 - seed, pace * 0.1 + seed * 0.5)) * 0.28;
    float hem = HEIGHT + layer * 0.07 + wave * 0.15;
    hem += reach * 0.08 * (layer < 0.5 ? 1.0 : 0.4);
    hem = mix(-0.25, hem, uReveal);

    float soft = (0.04 + BLEND * 0.16) * (1.0 + layer * 0.9);
    float rise = hem - y;
    float body = pow(smootherstep(-soft - GLOW * 0.14, 0.26 + soft * 0.6, rise), 1.5 + GLOW * 0.6);
    float lobes = 0.86 + 0.14 * snoise(vec2(X * 0.9 - pace * 0.025 + seed, y * 0.3 + pace * 0.04));
    float alpha = body * lobes * (layer < 0.5 ? 1.0 : 0.32);
    alpha = clamp(alpha * (1.0 + reach * 0.25 * smootherstep(0.9, 0.0, abs(y - hem))), 0.0, 1.0);

    vec3 tint = ramp(u + 0.05 * sin(pace * 0.08 + layer * 2.3) + layer * 0.1 + max(rise, 0.0) * 0.05);
    glow = 1.0 - (1.0 - glow) * (1.0 - tint * alpha);
    cover = 1.0 - (1.0 - cover) * (1.0 - alpha);
  }
  float fade = smootherstep(0.0, 0.7, uReveal);
  float dither = (hash(frag) - 0.5) / 255.0;
  outColor = vec4(glow * fade + dither, clamp(cover * fade + dither, 0.0, 1.0));
}`,f=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4;function c(){let[e,t,n]=function(e){let[t,n,r]=[1,3,5].map(t=>f(parseInt(e.slice(t,t+2),16)/255)),a=Math.cbrt(.4122214708*t+.5363325363*n+.0514459929*r),i=Math.cbrt(.2119034982*t+.6806995451*n+.1073969566*r),o=Math.cbrt(.0883024619*t+.2817188376*n+.6299787005*r);return[.2104542553*a+.793617785*i-.0040720468*o,1.9779984951*a-2.428592205*i+.4505937099*o,.0259040371*a+.7827717662*i-.808675766*o]}(getComputedStyle(document.documentElement).getPropertyValue(`--swatch`).trim());return[-.7,0,.35].flatMap(r=>[Math.min(e,.7)*(r?.86:1),t*Math.cos(r)-n*Math.sin(r),t*Math.sin(r)+n*Math.cos(r)])}function m(e){let t=e.createProgram();for(let[n,r]of[[e.VERTEX_SHADER,u],[e.FRAGMENT_SHADER,d]]){let a=e.createShader(n);e.shaderSource(a,r),e.compileShader(a),e.attachShader(t,a)}if(e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))return null;e.useProgram(t),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let n=e.getAttribLocation(t,`aPosition`);return e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),Object.fromEntries([`uResolution`,`uTime`,`uStops`,`uPointer`,`uReveal`].map(n=>[n,e.getUniformLocation(t,n)]))}var h=.5;function g(){let e=document.createElement(`canvas`);e.className=`aurora`,e.setAttribute(`aria-hidden`,`true`);let n=e.getContext(`webgl2`,{antialias:!1,depth:!1,stencil:!1,powerPreference:`low-power`}),a=n&&m(n);if(!a)return;document.body.prepend(e);let i=c(),o=i,s={x:0,inside:!1},[p,l,u,d,f,g]=[6,0,0,0,0,0];function _(){n.isContextLost()||(n.uniform2f(a.uResolution,e.width,e.height),n.uniform1f(a.uTime,p),n.uniform3fv(a.uStops,i),n.uniform2f(a.uPointer,u,d),n.uniform1f(a.uReveal,1-(1-l)**3),n.drawArrays(n.TRIANGLES,0,3))}function v(e){if(g=requestAnimationFrame(v),e-f<31.333333333333336)return;let t=Math.min((e-f)/1e3,.05);f=e,p+=t,l=Math.min(1,l+t/2.4),s.inside&&(u+=((s.x-innerWidth/2)/innerHeight-u)*(1-Math.exp(-t/.6))),d+=(s.inside-d)*(1-Math.exp(-t/1.1)),i=i.map((e,n)=>e+(o[n]-e)*(1-Math.exp(-t/.35))),_()}function y(){cancelAnimationFrame(g),document.hidden||(r()?(l=1,d=0,i=o,_()):g=requestAnimationFrame(v))}function b(){e.width=Math.max(1,Math.round(e.clientWidth*h)),e.height=Math.max(1,Math.round(e.clientHeight*h)),n.viewport(0,0,e.width,e.height),_()}new ResizeObserver(b).observe(e),window.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(!s.inside&&d<.05&&(u=(e.clientX-innerWidth/2)/innerHeight),s.x=e.clientX,s.inside=!0)},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{s.inside=!1}),window.addEventListener(`themechange`,()=>{o=c(),y()}),document.addEventListener(`visibilitychange`,y),e.addEventListener(`webglcontextlost`,e=>e.preventDefault()),e.addEventListener(`webglcontextrestored`,()=>{(a=m(n))&&b()}),t(y),y()}var _=e(a(),1),v=i(),y=`/RiftCrown/tournaments/rift-crown/`,b=e=>y+`match/?id=`+e.id;function x(){let e=_.useSyncExternalStore(s,l);return{state:e,event:_.useMemo(()=>p(e),[e])}}function S({team:e,className:t=`opgg`}){return v.jsxs(`a`,{className:t,href:n(e),target:`_blank`,rel:`noreferrer`,"aria-label":`Мультипоиск OP.GG: `+e.name,children:[`OP.GG`,v.jsx(o,{"aria-hidden":`true`})]})}function C({team:e}){return v.jsx(`ul`,{className:`roster`,"aria-label":`Состав команды `+e.name,children:e.players.map(e=>v.jsxs(`li`,{children:[v.jsxs(`strong`,{children:[e.name,e.captain&&v.jsx(`small`,{children:`Капитан`})]}),v.jsx(`span`,{children:e.role}),v.jsx(`span`,{children:e.rank})]},e.id))})}export{x as a,b as i,C as n,g as o,y as r,S as t};