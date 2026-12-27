import{a as e,c as t,i as n,n as r}from"./createLucideIcon-CZFzn_W-.js";import{A as i,C as a,D as o,E as s,M as c,N as l,O as u,S as d,T as f,_ as p,a as m,b as h,c as g,d as _,g as v,h as y,j as b,k as x,l as S,m as C,o as w,p as T,u as E,v as D,w as O,x as k,y as ee}from"./hub-Dkm97pFK.js";import{t as te}from"./info-1DaFQA4E.js";import{n as A,t as j}from"./dist-BNVZHJsv.js";import{O as ne,f as re,h as ie,m as ae}from"./bell-B4yN7dBC.js";import{a as oe,c as se,i as ce,n as le,o as ue,r as de,s as fe,t as pe}from"./BarChart-BzWOtcjL.js";import{r as me,t as he}from"./proxy-Dhmu_nCn.js";import{i as ge}from"./scrims-ui-Ftt13JSK.js";var M=t(e(),1),N=t(e()),P=r(),_e=Object.defineProperty,F=(e,t)=>_e(e,`name`,{value:t,configurable:!0}),[et,tt]=p(`DismissableLayer`),[nt,rt]=et(`DismissableLayerProvider`,{onInertElementsAdded:F(()=>void 0,`onInertElementsAdded`)}),it=`dismissableLayer.update`,at=`dismissableLayer.pointerDownOutside`,ot=`dismissableLayer.focusOutside`,st,ct=M.createContext({layers:new Set,layersWithOutsidePointerEventsDisabled:new Set,branches:new Set,inertCallbacks:new Map,dismissableSurfaces:new Set,parentLayerRefs:new WeakMap}),lt=M.createContext(null),ut=null,dt=M.forwardRef(F(function(e,t){let{disableOutsidePointerEvents:n=!1,deferPointerDownOutside:r=!1,onEscapeKeyDown:i,onPointerDownOutside:a,onFocusOutside:o,onInteractOutside:s,onDismiss:c,__scopeDismissableLayer:u,...f}=e,p=M.useContext(ct),m=M.useContext(lt),[h,g]=M.useState(null),_=M.useRef(null),y=l?d(h):void 0,[,b]=M.useState({}),C=v(t,g,_),w=Array.from(p.layers),T=Math.max(-1,...Array.from(p.layersWithOutsidePointerEventsDisabled,e=>w.indexOf(e))),E=h?w.indexOf(h):-1,O=p.layersWithOutsidePointerEventsDisabled.size>0||n,k=E>=T,ee=M.useRef(!1),te=en(e=>{a?.(e),s?.(e),e.defaultPrevented||c?.()},{ownerDocument:y,deferPointerDownOutside:r,isDeferredPointerDownOutsideRef:ee,dismissableSurfaces:p.dismissableSurfaces,shouldHandlePointerDownOutside:M.useCallback(e=>{let t=e.composedPath()[0]??e.target;if(!x(t))return!1;let n=[...p.branches].some(t=>nn(e,t));return k&&!n},[p.branches,k])}),A=M.useRef(!0);M.useEffect(()=>{A.current=!0;let e=window.setTimeout(()=>{A.current=!1},0);return()=>window.clearTimeout(e)},[]);let ne=tn(e=>{if(ee.current)return;let t=e.target;[...p.branches].some(e=>e.contains(t))||A.current&&pt(p.parentLayerRefs,m,t)||(o?.(e),s?.(e),e.defaultPrevented||c?.())},y),re=j(e=>{if(e.key!==`Escape`||e.isComposing||e.keyCode===229)return;let t=Array.from(p.layers);h!=null&&t[t.length-1]===h&&(i?.(e),!e.defaultPrevented&&c&&(e.preventDefault(),c()))});M.useEffect(()=>{if(h&&y)return y.addEventListener(`keydown`,re,{capture:!0}),()=>y.removeEventListener(`keydown`,re,{capture:!0})},[y,h,re]);let{onInertElementsAdded:ie}=rt(`DismissableLayer`,u);return M.useEffect(()=>{if(h&&y)return n&&(p.layersWithOutsidePointerEventsDisabled.size===0&&(st=y.body.style.pointerEvents,y.body.style.pointerEvents=`none`,ut=on(y,p)),p.layersWithOutsidePointerEventsDisabled.add(h),p.inertCallbacks.set(h,ie)),ft(p,h,m),rn(),()=>{n&&(p.layersWithOutsidePointerEventsDisabled.delete(h),p.inertCallbacks.delete(h),p.layersWithOutsidePointerEventsDisabled.size===0&&(y.body.style.pointerEvents=st,ut?.disconnect(),ut=null))}},[h,y,n,p,m,ie]),M.useEffect(()=>()=>{h&&(p.layers.delete(h),p.layersWithOutsidePointerEventsDisabled.delete(h),p.parentLayerRefs.delete(h),p.inertCallbacks.delete(h),rn())},[h,p]),M.useEffect(()=>{let e=F(()=>b({}),`handleUpdate`);return document.addEventListener(it,e),()=>{document.removeEventListener(it,e)}},[]),P.jsx(lt.Provider,{value:_,children:P.jsx(S.div,{...f,ref:C,style:{pointerEvents:O?k?`auto`:`none`:void 0,...e.style},onFocusCapture:D(e.onFocusCapture,ne.onFocusCapture),onBlurCapture:D(e.onBlurCapture,ne.onBlurCapture),onPointerDownCapture:D(e.onPointerDownCapture,te.onPointerDownCapture)})})},`DismissableLayer`));function ft(e,t,n){if(n&&e.parentLayerRefs.set(t,n),e.layers.has(t))return;let r=[...e.layers],i=r.findIndex(n=>mt(e.parentLayerRefs,n,t));if(i===-1)e.layers.add(t);else{r.splice(i,0,t),e.layers.clear();for(let t of r)e.layers.add(t)}}function pt(e,t,n){let r=t?.current;for(;r;){if(r.contains(n))return!0;r=e.get(r)?.current}return!1}function mt(e,t,n){let r=e.get(t)?.current;for(;r;){if(r===n)return!0;r=e.get(r)?.current}return!1}F(ft,`addLayer`),F(pt,`isInsideAncestorLayer`),F(mt,`isNestedLayer`);var ht=M.forwardRef(F(function(e,t){let n=M.useContext(ct),r=M.useRef(null),i=v(t,r);return M.useEffect(()=>{let e=r.current;if(e)return n.branches.add(e),()=>{n.branches.delete(e)}},[n.branches]),P.jsx(S.div,{...e,ref:i})},`DismissableLayerBranch`)),gt=F(()=>{},`NOOP_CLICK_LISTENER_FOR_IOS_SAFARI_TAPS`);F(function(){let e=M.useContext(ct),[t,n]=M.useState(null);return M.useEffect(()=>{if(t)return e.dismissableSurfaces.add(t),t.addEventListener(`click`,gt),()=>{e.dismissableSurfaces.delete(t),t.removeEventListener(`click`,gt)}},[t,e.dismissableSurfaces]),n},`useDismissableLayerSurface`);var _t=F(()=>!0,`IS_TRUE`);function en(e,t){let{ownerDocument:n,deferPointerDownOutside:r=!1,isDeferredPointerDownOutsideRef:i,dismissableSurfaces:a,shouldHandlePointerDownOutside:o=_t}=t,s=j(e),c=M.useRef(!1),l=M.useRef(!1),u=M.useRef(new Map),f=M.useRef(e=>{});return M.useEffect(()=>{let e=n??d(null),t=!0,p=null,m=new Set;function h(){p=null,l.current=!1,i.current=!1,u.current.clear()}function g(){return Array.from(u.current.values()).some(Boolean)}function _(e){if(l.current&&([...a].some(t=>nn(e,t))||u.current.set(e.type,!0),e.type===`click`)){let t=window.setTimeout(()=>{m.delete(t),l.current&&f.current(e)},0);m.add(t)}}function v(e){l.current&&u.current.set(e.type,!1)}F(h,`resetOutsideInteraction`),F(g,`isOutsideInteractionIntercepted`),F(_,`handleInteractionCapture`),F(v,`handleInteractionBubble`);let y=F(n=>{if((n.composedPath()[0]??n.target)&&!c.current){let a=function(){e.removeEventListener(`click`,f.current);let t=r&&g();h(),t||an(at,s,d,{discrete:!0})};if(F(a,`handleAndDispatchPointerDownOutsideEvent`),!o(n)){e.removeEventListener(`click`,f.current),h(),c.current=!1;return}let d={originalEvent:n},m=n.pointerType===`touch`||n.button===0&&(r||n.pointerType===`pen`);p=n.pointerId,l.current=!0,i.current=m,u.current.clear(),m?(e.removeEventListener(`click`,f.current),f.current=e=>{e.isTrusted?a():queueMicrotask(()=>{t&&l.current&&a()})},e.addEventListener(`click`,f.current,{once:!0})):a()}else e.removeEventListener(`click`,f.current),h();c.current=!1},`handlePointerDown`),b=F(t=>{l.current&&t.pointerId===p&&(e.removeEventListener(`click`,f.current),h())},`handlePointerCancel`);e.addEventListener(`pointercancel`,b,!0);let x=[`pointerup`,`mousedown`,`mouseup`,`touchstart`,`touchend`,`click`];for(let t of x)e.addEventListener(t,_,!0),e.addEventListener(t,v);let S=window.setTimeout(()=>{m.delete(S),e.addEventListener(`pointerdown`,y)},0);return m.add(S),()=>{t=!1,h();for(let e of m)window.clearTimeout(e);e.removeEventListener(`pointerdown`,y),e.removeEventListener(`pointercancel`,b,!0),e.removeEventListener(`click`,f.current);for(let t of x)e.removeEventListener(t,_,!0),e.removeEventListener(t,v)}},[n,s,r,i,a,o]),{onPointerDownCapture:F(()=>c.current=!0,`onPointerDownCapture`)}}function tn(e,t){let n=j(e),r=M.useRef(!1),i=M.useRef(null);return M.useEffect(()=>{let e=t??d(null),o=a(e),s,c=F(e=>{e.target&&!r.current&&e.target!==i.current&&an(ot,n,{originalEvent:e},{discrete:!1})},`handleFocus`);e.addEventListener(`focusin`,c);let l=F(()=>{s!==void 0&&(o.clearTimeout(s),s=void 0),i.current=e.activeElement},`handleWindowBlur`),u=F(()=>{s!==void 0&&o.clearTimeout(s),s=o.setTimeout(()=>{i.current=null,s=void 0},0)},`handleWindowFocus`);return o.addEventListener(`blur`,l),o.addEventListener(`focus`,u),()=>{e.removeEventListener(`focusin`,c),o.removeEventListener(`blur`,l),o.removeEventListener(`focus`,u),s!==void 0&&o.clearTimeout(s),i.current=null}},[t,n]),{onFocusCapture:F(()=>r.current=!0,`onFocusCapture`),onBlurCapture:F(()=>r.current=!1,`onBlurCapture`)}}function nn(e,t){let n=e.composedPath();return n.length>0?n.includes(t):x(e.target)&&t.contains(e.target)}function rn(){let e=new CustomEvent(it);document.dispatchEvent(e)}function an(e,t,n,{discrete:r}){let i=n.originalEvent.target,a=new CustomEvent(e,{bubbles:!1,cancelable:!0,detail:n});t&&i.addEventListener(e,t,{once:!0}),r?E(i,a):i.dispatchEvent(a)}function on(e,t){let n=e.body,r=new MutationObserver(e=>{let n=new Set;for(let t of e)for(let e of t.addedNodes)sn(e)&&cn(e)&&(e.style.pointerEvents===``||e.style.pointerEvents===`inherit`)&&n.add(e);if(n.size===0)return;let r=[...t.layers].filter(e=>t.layersWithOutsidePointerEventsDisabled.has(e)),i=r[r.length-1];(i?t.inertCallbacks.get(i):void 0)?.(n)});return r.observe(n,{childList:!0}),r}function sn(e){let t=e.ownerDocument?.defaultView;return t?e instanceof t.Element:e instanceof Element}function cn(e){return`style`in e&&e.style!=null&&typeof e.style==`object`}F(en,`usePointerDownOutside`),F(tn,`useFocusOutside`),F(nn,`isEventWithinElement`),F(rn,`dispatchUpdate`),F(an,`handleAndDispatchCustomEvent`),F(on,`observeBodyPointerEvents`),F(sn,`isAnyElement`),F(cn,`isStylableElement`);var ln=Object.defineProperty,un=(e,t)=>ln(e,`name`,{value:t,configurable:!0}),dn=new WeakMap;function fn(e){M.useEffect(()=>{if(e===null)return;let t=d(e);if(!t.body)return;let n=dn.get(t);n||(n={count:0,start:pn(t),end:pn(t)},dn.set(t,n));let{start:r,end:i}=n;return t.body.firstElementChild!==r&&t.body.insertAdjacentElement(`afterbegin`,r),t.body.lastElementChild!==i&&t.body.insertAdjacentElement(`beforeend`,i),n.count++,()=>{n.count===1&&(n.start.remove(),n.end.remove(),dn.delete(t)),n.count=Math.max(0,n.count-1)}},[e])}function pn(e){let t=e.createElement(`span`);return t.setAttribute(`data-radix-focus-guard`,``),t.tabIndex=0,t.style.outline=`none`,t.style.opacity=`0`,t.style.position=`fixed`,t.style.pointerEvents=`none`,t}un(function(e){return fn(),e.children},`FocusGuards`),un(fn,`useFocusGuards`),un(pn,`createFocusGuard`);var mn=Object.defineProperty,I=(e,t)=>mn(e,`name`,{value:t,configurable:!0}),hn=`focusScope.autoFocusOnMount`,gn=`focusScope.autoFocusOnUnmount`,_n={bubbles:!1,cancelable:!0},er=M.createContext(null);er.displayName=`ParentFocusScopeContext`;var tr=M.createContext(null);tr.displayName=`FocusScopeTabBoundaryContext`;var nr=M.forwardRef(I(function(e,t){let{loop:n=!1,trapped:r=!1,branches:a,onMountAutoFocus:o,onUnmountAutoFocus:l,...u}=e,[p,m]=M.useState(null),h=j(o),g=j(l),_=M.useRef(null),y=M.useRef(void 0),b=v(t,m),x=M.useRef(a);M.useEffect(()=>{x.current=a});let C=M.useCallback(e=>{if(!e)return!1;if(p?.contains(e))return!0;let t=x.current;return t?t.some(t=>t.contains(e)):!1},[p]),w=M.useRef({paused:!1,pause(){this.paused=!0},resume(){this.paused=!1}}).current,T=M.useContext(tr),E=M.useContext(er),D=M.useRef({isMounted:!1,pendingNestedMounts:new Set}).current;M.useEffect(()=>{if(!r||!p)return;let e=!1;function t(){if(!e){e=!0;try{fr(_.current,{select:!0})}finally{e=!1}}}I(t,`restoreFocus`);let n=new WeakSet;function i(e){if(n.add(e),w.paused||!p)return;let r=e.target;C(r)?_.current=r:t()}function a(e){if(w.paused||!p)return;let n=e.relatedTarget;n!==null&&(C(n)||t())}function o(e){if(p&&O(p)===d(p).body&&!C(_.current)){for(let t of e)if(t.removedNodes.length>0){fr(p);return}}}function s(e){n.has(e)||i(e)}I(i,`handleFocusIn`),I(a,`handleFocusOut`),I(o,`handleMutations`),I(s,`handleDocumentFocusIn`);let c=ur(p),l=d(p);c.addEventListener(`focusin`,i),c.addEventListener(`focusout`,a),c!==l&&l.addEventListener(`focusin`,s);let u=new MutationObserver(o);return u.observe(p,{childList:!0,subtree:!0}),()=>{c.removeEventListener(`focusin`,i),c.removeEventListener(`focusout`,a),l.removeEventListener(`focusin`,s),u.disconnect()}},[r,p,w.paused,C]),M.useEffect(()=>{let e;function t(t){let r=t?t.focusedElementBeforeMount:O(p??d(p));p&&(e=n(p,r,!!t)),D.isMounted=!0;for(let e of D.pendingNestedMounts)e({focusedElementBeforeMount:r});D.pendingNestedMounts.clear()}function n(e,t,n){window.clearTimeout(y.current),y.current=void 0,pr.add(w);let r=O(e),i=e.contains(t),a=e.contains(r)?t:r;if(!i){let t=new CustomEvent(hn,_n);e.addEventListener(hn,h),e.dispatchEvent(t),t.defaultPrevented||(cr(hr(f(e)),{select:!0}),O(e)===r&&!e.contains(r)&&fr(e))}let o=d(e),s=ur(e),c;if(n&&!C(O(e))){pr.remove(w),w.pause();let e=I(()=>{c?.(),w.resume(),pr.add(w)},`activate`),t=I(t=>{C(t.relatedTarget)&&e()},`handleFocusOut`),n=I(t=>{C(t.target)&&e()},`handleFocusIn`);s.addEventListener(`focusout`,t,{capture:!0}),s.addEventListener(`focusin`,n,{capture:!0}),c=I(()=>{s.removeEventListener(`focusout`,t,{capture:!0}),s.removeEventListener(`focusin`,n,{capture:!0}),c=void 0},`stopWaitingForFocus`)}return()=>{c?.(),e.removeEventListener(hn,h);let t=CustomEvent;y.current=window.setTimeout(()=>{y.current=void 0;let n=new t(gn,_n);e.addEventListener(gn,g),e.dispatchEvent(n),n.defaultPrevented||fr(a??o.body,{select:!0}),e.removeEventListener(gn,g),pr.remove(w)},0)}}return I(t,`mount`),I(n,`mountFocusScope`),E&&!E.isMounted?E.pendingNestedMounts.add(t):t(),()=>{E?.pendingNestedMounts.delete(t),D.isMounted=!1,e?.()}},[p,h,g,w,D,E,C]);let ee=M.useCallback(e=>{if(!n&&!r||w.paused||e.nativeEvent.isComposing||e.keyCode===229)return;let t=e.key===`Tab`&&!e.altKey&&!e.ctrlKey&&!e.metaKey,a=e.currentTarget,o=O(a);if(t&&o){let[t,r]=s(a);if(!(t&&r))o===a&&e.preventDefault();else{let s=e.shiftKey?t:r,l=e.shiftKey?r:t,u=o===s;if(!u&&a.contains(o)&&(i(o)||i(s))){let t=f(a,{position:o}),n=k(e.shiftKey?t.reverse():t,o).filter(c),[r]=n;r?lr(n,t)&&(e.preventDefault(),fr(r,{preventScroll:!1})):u=i(o)}u&&(e.preventDefault(),n&&fr(l,{select:!0,preventScroll:!1}))}}},[n,r,w.paused]);return P.jsx(er.Provider,{value:D,children:P.jsx(tr.Provider,{value:n||r?p:T,children:P.jsx(S.div,{tabIndex:-1,...u,ref:b,onKeyDown:ee})})})},`FocusScope`));function rr(){return M.useContext(tr)}I(rr,`useFocusScopeTabBoundary`);var ir=M.createContext(null);function ar({registry:e,children:t}){return e?P.jsx(ir.Provider,{value:e,children:t}):t}function or(){let[e,t]=M.useState([]);return{nodes:e,registry:M.useMemo(()=>({add:I(e=>t(t=>t.includes(e)?t:[...t,e]),`add`),remove:I(e=>t(t=>t.filter(t=>t!==e)),`remove`)}),[])}}function sr(e){let t=M.useContext(ir);M.useEffect(()=>{if(e&&t)return t.add(e),()=>t.remove(e)},[e,t])}function cr(e,{select:t=!1}={}){let[n]=e;if(!n)return;let r=O(n);for(let n of e)if(fr(n,{select:t}),O(n)!==r)return}function lr(e,t){let[n]=e;if(!n)return!1;let r=t.filter(e=>u(e,n));return r.length>e.length&&e.every(e=>r.includes(e))}function ur(e){let t=e.getRootNode();return t.nodeType===t.DOCUMENT_FRAGMENT_NODE&&`host`in t?t:d(e)}function dr(e){return e.tagName===`INPUT`&&typeof e.select==`function`}function fr(e,{select:t=!1,preventScroll:n=!0}={}){if(e&&e.focus){let r=O(e);e.focus({preventScroll:n}),e!==r&&dr(e)&&t&&e.select()}}I(ar,`FocusScopeBranchProvider`),I(or,`useFocusScopeBranchRegistry`),I(sr,`useFocusScopeBranch`),I(cr,`focusFirst`),I(lr,`isRestOfRadioGroup`),I(ur,`getRootNode`),I(dr,`isSelectableInput`),I(fr,`focus`);var pr=mr();function mr(){let e=[];return{add(t){e.includes(t)||(e[0]?.pause(),e.unshift(t),t.resume())},remove(t){e=A(e,t),e[0]?.resume()}}}function hr(e){return e.filter(e=>e.tagName!==`A`)}I(mr,`createFocusScopesStack`),I(hr,`removeLinks`);var gr=[`top`,`right`,`bottom`,`left`],_r=Math.min,ei=Math.max,ti=Math.round,ni=Math.floor,L=e=>({x:e,y:e}),ri={left:`right`,right:`left`,bottom:`top`,top:`bottom`};function ii(e,t,n){return ei(e,_r(t,n))}function R(e,t){return typeof e==`function`?e(t):e}function ai(e){return e.split(`-`)[0]}function oi(e){return e.split(`-`)[1]}function si(e){return e===`x`?`y`:`x`}function ci(e){return e===`y`?`height`:`width`}function z(e){let t=e[0];return t===`t`||t===`b`?`y`:`x`}function li(e){return si(z(e))}function ui(e){return e.includes(`start`)?e.replace(`start`,`end`):e.replace(`end`,`start`)}function di(e){let t=ai(e);return ri[t]+e.slice(t.length)}function fi(e){return typeof e==`number`?{top:e,right:e,bottom:e,left:e}:{top:e.top??0,right:e.right??0,bottom:e.bottom??0,left:e.left??0}}function pi(e){let{x:t,y:n,width:r,height:i}=e;return{width:r,height:i,top:n,left:t,right:t+r,bottom:n+i,x:t,y:n}}function mi(e,t,n){let{reference:r,floating:i}=e,a=z(t),o=li(t),s=ci(a),c=ci(o),l=ai(t),u=oi(t),d=r[c]/2-i[c]/2;return{[a]:l===`top`||l===`left`?r[a]-i[s]:r[a]+r[s],[o]:r[o]+r[c]/2-i[c]/2+(u?d*(u===`end`?1:-1)*(n&&a===`y`?-1:1):0)}}async function hi(e,t){t===void 0&&(t={});let{x:n,y:r,platform:i,rects:a,elements:o,strategy:s}=e,{boundary:c=`clippingAncestors`,rootBoundary:l=`viewport`,elementContext:u=`floating`,altBoundary:d=!1,padding:f=0}=R(t,e),p=fi(f),m=o[d?u===`floating`?`reference`:`floating`:u],h=pi(await i.getClippingRect({element:await(i.isElement==null?void 0:i.isElement(m))??!0?m:m.contextElement||await(i.getDocumentElement==null?void 0:i.getDocumentElement(o.floating)),boundary:c,rootBoundary:l,strategy:s})),g=u===`floating`?{x:n,y:r,width:a.floating.width,height:a.floating.height}:a.reference,_=await(i.getOffsetParent==null?void 0:i.getOffsetParent(o.floating)),v=pi(i.convertOffsetParentRelativeRectToViewportRelativeRect?await i.convertOffsetParentRelativeRectToViewportRelativeRect({elements:o,rect:g,offsetParent:_,strategy:s}):g),y=g.width?v.width/g.width:0,b=g.height?v.height/g.height:0,x=await(i.isElement==null?void 0:i.isElement(_))&&await(i.getScale==null?void 0:i.getScale(_))||{x:y||b||1,y:b||y||1};return{top:(h.top-v.top+p.top)/x.y,bottom:(v.bottom-h.bottom+p.bottom)/x.y,left:(h.left-v.left+p.left)/x.x,right:(v.right-h.right+p.right)/x.x}}var gi=50,_i=async(e,t,n)=>{let{placement:r=`bottom`,strategy:i=`absolute`,middleware:a=[],platform:o}=n,s=o.detectOverflow?o:{...o,detectOverflow:hi},c=await(o.isRTL==null?void 0:o.isRTL(t)),l=await o.getElementRects({reference:e,floating:t,strategy:i}),{x:u,y:d}=mi(l,r,c),f=r,p=0,m={};for(let n=0;n<a.length;n++){let h=a[n];if(!h)continue;let{name:g,fn:_}=h,{x:v,y,data:b,reset:x}=await _({x:u,y:d,initialPlacement:r,placement:f,strategy:i,middlewareData:m,rects:l,platform:s,elements:{reference:e,floating:t}});u=v??u,d=y??d,m[g]={...m[g],...b},x&&p<gi&&(p++,typeof x==`object`&&(x.placement&&(f=x.placement),x.rects&&(l=x.rects===!0?await o.getElementRects({reference:e,floating:t,strategy:i}):x.rects),{x:u,y:d}=mi(l,f,c)),n=-1)}return{x:u,y:d,placement:f,strategy:i,middlewareData:m}},ea=e=>({name:`arrow`,options:e,async fn(t){let{placement:n,rects:r,platform:i,elements:a,middlewareData:o}=t,{element:s,padding:c=0}=R(e,t)||{};if(s==null)return{};let l=fi(c),u=li(n),d=ci(u),f=await i.getDimensions(s),p=u===`y`,m=p?`top`:`left`,h=p?`bottom`:`right`,g=p?`clientHeight`:`clientWidth`,_=r.reference[d]+r.reference[u]-t[u]-r.floating[d],v=t[u]-r.reference[u],y=await(i.getOffsetParent==null?void 0:i.getOffsetParent(s)),b=y?y[g]:0;b&&await(i.isElement==null?void 0:i.isElement(y))||(b=a.floating[g]||r.floating[d]);let x=_/2-v/2,S=b/2-f[d]/2-1,C=_r(l[m],S),w=_r(l[h],S),T=b-f[d]-w,E=b/2-f[d]/2+x,D=ii(C,E,T),O=!o.arrow&&oi(n)!=null&&E!==D&&r.reference[d]/2-(E<C?C:w)-f[d]/2<0,k=O?E<C?E-C:E-T:0;return{[u]:t[u]+k,data:{[u]:D,centerOffset:E-D-k,...O&&{alignmentOffset:k}},reset:O}}}),ta=function(e){return e===void 0&&(e={}),{name:`flip`,options:e,async fn(t){var n,r,i;let{placement:a,middlewareData:o,rects:s,initialPlacement:c,platform:l,elements:u}=t,{mainAxis:d=!0,crossAxis:f=!0,fallbackPlacements:p,fallbackStrategy:m=`bestFit`,fallbackAxisSideDirection:h=`none`,flipAlignment:g=!0,..._}=R(e,t);if((i=o.arrow)!=null&&i.alignmentOffset)return{};let v=ai(a),y=z(c),b=ai(c)===c,x=await(l.isRTL==null?void 0:l.isRTL(u.floating)),S=p||(b||!g?[di(c)]:(n=c,r=di(n),[ui(n),r,ui(r)])),C=h!==`none`;!p&&C&&S.push(...function(e,t,n,r){let i=oi(e),a=function(e,t,n){return z(e)===`y`?t===!!n?[`right`,`left`]:[`left`,`right`]:t?[`top`,`bottom`]:[`bottom`,`top`]}(e,n===`start`,r);return i&&(a=a.map(e=>e+`-`+i),t&&(a=a.concat(a.map(ui)))),a}(c,g,h,x));let w=[c,...S],T=await l.detectOverflow(t,_),E=[],D=o.flip?.overflows||[];if(d&&E.push(T[v]),f){let e=function(e,t,n){n===void 0&&(n=!1);let r=oi(e),i=li(e),a=ci(i),o=i===`x`?r===(n?`end`:`start`)?`right`:`left`:r===`start`?`bottom`:`top`;return t.reference[a]>t.floating[a]&&(o=di(o)),[o,di(o)]}(a,s,x);E.push(T[e[0]],T[e[1]])}if(D=[...D,{placement:a,overflows:E}],!E.every(e=>e<=0)){let e=(o.flip?.index||0)+1,t=w[e];if(t&&(f!==`alignment`||y===z(t)||D.every(e=>z(e.placement)!==y||e.overflows[0]>0)))return{data:{index:e,overflows:D},reset:{placement:t}};let n=D.filter(e=>e.overflows[0]<=0).sort((e,t)=>e.overflows[1]-t.overflows[1])[0]?.placement;if(n||(m===`bestFit`?n=D.filter(e=>{let t=z(e.placement);return!C||t===y||t===`y`}).map(e=>[e.placement,e.overflows.reduce((e,t)=>e+(t>0?t:0),0)]).sort((e,t)=>e[1]-t[1])[0]?.[0]:m===`initialPlacement`&&(n=c)),a!==n)return{reset:{placement:n}}}return{}}}},na=function(e){return e===void 0&&(e={}),{name:`hide`,options:e,async fn(t){let{rects:n,platform:r}=t,{strategy:i=`referenceHidden`,...a}=R(e,t),o=i===`escaped`,s=function(e,t){return{top:e.top-t.height,right:e.right-t.width,bottom:e.bottom-t.height,left:e.left-t.width}}(await r.detectOverflow(t,{...a,...o?{altBoundary:!0}:{elementContext:`reference`}}),o?n.floating:n.reference);return{data:{[i+`Offsets`]:s,[i]:function(e){return gr.some(t=>e[t]>=0)}(s)}}}}},ra=new Set([`left`,`top`]);async function ia(e,t){let{placement:n,platform:r,elements:i}=e,a=await(r.isRTL==null?void 0:r.isRTL(i.floating)),o=ai(n),s=oi(n),c=z(n)===`y`,l=ra.has(o)?-1:1,u=a&&c?-1:1,d=R(t,e),f,p=0,m;return typeof d==`number`?f=d:(f=d.mainAxis||0,p=d.crossAxis||0,m=d.alignmentAxis),s&&typeof m==`number`&&(p=s===`end`?m*-1:m),c?{x:p*u,y:f*l}:{x:f*l,y:p*u}}var aa=function(e){return e===void 0&&(e=0),{name:`offset`,options:e,async fn(t){var n;let{x:r,y:i,placement:a,middlewareData:o}=t,s=await ia(t,e);return a===o.offset?.placement&&(n=o.arrow)!=null&&n.alignmentOffset?{}:{x:r+s.x,y:i+s.y,data:{...s,placement:a}}}}},oa=function(e){return e===void 0&&(e={}),{name:`shift`,options:e,async fn(t){let{x:n,y:r,placement:i,platform:a}=t,{mainAxis:o=!0,crossAxis:s=!1,limiter:c={fn:e=>{let{x:t,y:n}=e;return{x:t,y:n}}},...l}=R(e,t),u=await a.detectOverflow(t,l),d=z(i),f=si(d),p=t[f],m=t[d],h=(e,t)=>ii(t+u[e===`y`?`top`:`left`],t,t-u[e===`y`?`bottom`:`right`]);o&&(p=h(f,p)),s&&(m=h(d,m));let g=c.fn({...t,[f]:p,[d]:m});return{...g,data:{x:g.x-n,y:g.y-r,enabled:{[f]:o,[d]:s}}}}}},sa=function(e){return e===void 0&&(e={}),{options:e,fn(t){let{placement:n,rects:r,middlewareData:i}=t,{offset:a=0,mainAxis:o=!0,crossAxis:s=!0}=R(e,t),c=z(n),l=si(c),u=t[l],d=t[c],f=R(a,t),{mainAxis:p=0,crossAxis:m=0}=typeof f==`number`?{mainAxis:f}:f;if(o){let e=l===`y`?`height`:`width`,t=r.reference[l]-r.floating[e]+p,n=r.reference[l]+r.reference[e]-p;u<t?u=t:u>n&&(u=n)}if(s){let e=l===`y`?`width`:`height`,t=ra.has(ai(n)),a=i.offset?.[c]||0,o=r.reference[c]-r.floating[e]+(t?a:m),s=r.reference[c]+r.reference[e]+(t?-m:a);d<o?d=o:d>s&&(d=s)}return{[l]:u,[c]:d}}}},ca=function(e){return e===void 0&&(e={}),{name:`size`,options:e,async fn(t){let{placement:n,rects:r,platform:i,elements:a}=t,{apply:o=()=>{},...s}=R(e,t),c=await i.detectOverflow(t,s),l=ai(n),u=oi(n),d=z(n)===`y`,{width:f,height:p}=r.floating,m,h;d?(m=l,h=u===(await(i.isRTL==null?void 0:i.isRTL(a.floating))?`start`:`end`)?`left`:`right`):(h=l,m=u===`end`?`top`:`bottom`);let g=p-c.top-c.bottom,_=f-c.left-c.right,v=_r(p-c[m],g),y=_r(f-c[h],_),b=t.middlewareData.shift,x=!b,S=v,C=y;b!=null&&b.enabled.x&&(C=_),b!=null&&b.enabled.y&&(S=g),x&&!u&&(d?C=f-2*ei(c.left,c.right):S=p-2*ei(c.top,c.bottom)),await o({...t,availableWidth:C,availableHeight:S});let w=await i.getDimensions(a.floating);return f!==w.width||p!==w.height?{reset:{rects:!0}}:{}}}};function la(){return typeof window<`u`}function ua(e){return da(e)?(e.nodeName||``).toLowerCase():`#document`}function B(e){var t;return(e==null||(t=e.ownerDocument)==null?void 0:t.defaultView)||window}function V(e){return((da(e)?e.ownerDocument:e.document)||window.document)?.documentElement}function da(e){return la()?e instanceof Node||e instanceof B(e).Node:!1}function H(e){return la()?e instanceof Element||e instanceof B(e).Element:!1}function fa(e){return la()?e instanceof HTMLElement||e instanceof B(e).HTMLElement:!1}function pa(e){return!la()||typeof ShadowRoot>`u`?!1:e instanceof ShadowRoot||e instanceof B(e).ShadowRoot}function ma(e){let{overflow:t,overflowX:n,overflowY:r,display:i}=U(e);return/auto|scroll|overlay|hidden|clip/.test(t+r+n)&&i!==`inline`&&i!==`contents`}function ha(e){return/^(table|td|th)$/.test(ua(e))}var ga=[`:popover-open`,`:modal`];function _a(e){if(typeof e.matches!=`function`)return!1;for(let t=0;t<ga.length;)try{if(e.matches(ga[t]))return!0;t++}catch{ga.splice(t,1)}return!1}var eo=/transform|translate|scale|rotate|perspective|filter/,to=/paint|layout|strict|content/,no=e=>!!e&&e!==`none`,ro;function io(e){let t=H(e)?U(e):e;return no(t.transform)||no(t.translate)||no(t.scale)||no(t.rotate)||no(t.perspective)||!ao()&&(no(t.backdropFilter)||no(t.filter))||eo.test(t.willChange||``)||to.test(t.contain||``)}function ao(){return ro??=typeof CSS<`u`&&CSS.supports&&CSS.supports(`-webkit-backdrop-filter`,`none`)}function oo(e){return/^(html|body|#document)$/.test(ua(e))}function U(e){return B(e).getComputedStyle(e)}function so(e){return H(e)?{scrollLeft:e.scrollLeft,scrollTop:e.scrollTop}:{scrollLeft:e.scrollX,scrollTop:e.scrollY}}function co(e){if(ua(e)===`html`)return e;let t=e.assignedSlot||e.parentNode||pa(e)&&e.host||V(e);return pa(t)?t.host:t}function lo(e){let t=co(e);return oo(t)?(e.ownerDocument||e).body||V(e):fa(t)&&ma(t)?t:lo(t)}function uo(e,t,n){t===void 0&&(t=[]),n===void 0&&(n=!0);let r=lo(e),i=r===e.ownerDocument?.body||r===V(e),a=B(r);if(i){let e=fo(a);return t.concat(a,a.visualViewport||[],r&&ma(r)?r:[],e&&n?uo(e):[])}return t.concat(r,uo(r,[],n))}function fo(e){return e.parent&&Object.getPrototypeOf(e.parent)?e.frameElement:null}function po(e){let t=U(e),n=parseFloat(t.width)||0,r=parseFloat(t.height)||0,i=fa(e),a=i?e.offsetWidth:n,o=i?e.offsetHeight:r,s=ti(n)!==a||ti(r)!==o;return s&&(n=a,r=o),{width:n,height:r,$:s}}function mo(e){return H(e)?e:e.contextElement}function ho(e){let t=mo(e);if(!fa(t))return L(1);let n=t.getBoundingClientRect(),{width:r,height:i,$:a}=po(t),o=(a?ti(n.width):n.width)/r,s=(a?ti(n.height):n.height)/i;return{x:o&&Number.isFinite(o)?o:1,y:s&&Number.isFinite(s)?s:1}}var go=L(0);function _o(e){let t=B(e);return!ao()||!t.visualViewport?go:{x:t.visualViewport.offsetLeft,y:t.visualViewport.offsetTop}}function es(e,t,n,r){t===void 0&&(t=!1),n===void 0&&(n=!1);let i=e.getBoundingClientRect(),a=mo(e),o=t&&(!r||H(r))?ho(r||e):L(1),s=function(e,t,n){return t===void 0&&(t=!1),!!n&&t&&n===B(e)}(a,n,r)?_o(a):L(0),c=(i.left+s.x)/o.x,l=(i.top+s.y)/o.y,u=i.width/o.x,d=i.height/o.y;if(a&&r){let e=B(a),t=H(r)?B(r):r,n=e,i=fo(n);for(;i&&t!==n;){let e=ho(i),t=i.getBoundingClientRect(),r=U(i),a=t.left+(i.clientLeft+parseFloat(r.paddingLeft))*e.x,o=t.top+(i.clientTop+parseFloat(r.paddingTop))*e.y;c*=e.x,l*=e.y,u*=e.x,d*=e.y,c+=a,l+=o,n=B(i),i=fo(n)}}return pi({width:u,height:d,x:c,y:l})}function ts(e){return e.currentCSSZoom||1}function ns(e,t){return t===void 0&&(t=e.getBoundingClientRect()),t.left+e.scrollLeft}function rs(e,t){let n=e.getBoundingClientRect();return{x:n.left+t.scrollLeft-ns(e,n),y:n.top+t.scrollTop}}function is(e,t,n){let r;if(t===`viewport`||t===`layoutViewport`)r=function(e,t,n){n===void 0&&(n=`viewport`);let r=n===`layoutViewport`,i=B(e),a=V(e),o=i.visualViewport,s=a.clientWidth,c=a.clientHeight,l=0,u=0;if(o){let e=!ao()||t===`fixed`;r?e||(l=-o.offsetLeft,u=-o.offsetTop):(s=o.width,c=o.height,e&&(l=o.offsetLeft,u=o.offsetTop))}let d=ns(a,a.getBoundingClientRect()),f=i.document.compatMode===`BackCompat`?s-a.clientWidth:a.clientWidth-a.offsetWidth*ts(a);if(d<=0&&f>0&&f/ts(a.ownerDocument.body||a)<=25){let e=U(a).scrollbarGutter;e&&e!==`auto`&&(s-=f)}return{width:s,height:c,x:l,y:u}}(e,n,t);else if(t===`document`)r=function(e){let t=so(e),n=e.ownerDocument.body||e,r=ei(e.scrollWidth,e.clientWidth,n.scrollWidth,n.clientWidth),i=ei(e.scrollHeight,e.clientHeight,n.scrollHeight,n.clientHeight),a=-t.scrollLeft+ns(e),o=-t.scrollTop;return U(n).direction===`rtl`&&(a+=ei(e.clientWidth,n.clientWidth)-r),{width:r,height:i,x:a,y:o}}(V(e));else if(H(t))r=function(e,t){let n=es(e,!0,t===`fixed`),r=n.top+e.clientTop,i=n.left+e.clientLeft,a=ho(e);return{width:e.clientWidth*a.x,height:e.clientHeight*a.y,x:i*a.x,y:r*a.y}}(t,n);else{let n=_o(e);r={x:t.x-n.x,y:t.y-n.y,width:t.width,height:t.height}}return pi(r)}function as(e){return U(e).position===`static`}function os(e,t){if(!fa(e)||U(e).position===`fixed`)return null;if(t)return t(e);let n=e.offsetParent;return V(e)===n&&(n=n.ownerDocument.body),n}function ss(e,t){let n=B(e);if(_a(e))return n;if(!fa(e)){let t=co(e);for(;t&&!oo(t);){if(H(t)&&!as(t))return t;t=co(t)}return n}let r=os(e,t);for(;r&&ha(r)&&as(r);)r=os(r,t);return r&&oo(r)&&as(r)&&!io(r)?n:r||function(e){let t=co(e);for(;fa(t)&&!oo(t);){if(io(t))return t;if(_a(t))return null;t=co(t)}return null}(e)||n}var cs={convertOffsetParentRelativeRectToViewportRelativeRect:function(e){let{elements:t,rect:n,offsetParent:r,strategy:i}=e,a=i===`fixed`,o=V(r);if(r===o)return n;let s={scrollLeft:0,scrollTop:0},c=L(1),l=0,u=0,d=fa(r);if((d||!a)&&((ua(r)!==`body`||ma(o))&&(s=so(r)),d)){let e=es(r);c=ho(r),l=e.x+r.clientLeft*c.x,u=e.y+r.clientTop*c.y}let f=!d&&!a?rs(o,s):L(0);return!H(r)&&t&&(c=L(ts(t.floating))),{width:n.width*c.x,height:n.height*c.y,x:n.x*c.x-s.scrollLeft*(d?c.x:1)+l+f.x,y:n.y*c.y-s.scrollTop*(d?c.y:1)+u+f.y}},getDocumentElement:V,getClippingRect:function(e){let{element:t,boundary:n,rootBoundary:r,strategy:i}=e,a=[...n===`clippingAncestors`?_a(t)?[]:function(e,t){let n=t.get(e);if(n)return n;let r=uo(e,[],!1).filter(e=>H(e)&&!oo(e)),i=null,a=U(e).position===`fixed`,o=a?co(e):e;for(;H(o)&&!oo(o);){let e=U(o),t=io(o),n=i?i.position:a?`fixed`:``;if(!t&&(n===`fixed`||n===`absolute`&&e.position===`static`)?r=r.filter(e=>e!==o):i=e,_a(o)){let e=uo(o,[],!1);r=r.filter(t=>!e.includes(t));break}o=co(o)}return t.set(e,r),r}(t,this._c):[].concat(n),r],o=is(t,a[0],i),s=o.top,c=o.right,l=o.bottom,u=o.left;for(let e=1;e<a.length;e++){let n=is(t,a[e],i);s=ei(n.top,s),c=_r(n.right,c),l=_r(n.bottom,l),u=ei(n.left,u)}return{width:c-u,height:l-s,x:u,y:s}},getOffsetParent:ss,getElementRects:async function(e){let t=this.getOffsetParent||ss,n=await(0,this.getDimensions)(e.floating);return{reference:function(e,t,n,r){let i=fa(t),a=V(t),o=n===`fixed`,s=es(e,!0,o,t),c={scrollLeft:0,scrollTop:0},l=0,u=0;if((i||!o)&&((ua(t)!==`body`||ma(a))&&(c=so(t)),i)){let e=es(t,!0,o,t);l=e.x+t.clientLeft,u=e.y+t.clientTop}i||(l=ns(a));let d=!i&&!o?rs(a,c):L(0),f=H(t)?1:ts(r);return{x:(s.left+c.scrollLeft-l-d.x)/f,y:(s.top+c.scrollTop-u-d.y)/f,width:s.width/f,height:s.height/f}}(e.reference,await t(e.floating),e.strategy,e.floating),floating:{x:0,y:0,width:n.width,height:n.height}}},getClientRects:function(e){return e.getClientRects?Array.from(e.getClientRects()):[]},getDimensions:function(e){let{width:t,height:n}=po(e);return{width:t,height:n}},getScale:ho,isElement:H,isRTL:function(e){return U(e).direction===`rtl`}};function ls(e,t){return e.x===t.x&&e.y===t.y&&e.width===t.width&&e.height===t.height}var us=ea,ds=(e,t,n)=>{let r=new Map,i=n??{},a={...cs,...i.platform,_c:r};return _i(e,t,{...i,platform:a})},fs=t(n(),1),ps=typeof document<`u`?M.useLayoutEffect:function(){};function ms(e,t){if(e===t)return!0;if(typeof e!=typeof t)return!1;if(typeof e==`function`&&e.toString()===t.toString())return!0;let n,r,i;if(e&&t&&typeof e==`object`){if(Array.isArray(e)){if((n=e.length)!==t.length)return!1;for(r=n;r--!==0;)if(!ms(e[r],t[r]))return!1;return!0}if(i=Object.keys(e),(n=i.length)!==Object.keys(t).length)return!1;for(r=n;r--!==0;)if(!{}.hasOwnProperty.call(t,i[r]))return!1;for(r=n;r--!==0;){let n=i[r];if(!(n===`_owner`&&e.$$typeof)&&!ms(e[n],t[n]))return!1}return!0}return e!==e&&t!==t}function hs(e){return typeof window>`u`?1:(e.ownerDocument.defaultView||window).devicePixelRatio||1}function gs(e,t){let n=hs(e);return Math.round(t*n)/n}var _s={...M}.useInsertionEffect||(e=>e());function ec(e){let t=M.useRef(e);return _s(()=>{t.current=e}),t}var tc=e=>({name:`arrow`,options:e,fn(t){let{element:n,padding:r}=typeof e==`function`?e(t):e,i=n&&function(e){return{}.hasOwnProperty.call(e,`current`)}(n)?n.current:n;return i?us({element:i,padding:r}).fn(t):{}}}),nc=e=>(t,n)=>({...e(t),options:[t,n]}),rc=nc(aa),ic=nc(oa),ac=nc(sa),oc=nc(ta),sc=nc(ca),cc=nc(na),lc=nc(tc),uc=Object.defineProperty;function dc(e){let[t,n]=M.useState(void 0);return T(()=>{if(e){let t=e.offsetWidth,r=e.offsetHeight;n(e=>e&&e.width===t&&e.height===r?e:{width:t,height:r});let i=t,a=r,o=0,s=new ResizeObserver(t=>{if(!Array.isArray(t)||!t.length)return;let r=t[0];window.cancelAnimationFrame(o),o=window.requestAnimationFrame(()=>{let t,o;if(`borderBoxSize`in r){let e=r.borderBoxSize,n=Array.isArray(e)?e[0]:e;t=n.inlineSize,o=n.blockSize}else t=e.offsetWidth,o=e.offsetHeight;(t!==i||o!==a)&&(i=t,a=o,n({width:t,height:o}))})});return s.observe(e,{box:`border-box`}),()=>{window.cancelAnimationFrame(o),s.unobserve(e)}}n(void 0)},[e]),t}((e,t)=>uc(e,`name`,{value:t,configurable:!0}))(dc,`useSize`);var fc=Object.defineProperty,W=(e,t)=>fc(e,`name`,{value:t,configurable:!0}),pc={Partial:`partial`,Always:`always`},mc={Flip:`flip`,Shift:`shift`},hc={Optimized:`optimized`,Always:`always`},gc=`Popper`,[_c,el]=p(gc),[tl,nl]=_c(gc),rl=W(e=>{let{__scopePopper:t,children:n}=e,r=M.useRef(null),[i]=M.useState(()=>new Set),[a,o]=M.useState(void 0),s=M.useCallback(e=>{r.current=e;for(let t of i)t(e)},[i]),c=M.useCallback(e=>(i.add(e),()=>{i.delete(e)}),[i]);return P.jsx(tl,{scope:t,anchorRef:r,onAnchorChange:s,subscribeToAnchorChange:c,placementState:a,setPlacementState:o,children:n})},`Popper`),il=`PopperAnchor`,al=M.forwardRef(W(function(e,t){let{__scopePopper:n,virtualRef:r,...i}=e,a=nl(il,n),o=M.useRef(null),s=a.onAnchorChange,c=M.useCallback(e=>{o.current=e,e&&s(e)},[s]),l=v(t,c);M.useEffect(()=>{let e=r?.current||o.current;a.anchorRef.current!==e&&s(e)});let u=a.placementState&&fl(a.placementState),d=u?.[0],f=u?.[1];return r?null:P.jsx(S.div,{"data-radix-popper-side":d,"data-radix-popper-align":f,...i,ref:l})},`PopperAnchor`)),ol=`PopperContent`,[sl,cl]=_c(ol),ll=M.forwardRef(W(function(e,t){let{__scopePopper:n,side:r=`bottom`,sideOffset:i=0,align:o=`center`,alignOffset:s=0,arrowPadding:c=0,avoidCollisions:l=!0,collisionBoundary:u=[],collisionPadding:d=0,collisionStrategy:f=mc.Flip,sticky:p=pc.Partial,hideWhenDetached:m=!1,updatePositionStrategy:h=hc.Optimized,onPlaced:g,..._}=e,y=nl(ol,n),[b,x]=M.useState(null),{anchorRef:C,subscribeToAnchorChange:w}=y;T(()=>(x(C.current),w(x)),[C,w]);let[E,D]=M.useState(null),O=v(t,D),[k,ee]=M.useState(null),te=dc(k),A=te?.width??0,ne=te?.height??0,re=r+(o===`center`?``:`-`+o),ie=typeof d==`number`?d:{top:0,right:0,bottom:0,left:0,...d},ae=Array.isArray(u)?u:[u],oe=ae.length>0,se={padding:ie,boundary:ae.filter(ul),altBoundary:oe},{refs:ce,floatingStyles:le,placement:ue,isPositioned:de,middlewareData:fe,update:pe}=function(e){e===void 0&&(e={});let{placement:t=`bottom`,strategy:n=`absolute`,middleware:r=[],platform:i,elements:{reference:a,floating:o}={},transform:s=!0,whileElementsMounted:c,open:l}=e,[u,d]=M.useState({x:0,y:0,strategy:n,placement:t,middlewareData:{},isPositioned:!1}),[f,p]=M.useState(r);ms(f,r)||p(r);let[m,h]=M.useState(null),[g,_]=M.useState(null),v=M.useCallback(e=>{e!==S.current&&(S.current=e,h(e))},[]),y=M.useCallback(e=>{e!==C.current&&(C.current=e,_(e))},[]),b=a||m,x=o||g,S=M.useRef(null),C=M.useRef(null),w=M.useRef(u),T=c!=null,E=ec(c),D=ec({placement:t,strategy:n,middleware:f,...i&&{platform:i},open:l}),O=M.useCallback(()=>{S.current&&C.current&&ds(S.current,C.current,D.current).then(e=>{let t={...e,isPositioned:D.current.open!==!1};k.current&&!ms(w.current,t)&&(w.current=t,fs.flushSync(()=>{d(t)}))})},[D]);ps(()=>{l===!1&&w.current.isPositioned&&(w.current.isPositioned=!1,d(e=>({...e,isPositioned:!1})))},[l]);let k=M.useRef(!1);ps(()=>(k.current=!0,()=>{k.current=!1}),[]);let ee=M.useRef(!1);ps(()=>{if(b&&(S.current=b),x&&(C.current=x),b&&x){if(ee.current=!0,E.current)return E.current(b,x,O);O()}},[b,x,O,E,T]),ps(()=>{b&&x&&!ee.current&&O(),ee.current=!1},[b,x,O,T,t,n,f]);let te=M.useMemo(()=>({reference:S,floating:C,setReference:v,setFloating:y}),[v,y]),A=M.useMemo(()=>({reference:b,floating:x}),[b,x]),j=M.useMemo(()=>{let e={position:n,left:0,top:0};if(!A.floating)return e;let t=gs(A.floating,u.x),r=gs(A.floating,u.y);return s?{...e,transform:`translate(`+t+`px, `+r+`px)`,...hs(A.floating)>=1.5&&{willChange:`transform`}}:{position:n,left:t,top:r}},[n,s,A.floating,u.x,u.y]);return M.useMemo(()=>({...u,update:O,refs:te,elements:A,floatingStyles:j}),[u,O,te,A,j])}({strategy:`fixed`,placement:re,whileElementsMounted:W((...e)=>function(e,t,n,r){r===void 0&&(r={});let{ancestorScroll:i=!0,ancestorResize:a=!0,elementResize:o=typeof ResizeObserver==`function`,layoutShift:s=typeof IntersectionObserver==`function`,animationFrame:c=!1}=r,l=mo(e),u=i||a?[...l?uo(l):[],...t?uo(t):[]]:[];u.forEach(e=>{i&&e.addEventListener(`scroll`,n),a&&e.addEventListener(`resize`,n)});let d=l&&s?function(e,t,n){let r=null,i,a=V(e);function o(){var e;clearTimeout(i),(e=r)==null||e.disconnect(),r=null}function s(n,c){n===void 0&&(n=!1),c===void 0&&(c=1),o();let l=e.getBoundingClientRect(),{left:u,top:d,width:f,height:p}=l;if(n||t(),!f||!p)return;let m=ni(d),h=ni(a.clientWidth-(u+f)),g=ni(a.clientHeight-(d+p)),_=ni(u),v={rootMargin:-m+`px `+-h+`px `+-g+`px `+-_+`px`,threshold:ii(0,c,1)||1},y=!0;function b(t){let n=t[0].intersectionRatio;if(!ls(l,e.getBoundingClientRect()))return s();if(n!==c){if(!y)return s();n?s(!1,n):i=setTimeout(()=>{s(!1,1e-7)},1e3)}y=!1}try{r=new IntersectionObserver(b,{...v,root:a.ownerDocument})}catch{r=new IntersectionObserver(b,v)}r.observe(e)}let c=B(e),l=()=>s(n);return c.addEventListener(`resize`,l),s(!0),()=>{c.removeEventListener(`resize`,l),o()}}(l,n,a):null,f=-1,p=null,m=-1,h=-1,g=!1;o&&(p=new ResizeObserver(e=>{let r=!1,i=!1;e.forEach(e=>{let{target:n,contentRect:a}=e;if(n!==t){r=!0,i=!0;return}g&&(g=!1,r=!0);let{width:o,height:s}=a;(o!==m||s!==h)&&(r=!0),m=o,h=s}),r&&(p&&t&&(p.unobserve(t),cancelAnimationFrame(f),f=requestAnimationFrame(()=>{var e;(e=p)==null||e.observe(t)}),g=i),n())}),l&&!c&&p.observe(l),t&&p.observe(t));let _,v=null,y=!1;function b(){let t=es(e);v&&!ls(v,t)&&n(),v=t,y||(_=requestAnimationFrame(b))}return c&&b(),n(),()=>{var e;u.forEach(e=>{i&&e.removeEventListener(`scroll`,n),a&&e.removeEventListener(`resize`,n)}),d?.(),(e=p)==null||e.disconnect(),p=null,c&&(y=!0,cancelAnimationFrame(_))}}(...e,{animationFrame:h===hc.Always}),`whileElementsMounted`),elements:{reference:b},middleware:[rc({mainAxis:i+ne,alignmentAxis:s}),l&&ic({mainAxis:!0,crossAxis:f===mc.Shift,...p===pc.Partial?{limiter:ac()}:{},...se}),l&&f===mc.Flip&&oc({...se}),sc({...se,apply:W(({elements:e,rects:t,availableWidth:n,availableHeight:r})=>{let{width:i,height:a}=t.reference,o=e.floating.style;o.setProperty(`--radix-popper-available-width`,`${n}px`),o.setProperty(`--radix-popper-available-height`,`${r}px`),o.setProperty(`--radix-popper-anchor-width`,`${i}px`),o.setProperty(`--radix-popper-anchor-height`,`${a}px`)},`apply`)}),k&&lc({element:k,padding:c}),dl({arrowWidth:A,arrowHeight:ne}),m&&cc(oe?{strategy:`referenceHidden`,...se}:{strategy:`referenceHidden`,padding:se.padding,altBoundary:se.altBoundary})]}),me=y.setPlacementState;T(()=>(me(ue),()=>{me(void 0)}),[ue,me]);let he=M.useRef(e.dir);T(()=>{he.current!==e.dir&&(he.current=e.dir,pe())},[e.dir,pe]);let[ge,N]=fl(ue),_e=j(g);T(()=>{de&&_e?.()},[de,_e]);let F=fe.arrow?.x,et=fe.arrow?.y,tt=fe.arrow?.centerOffset!==0,[nt,rt]=M.useState();return T(()=>{E&&rt(a(E).getComputedStyle(E).zIndex)},[E]),P.jsx(`div`,{ref:ce.setFloating,"data-radix-popper-content-wrapper":``,style:{...le,transform:de?le.transform:`translate(0, -200%)`,minWidth:`max-content`,zIndex:nt,"--radix-popper-transform-origin":[fe.transformOrigin?.x,fe.transformOrigin?.y].join(` `),...fe.hide?.referenceHidden&&{visibility:`hidden`,pointerEvents:`none`}},dir:e.dir,children:P.jsx(sl,{scope:n,placedSide:ge,placedAlign:N,onArrowChange:ee,arrowX:F,arrowY:et,shouldHideArrow:tt,children:P.jsx(S.div,{"data-side":ge,"data-align":N,..._,ref:O,style:{..._.style,animation:de?_.style?.animation:`none`}})})})},`PopperContent`));function ul(e){return e!==null}W(ul,`isNotNull`);var dl=W(e=>({name:`transformOrigin`,options:e,async fn(t){let{placement:n,rects:r,middlewareData:i,elements:a,platform:o}=t,s=i.arrow?.centerOffset!==0,c=s?0:e.arrowWidth,l=s?0:e.arrowHeight,[u,d]=fl(n),f=u===`top`||u===`bottom`,p=(await o.isRTL?.(a.floating)&&f?{start:`100%`,center:`50%`,end:`0%`}:{start:`0%`,center:`50%`,end:`100%`})[d],m=i.arrow?0:i.shift?.[f?`x`:`y`]??0,h=m?`calc(${p} - ${m}px)`:p,g=(i.arrow?.x??0)+c/2,_=(i.arrow?.y??0)+l/2,v=``,y=``;return u===`bottom`?(v=s?h:`${g}px`,y=`${-l}px`):u===`top`?(v=s?h:`${g}px`,y=`${r.floating.height+l}px`):u===`right`?(v=`${-l}px`,y=s?h:`${_}px`):u===`left`&&(v=`${r.floating.width+l}px`,y=s?h:`${_}px`),{data:{x:v,y}}}}),`transformOrigin`);function fl(e){let[t,n=`center`]=e.split(`-`);return[t,n]}W(fl,`getSideAndAlignFromPlacement`);var pl=Object.defineProperty,ml=(e,t)=>pl(e,`name`,{value:t,configurable:!0}),hl=M.createContext(null),gl=M.forwardRef(ml(function(e,t){let{container:n,...r}=e,i=M.useContext(hl),a=M.useContext(_l),o=M.useRef(null),s=M.useCallback(e=>{o.current?.(),o.current=e&&a?a.register(e):null},[a]),c=v(t,s);if(!su())return null;let u=n||i||(l?d(null).body:null);return u?fs.createPortal(P.jsx(S.div,{...r,ref:c}),u):null},`Portal`)),_l=M.createContext(null);function eu({registry:e,children:t}){return P.jsx(_l.Provider,{value:e,children:t})}function tu(){let e=M.useContext(_l),[t]=M.useState(()=>{let t=new Set,n=new Set;return{elements:t,register(r){t.add(r);for(let e of n)nu(e,r);let i=e?.register(r);return()=>{t.delete(r);for(let{cleanups:e}of n)e.get(r)?.(),e.delete(r);i?.()}},subscribe(e){let r={listener:e,cleanups:new Map};n.add(r);for(let e of t)nu(r,e);return()=>{n.delete(r)}}}});return t}function nu(e,t){let n=e.listener(t);n&&e.cleanups.set(t,n)}ml(eu,`PortalRegistryProvider`),ml(tu,`usePortalRegistry`),ml(nu,`notifySubscription`);var ru=M.useSyncExternalStore;function iu(){return()=>{}}function au(){return ru(iu,()=>!0,()=>!1)}function ou(){let[e,t]=M.useState(!1);return T(()=>t(!0),[]),e}ml(iu,`subscribe`),ml(au,`useIsHydratedModern`),ml(ou,`useIsHydratedLegacy`);var su=typeof ru==`function`?au:ou,cu=Object.defineProperty,lu=Object.freeze({position:`absolute`,border:0,width:1,height:1,padding:0,margin:-1,overflow:`hidden`,clip:`rect(0, 0, 0, 0)`,whiteSpace:`nowrap`,wordWrap:`normal`}),uu=M.forwardRef(((e,t)=>cu(e,`name`,{value:t,configurable:!0}))(function(e,t){return P.jsx(S.span,{...e,ref:t,style:{...lu,...e.style}})},`VisuallyHidden`)),du=Object.defineProperty,G=(e,t)=>du(e,`name`,{value:t,configurable:!0}),fu=new WeakMap,pu=new WeakMap,mu=0,hu=new Map,gu=new Set([`link`,`meta`,`noscript`,`script`,`style`,`template`]),_u=`[aria-live], [data-radix-aria-hidden-exclude]`,ed=`radix-aria-hidden-exclude-mount`,td=`radix-aria-hidden-exclude-unmount`;G(function(e){ef(e,new Event(ed,{bubbles:!0,composed:!0}))},`notifyExcludedElementMounted`),G(function(e){ef(e,new Event(td,{bubbles:!0,composed:!0}))},`notifyExcludedElementUnmounting`);var nd;function rd(){let e=G((e,t)=>Object.getOwnPropertyDescriptor(e,t).get,`getNativeGetter`);return{nodeType:e(Node.prototype,`nodeType`),parentNode:e(Node.prototype,`parentNode`),parentElement:e(Node.prototype,`parentElement`),isConnected:e(Node.prototype,`isConnected`),contains:Node.prototype.contains,localName:e(Element.prototype,`localName`),firstElementChild:e(Element.prototype,`firstElementChild`),nextElementSibling:e(Element.prototype,`nextElementSibling`),getAttribute:Element.prototype.getAttribute,setAttribute:Element.prototype.setAttribute,removeAttribute:Element.prototype.removeAttribute,querySelectorAll:Element.prototype.querySelectorAll,getElementsByTagName:Element.prototype.getElementsByTagName,addEventListener:EventTarget.prototype.addEventListener,removeEventListener:EventTarget.prototype.removeEventListener,dispatchEvent:EventTarget.prototype.dispatchEvent}}function K(){return nd??=rd()}function id(e){return K().nodeType.call(e)===Node.ELEMENT_NODE}function ad(e){return K().parentNode.call(e)}function od(e){return K().parentElement.call(e)}function sd(e){return K().isConnected.call(e)}function q(e,t){return K().contains.call(e,t)}function cd(e){return K().localName.call(e)}function ld(e){return id(e)?K().firstElementChild.call(e):e.firstElementChild}function ud(e){return K().nextElementSibling.call(e)}function dd(e,t){return K().getAttribute.call(e,t)}function fd(e,t,n){K().setAttribute.call(e,t,n)}function pd(e,t){K().removeAttribute.call(e,t)}function md(e,t){return id(e)?K().querySelectorAll.call(e,t):e.querySelectorAll(t)}function hd(e){let t=[],n=G(e=>{`assignedNodes`in e&&typeof e.assignedNodes==`function`&&e.assignedNodes().length>0&&t.push(e)},`addIfRendering`);id(e)&&cd(e)===`slot`&&n(e);for(let t=ld(e);t!==null;t=ud(t)){cd(t)===`slot`&&n(t);for(let e of K().getElementsByTagName.call(t,`slot`))n(e)}return t}function gd(e,t,n){K().addEventListener.call(e,t,n)}function _d(e,t,n){K().removeEventListener.call(e,t,n)}function ef(e,t){K().dispatchEvent.call(e,t)}function tf(e){let t=ad(e);return t?K().nodeType.call(t)===Node.DOCUMENT_FRAGMENT_NODE?t.host?t:null:tf(t):null}function nf(e){return tf(e)?.host??null}function rf(e){return e.composedPath()[0]??e.target}function af(e){let t=ad(e);return t&&K().nodeType.call(t)===Node.DOCUMENT_FRAGMENT_NODE?t.host??null:od(e)}function of(e,t){let n=t;for(;n;){if(q(e,n))return n;n=nf(n)}return null}function sf(e,t){let n=[],r=t;for(;r&&!q(e,r);){let e=tf(r);if(!e)break;n.push(e),r=e.host}return n}function cf(e,t){let n=new Map;for(let r of t){let t=of(e,r);t&&n.set(r,t)}return n}function lf(e,t,n,r){let i=cf(t,e),a=hu.get(n)??new WeakMap;hu.set(n,a);let o=new Set,s=new WeakSet,c=new Map(i);for(let e of md(t,_u))c.set(e,e);let l=new Set;for(let[e,n]of i)if(n!==e&&(s.add(n),!_(n)))for(let r of sf(t,e).reverse()){if(_(r.host))break;l.add(r),m(r,n)}let u=new Set,d=new Set,f=!1;p(t,c.values());for(let e of l)h(e);return mu++,gd(t,ed,x),gd(t,td,S),Object.assign(G(()=>{f=!0,_d(t,ed,x),_d(t,td,S);for(let e of o)y(e);--mu||(fu=new WeakMap,pu=new WeakMap,hu.clear())},`undo`),{keep(e){return f||C(e),()=>w(e)}});function p(e,t){u=new Set,d=new Set(c.keys());for(let e of t)E(e);D(e),u.clear(),d.clear()}function m(e,t){s.add(e.host);for(let n of md(e,_u))c.has(n)||c.set(n,t)}function h(e){let t=hd(e);for(let n of c.keys()){let r=of(e,n);r&&t.push(r)}p(e,t)}function g(e,t){return e!==null&&q(e,t)&&hd(t).length>0}function _(e){for(let t of c.keys())if(q(t,e))return!0;return!1}function v(e){let t=dd(e,r),i=r===`inert`?t!==null:t!==null&&t!==`false`,s=(fu.get(e)||0)+1,c=(a.get(e)||0)+1;fu.set(e,s),a.set(e,c),o.add(e),s===1&&i&&pu.set(e,!0),c===1&&fd(e,n,`true`),i||fd(e,r,`true`)}function y(e){let t=fu.get(e)-1,i=a.get(e)-1;fu.set(e,t),a.set(e,i),o.delete(e),t||(pu.has(e)||pd(e,r),pu.delete(e)),i||pd(e,n)}function b(e){for(let[t,n]of c)if(q(e,t)||n!==t&&(q(e,n)||of(e,t)!==null))return!0;return!1}function x(e){C(rf(e))}function S(e){w(rf(e))}function C(e){if(c.has(e))return;let n=of(t,e);if(!n)return;let r=null,i=!1,a=e;for(;a;){if(o.has(a)){r=a;break}s.has(a)&&(i=!0),a=T(a)}if(!r&&!i||(c.set(e,n),n!==e&&s.add(n),!r))return;if(y(r),q(r,e)){let t=tf(r)!==null;p(r,[e,...t?hd(r):[]]);return}let l=of(r,e),u=sf(r,e);for(let e of u)m(e,n);if(l){let e=tf(r)!==null;p(r,[l,...e?hd(r):[]])}for(let e of u)h(e)}function w(e){let n=c.get(e);if(!n)return;let r=[],i=T(e);for(;i;)r.push(i),i=T(i);let a=n===e?[]:sf(t,e);queueMicrotask(()=>{if(f||sd(e))return;c.delete(e);for(let[e,t]of c)t!==e&&!sd(e)&&c.delete(e);let t=null;for(let e of r){if(!sd(e))continue;if(b(e)||_(e))break;let n=tf(e);s.has(e)&&!g(n,e)&&(t=e)}if(!t)return;let n=a.filter(e=>of(t,e.host)!==null);for(let e of o)(q(t,e)||n.some(t=>q(t,e)))&&y(e);v(t)})}function T(e){return ad(e)===t?null:af(e)}function E(e){e&&!u.has(e)&&(u.add(e),E(ad(e)))}function D(e){if(e&&!d.has(e)){s.add(e);for(let t=ld(e);t!==null;t=ud(t))if(!gu.has(cd(t))){if(u.has(t))D(t);else try{v(t)}catch{}}}}}function uf(e,t,n=`data-aria-hidden`){return lf(e,t,n,`aria-hidden`)}function df(e,t,n=`data-inert-ed`){return lf(e,t,n,`inert`)}function ff(){return typeof HTMLElement<`u`&&HTMLElement.prototype.hasOwnProperty(`inert`)}G(rd,`getNativeDomMembers`),G(K,`getNativeDom`),G(id,`isElement`),G(ad,`getParentNode`),G(od,`getParentElement`),G(sd,`isConnected`),G(q,`contains`),G(cd,`getLocalName`),G(ld,`getFirstElementChild`),G(ud,`getNextElementSibling`),G(dd,`getAttribute`),G(fd,`setAttribute`),G(pd,`removeAttribute`),G(md,`querySelectorAll`),G(hd,`getRenderingSlots`),G(gd,`addEventListener`),G(_d,`removeEventListener`),G(ef,`dispatchEvent`),G(tf,`getContainingShadowRoot`),G(nf,`unwrapHost`),G(rf,`getEventTarget`),G(af,`getComposedParentElement`),G(of,`getCorrectedTarget`),G(sf,`getShadowRootsBetween`),G(cf,`correctTargets`),G(lf,`applyAttributeToOthers`),G(uf,`hideOthers`),G(df,`inertOthers`),G(ff,`supportsInert`),G(function(e,t,n=`data-suppressed`){return(ff()?df:uf)(e,t,n)},`suppressOthers`);var J=function(){return(J=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n])Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e}).apply(this,arguments)};function pf(e,t){var n={};for(var r in e)Object.prototype.hasOwnProperty.call(e,r)&&t.indexOf(r)<0&&(n[r]=e[r]);if(e!=null&&typeof Object.getOwnPropertySymbols==`function`)for(var i=0,r=Object.getOwnPropertySymbols(e);i<r.length;i++)t.indexOf(r[i])<0&&Object.prototype.propertyIsEnumerable.call(e,r[i])&&(n[r[i]]=e[r[i]]);return n}var mf=`right-scroll-bar-position`,hf=`width-before-scroll-bar`,gf=`with-scroll-bars-hidden`,_f=`--removed-body-scroll-bar-size`;function ep(e,t){return typeof e==`function`?e(t):e&&(e.current=t),e}var tp=typeof window<`u`?N.useLayoutEffect:N.useEffect,np=new WeakMap;function rp(e){return e}var ip=function(e){var t=e.sideCar,n=pf(e,[`sideCar`]);if(!t)throw Error("Sidecar: please provide `sideCar` property to import the right car");var r=t.read();if(!r)throw Error(`Sidecar medium not found`);return N.createElement(r,J({},n))};ip.isSideCarExport=!0;var ap=function(e){e===void 0&&(e={});var t=function(e,t){t===void 0&&(t=rp);var n=[],r=!1;return{read:function(){if(r)throw Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");return n.length?n[n.length-1]:e},useMedium:function(e){var i=t(e,r);return n.push(i),function(){n=n.filter(function(e){return e!==i})}},assignSyncMedium:function(e){for(r=!0;n.length;){var t=n;n=[],t.forEach(e)}n={push:function(t){return e(t)},filter:function(){return n}}},assignMedium:function(e){r=!0;var t=[];if(n.length){var i=n;n=[],i.forEach(e),t=n}var a=function(){var n=t;t=[],n.forEach(e)},o=function(){return Promise.resolve().then(a)};o(),n={push:function(e){t.push(e),o()},filter:function(e){return t=t.filter(e),n}}}}}(null);return t.options=J({async:!0,ssr:!1},e),t}(),op=function(){},sp=N.forwardRef(function(e,t){var n=N.useRef(null),r=N.useState({onScrollCapture:op,onWheelCapture:op,onTouchMoveCapture:op}),i=r[0],a=r[1],o=e.forwardProps,s=e.children,c=e.className,l=e.removeScrollBar,u=e.enabled,d=e.shards,f=e.sideCar,p=e.noRelative,m=e.noIsolation,h=e.inert,g=e.allowPinchZoom,_=e.as,v=_===void 0?`div`:_,y=e.gapMode,b=pf(e,[`forwardProps`,`children`,`className`,`removeScrollBar`,`enabled`,`shards`,`sideCar`,`noRelative`,`noIsolation`,`inert`,`allowPinchZoom`,`as`,`gapMode`]),x=function(e,t){var n=function(e,t){var n=N.useState(function(){return{value:e,callback:t,facade:{get current(){return n.value},set current(e){var t=n.value;t!==e&&(n.value=e,n.callback(e,t))}}}})[0];return n.callback=t,n.facade}(null,function(t){return e.forEach(function(e){return ep(e,t)})});return tp(function(){var t=np.get(n);if(t){var r=new Set(t),i=new Set(e),a=n.current;r.forEach(function(e){i.has(e)||ep(e,null)}),i.forEach(function(e){r.has(e)||ep(e,a)})}np.set(n,e)},[e]),n}([n,t]),S=J(J({},b),i);return N.createElement(N.Fragment,null,u&&N.createElement(f,{sideCar:ap,removeScrollBar:l,shards:d,noRelative:p,noIsolation:m,inert:h,setCallbacks:a,allowPinchZoom:!!g,lockRef:n,gapMode:y}),o?N.cloneElement(N.Children.only(s),J(J({},S),{ref:x})):N.createElement(v,J({},S,{className:c,ref:x}),s))});sp.defaultProps={enabled:!0,removeScrollBar:!0,inert:!1},sp.classNames={fullWidth:hf,zeroRight:mf};var cp=function(){if(typeof __webpack_nonce__<`u`)return __webpack_nonce__},lp=function(){var e=0,t=null;return{add:function(n){e==0&&(t=function(){if(!document)return null;var e=document.createElement(`style`);e.type=`text/css`;var t=cp();return t&&e.setAttribute(`nonce`,t),e}())&&(function(e,t){e.styleSheet?e.styleSheet.cssText=t:e.appendChild(document.createTextNode(t))}(t,n),function(e){(document.head||document.getElementsByTagName(`head`)[0]).appendChild(e)}(t)),e++},remove:function(){!--e&&t&&(t.parentNode&&t.parentNode.removeChild(t),t=null)}}},up=function(){var e=lp();return function(t,n){N.useEffect(function(){return e.add(t),function(){e.remove()}},[t&&n])}},dp=function(){var e=up();return function(t){return e(t.styles,t.dynamic),null}},fp={left:0,top:0,right:0,gap:0},pp=function(e){return parseInt(e||``,10)||0},mp=function(e){var t=window.getComputedStyle(document.body),n=t[e===`padding`?`paddingLeft`:`marginLeft`],r=t[e===`padding`?`paddingTop`:`marginTop`],i=t[e===`padding`?`paddingRight`:`marginRight`];return[pp(n),pp(r),pp(i)]},hp=function(e){if(e===void 0&&(e=`margin`),typeof window>`u`)return fp;var t=mp(e),n=document.documentElement.clientWidth,r=window.innerWidth;return{left:t[0],top:t[1],right:t[2],gap:Math.max(0,r-n+t[2]-t[0])}},gp=dp(),_p=`data-scroll-locked`,em=function(e,t,n,r){var i=e.left,a=e.top,o=e.right,s=e.gap;return n===void 0&&(n=`margin`),`
  .${gf} {
   overflow: hidden ${r};
   padding-right: ${s}px ${r};
  }
  body[${_p}] {
    overflow: hidden ${r};
    overscroll-behavior: contain;
    ${[t&&`position: relative ${r};`,n===`margin`&&`
    padding-left: ${i}px;
    padding-top: ${a}px;
    padding-right: ${o}px;
    margin-left:0;
    margin-top:0;
    margin-right: ${s}px ${r};
    `,n===`padding`&&`padding-right: ${s}px ${r};`].filter(Boolean).join(``)}
  }
  
  .${mf} {
    right: ${s}px ${r};
  }
  
  .${hf} {
    margin-right: ${s}px ${r};
  }
  
  .${mf} .${mf} {
    right: 0 ${r};
  }
  
  .${hf} .${hf} {
    margin-right: 0 ${r};
  }
  
  body[${_p}] {
    ${_f}: ${s}px;
  }
`},tm=function(){var e=parseInt(document.body.getAttribute(`data-scroll-locked`)||`0`,10);return isFinite(e)?e:0},nm=function(){N.useEffect(function(){return document.body.setAttribute(_p,(tm()+1).toString()),function(){var e=tm()-1;e<=0?document.body.removeAttribute(_p):document.body.setAttribute(_p,e.toString())}},[])},rm=function(e){var t=e.noRelative,n=e.noImportant,r=e.gapMode,i=r===void 0?`margin`:r;nm();var a=N.useMemo(function(){return hp(i)},[i]);return N.createElement(gp,{styles:em(a,!t,i,n?``:`!important`)})},im=!1;if(typeof window<`u`)try{var am=Object.defineProperty({},"passive",{get:function(){return im=!0,!0}});window.addEventListener(`test`,am,am),window.removeEventListener(`test`,am,am)}catch{im=!1}var om=im?{passive:!1}:!1,sm=function(e,t){if(!(e instanceof Element))return!1;var n=window.getComputedStyle(e);return n[t]!==`hidden`&&(n.overflowY!==n.overflowX||e.tagName===`TEXTAREA`||n[t]!==`visible`)},cm=function(e,t){var n=t.ownerDocument,r=t;do{if(typeof ShadowRoot<`u`&&r instanceof ShadowRoot&&(r=r.host),lm(e,r)){var i=um(e,r);if(i[1]>i[2])return!0}r=r.parentNode}while(r&&r!==n.body);return!1},lm=function(e,t){return e===`v`?function(e){return sm(e,`overflowY`)}(t):function(e){return sm(e,`overflowX`)}(t)},um=function(e,t){return e===`v`?[t.scrollTop,t.scrollHeight,t.clientHeight]:[t.scrollLeft,t.scrollWidth,t.clientWidth]},dm=function(e,t,n,r,i){var a=function(e,t){return e===`h`&&t===`rtl`?-1:1}(e,window.getComputedStyle(t).direction),o=a*r,s=n.target,c=t.contains(s),l=!1,u=o>0,d=0,f=0;do{if(!s)break;var p=um(e,s),m=p[0],h=p[1]-p[2]-a*m;(m||h)&&lm(e,s)&&(d+=h,f+=m);var g=s.parentNode;s=g&&g.nodeType===Node.DOCUMENT_FRAGMENT_NODE?g.host:g}while(!c&&s!==document.body||c&&(t.contains(s)||t===s));return(u&&(i&&Math.abs(d)<1||!i&&o>d)||!u&&(i&&Math.abs(f)<1||!i&&-o>f))&&(l=!0),l},fm=function(e){return`changedTouches`in e?[e.changedTouches[0].clientX,e.changedTouches[0].clientY]:[0,0]},pm=function(e){return[e.deltaX,e.deltaY]},mm=function(e){return e&&`current`in e?e.current:e},hm=function(e,t){return e[0]===t[0]&&e[1]===t[1]},gm=function(e){return`
  .block-interactivity-${e} {pointer-events: none;}
  .allow-interactivity-${e} {pointer-events: all;}
`},_m=0,eh=[],th=function(e,t){return e.useMedium(t),ip}(ap,function(e){var t=N.useRef([]),n=N.useRef([0,0]),r=N.useRef(),i=N.useState(_m++)[0],a=N.useState(dp)[0],o=N.useRef(e);N.useEffect(function(){o.current=e},[e]),N.useEffect(function(){if(e.inert){document.body.classList.add(`block-interactivity-${i}`);var t=function(e,t,n){for(var r=0,i=t.length,a;r<i;r++)(a||!(r in t))&&(a||=Array.prototype.slice.call(t,0,r),a[r]=t[r]);return e.concat(a||Array.prototype.slice.call(t))}([e.lockRef.current],(e.shards||[]).map(mm),!0).filter(Boolean);return t.forEach(function(e){return e.classList.add(`allow-interactivity-${i}`)}),function(){document.body.classList.remove(`block-interactivity-${i}`),t.forEach(function(e){return e.classList.remove(`allow-interactivity-${i}`)})}}},[e.inert,e.lockRef.current,e.shards]);var s=N.useCallback(function(e,t){if(`touches`in e&&e.touches.length===2||e.type===`wheel`&&e.ctrlKey)return!o.current.allowPinchZoom;var i=fm(e),a=n.current,s=`deltaX`in e?e.deltaX:a[0]-i[0],c=`deltaY`in e?e.deltaY:a[1]-i[1],l,u=e.target,d=Math.abs(s)>Math.abs(c)?`h`:`v`;if(`touches`in e&&d===`h`&&u.type===`range`)return!1;var f=window.getSelection(),p=f&&f.anchorNode;if(p&&(p===u||p.contains(u)))return!1;var m=cm(d,u);if(!m)return!0;if(m?l=d:(l=d===`v`?`h`:`v`,m=cm(d,u)),!m)return!1;if(!r.current&&`changedTouches`in e&&(s||c)&&(r.current=l),!l)return!0;var h=r.current||l;return dm(h,t,e,h===`h`?s:c,!0)},[]),c=N.useCallback(function(e){var n=e;if(eh.length&&eh[eh.length-1]===a){var r=`deltaY`in n?pm(n):fm(n),i=t.current.filter(function(e){return e.name===n.type&&(e.target===n.target||n.target===e.shadowParent)&&hm(e.delta,r)})[0];if(i&&i.should)n.cancelable&&n.preventDefault();else if(!i){var c=(o.current.shards||[]).map(mm).filter(Boolean).filter(function(e){return e.contains(n.target)});(c.length>0?s(n,c[0]):!o.current.noIsolation)&&n.cancelable&&n.preventDefault()}}},[]),l=N.useCallback(function(e,n,r,i){var a={name:e,delta:n,target:r,should:i,shadowParent:function(e){for(var t=null;e!==null;)e instanceof ShadowRoot&&(t=e.host,e=e.host),e=e.parentNode;return t}(r)};t.current.push(a),setTimeout(function(){t.current=t.current.filter(function(e){return e!==a})},1)},[]),u=N.useCallback(function(e){n.current=fm(e),r.current=void 0},[]),d=N.useCallback(function(t){l(t.type,pm(t),t.target,s(t,e.lockRef.current))},[]),f=N.useCallback(function(t){l(t.type,fm(t),t.target,s(t,e.lockRef.current))},[]);N.useEffect(function(){return eh.push(a),e.setCallbacks({onScrollCapture:d,onWheelCapture:d,onTouchMoveCapture:f}),document.addEventListener(`wheel`,c,om),document.addEventListener(`touchmove`,c,om),document.addEventListener(`touchstart`,u,om),function(){eh=eh.filter(function(e){return e!==a}),document.removeEventListener(`wheel`,c,om),document.removeEventListener(`touchmove`,c,om),document.removeEventListener(`touchstart`,u,om)}},[]);var p=e.removeScrollBar,m=e.inert;return N.createElement(N.Fragment,null,m?N.createElement(a,{styles:gm(i)}):null,p?N.createElement(rm,{noRelative:e.noRelative,gapMode:e.gapMode}):null)}),nh=N.forwardRef(function(e,t){return N.createElement(sp,J({},e,{ref:t,sideCar:th}))});nh.classNames=sp.classNames;var rh=Object.defineProperty,Y=(e,t)=>rh(e,`name`,{value:t,configurable:!0}),ih=`Popover`,[ah,oh]=p(ih,[el]),sh=el(),[ch,lh]=ah(ih),uh=Y(e=>{let{__scopePopover:t,children:n,open:r,defaultOpen:i,onOpenChange:a,modal:o=!1}=e,s=sh(t),c=M.useRef(null),l=M.useRef(null),u=M.useRef(null),d=M.useRef(null),f=M.useRef(null),p=M.useRef(()=>{}),[m,h]=M.useState(!1),[v,y]=M.useState(!1),[b,x]=M.useState(0),[S,C]=M.useState(0),[w,T]=g({prop:r,defaultProp:i??!1,onChange:a,caller:ih});return P.jsx(rl,{...s,children:P.jsx(ch,{scope:t,contentId:_(),titleId:_(),descriptionId:_(),titlePresent:b>0,descriptionPresent:S>0,setTitleCount:x,setDescriptionCount:C,triggerRef:c,contentRef:l,focusProxyRef:u,beforeGuardRef:d,afterGuardRef:f,open:w,onOpenChange:T,onOpenToggle:M.useCallback(()=>T(e=>!e),[T]),hasCustomAnchor:m,onCustomAnchorAdd:M.useCallback(()=>h(!0),[]),onCustomAnchorRemove:M.useCallback(()=>h(!1),[]),hasFocusProxy:v,onFocusProxyAdd:M.useCallback(()=>y(!0),[]),onFocusProxyRemove:M.useCallback(()=>y(!1),[]),onContentTabOrderRemove:M.useCallback(()=>{let e=l.current;if(e){p.current();let t=[d.current,f.current].filter(e=>e!==null);p.current=og([...X(e,{includeUncheckedRadios:!0}),...t])}},[]),onContentTabOrderRestore:M.useCallback(()=>{p.current(),p.current=()=>{}},[]),modal:o,children:n})})},`Popover`),dh=`PopoverTrigger`,fh=M.forwardRef(Y(function(e,t){let{__scopePopover:n,...r}=e,i=lh(dh,n),a=sh(n),o=v(t,i.triggerRef),s=rr(),c=P.jsx(S.button,{type:`button`,"aria-haspopup":`dialog`,"aria-expanded":i.open,"aria-controls":i.open?i.contentId:void 0,"data-state":ag(i.open),...r,ref:o,onClick:D(e.onClick,i.onOpenToggle),onKeyDown:D(e.onKeyDown,e=>{if(e.key!==`Tab`||!e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||!i.open||!i.hasFocusProxy||!s)return;let t=X(s).filter(e=>!e.hasAttribute(`data-radix-popover-focus-sentinel`));h(t,s)===e.currentTarget&&(e.preventDefault(),dg(t,`backward`))})});return P.jsxs(P.Fragment,{children:[i.hasCustomAnchor?c:P.jsx(al,{asChild:!0,...a,children:c}),i.open&&i.hasFocusProxy&&P.jsx(ht,{asChild:!0,children:P.jsx(uu,{"aria-hidden":!0,tabIndex:0,"data-radix-popover-focus-sentinel":`trigger`,ref:i.focusProxyRef,onFocus:e=>{let t=i.contentRef.current,n=e.relatedTarget;if(!t||t.contains(n))return;let r=n===i.triggerRef.current;i.onContentTabOrderRestore(),dg(X(t),r?`forward`:`backward`)||t.focus()}})})]})},`PopoverTrigger`)),ph=`PopoverPortal`,[mh,hh]=ah(ph,{forceMount:void 0}),gh=Y(e=>{let{__scopePopover:t,forceMount:n,children:r,container:i}=e,a=lh(ph,t);return P.jsx(mh,{scope:t,forceMount:n,children:P.jsx(w,{present:n||a.open,children:P.jsx(gl,{asChild:!0,container:i,children:r})})})},`PopoverPortal`),_h=`PopoverContent`,eg=M.forwardRef(Y(function(e,t){let n=hh(_h,e.__scopePopover),{forceMount:r=n.forceMount,...i}=e,a=lh(_h,e.__scopePopover);return P.jsx(w,{present:r||a.open,children:a.modal?P.jsx(ng,{...i,ref:t}):P.jsx(rg,{...i,ref:t})})},`PopoverContent`)),tg=C(`PopoverContent.RemoveScroll`),ng=M.forwardRef(Y(function(e,t){let n=lh(_h,e.__scopePopover),r=M.useRef(null),[i,a]=M.useState(null),o=v(t,r,a),s=M.useRef(!1);fn(i?d(i):null);let{nodes:c,registry:l}=or(),u=tu();return M.useEffect(()=>{let e=r.current;if(e){let t=d(e),n=[...u.elements].filter(e=>d(e)===t),r=uf(new Set([e,...n]),t.body),i=u.subscribe(e=>{if(d(e)===t)return r.keep(e)});return()=>{i(),r()}}},[u]),P.jsx(eu,{registry:u,children:P.jsx(nh,{as:tg,allowPinchZoom:!0,shards:M.useMemo(()=>[r,...c.map(e=>({current:e}))],[r,c]),children:P.jsx(ig,{...e,ref:o,branchNodes:c,branchRegistry:l,trapFocus:n.open,disableOutsidePointerEvents:!0,onCloseAutoFocus:D(e.onCloseAutoFocus,e=>{e.preventDefault(),s.current||n.triggerRef.current?.focus()}),onPointerDownOutside:D(e.onPointerDownOutside,e=>{let t=e.detail.originalEvent,n=t.button===0&&t.ctrlKey===!0,r=t.button===2||n;s.current=r},{checkForDefaultPrevented:!1}),onFocusOutside:D(e.onFocusOutside,e=>e.preventDefault(),{checkForDefaultPrevented:!1})})})})},`PopoverContentModal`)),rg=M.forwardRef(Y(function(e,t){let n=lh(_h,e.__scopePopover),r=M.useRef(!1),a=M.useRef(!1);M.useEffect(()=>{n.open&&(r.current=!1,a.current=!1)},[n.open]);let s=e.loopFocus===!1&&n.open,l=rr(),u=M.useRef(0),{onFocusProxyAdd:d,onFocusProxyRemove:f,onContentTabOrderRemove:p,onContentTabOrderRestore:m}=n;function h(e){return e===n.focusProxyRef.current||e===n.beforeGuardRef.current||e===n.afterGuardRef.current||x(e)&&!!n.contentRef.current?.contains(e)}return M.useEffect(()=>{if(s)return d(),()=>f()},[s,d,f]),M.useEffect(()=>{if(s&&n.open)return()=>{window.clearTimeout(u.current),m()}},[s,n.open,m]),Y(h,`isTabOrderNode`),P.jsxs(P.Fragment,{children:[s&&n.open&&P.jsx(ht,{asChild:!0,children:P.jsx(uu,{"aria-hidden":!0,tabIndex:0,"data-radix-popover-focus-sentinel":`before`,ref:n.beforeGuardRef,onFocus:e=>{sg(e.currentTarget)&&(n.triggerRef.current?.focus(),p())}})}),P.jsx(ig,{...e,ref:t,trapFocus:!1,disableOutsidePointerEvents:!1,onOpenAutoFocus:D(e.onOpenAutoFocus,e=>{let t=e.currentTarget,n=!t.contains(O(t));s&&e.defaultPrevented&&n&&p()},{checkForDefaultPrevented:!1}),onFocusCapture:D(e.onFocusCapture,()=>{s&&(window.clearTimeout(u.current),m())}),onBlurCapture:D(e.onBlurCapture,e=>{if(!s||h(e.relatedTarget))return;if(e.relatedTarget){p();return}let t=e.currentTarget;window.clearTimeout(u.current),u.current=window.setTimeout(()=>{t.contains(O(t))||p()},0)}),onKeyDown:D(e.onKeyDown,e=>{let t=n.contentRef.current,r=n.focusProxyRef.current;if(e.key!==`Tab`||e.shiftKey||e.ctrlKey||e.metaKey||!s||!t||!r)return;let a=e.target,u=X(t).reverse().find(c)===a;if(!u&&i(a)){let e=X(t,{position:a});u=e.includes(a)&&!k(e,a).some(c)}if(!u||o(a))return;let d=fg(r,t,l,{wrap:!1}).find(e=>c(e)&&!e.closest(`[inert]`));d&&o(d)&&!d.contentDocument&&(r.focus(),p())}),onCloseAutoFocus:t=>{e.onCloseAutoFocus?.(t),t.defaultPrevented||(r.current||n.triggerRef.current?.focus(),t.preventDefault()),r.current=!1,a.current=!1},onInteractOutside:t=>{e.onInteractOutside?.(t);let i=t.target,o=n.triggerRef.current?.contains(i),c=s&&o&&t.detail.originalEvent.type===`focusin`,l=o&&t.detail.originalEvent.type===`pointerdown`;t.defaultPrevented||c||l||(r.current=!0,t.detail.originalEvent.type===`pointerdown`&&(a.current=!0)),s&&t.detail.originalEvent.type===`focusin`&&p(),o&&t.preventDefault(),t.detail.originalEvent.type===`focusin`&&a.current&&t.preventDefault()}}),s&&n.open&&P.jsx(ht,{asChild:!0,children:P.jsx(uu,{"aria-hidden":!0,tabIndex:0,"data-radix-popover-focus-sentinel":`after`,ref:n.afterGuardRef,onFocus:e=>{let t=n.contentRef.current,r=n.focusProxyRef.current??n.triggerRef.current;t&&r&&sg(e.currentTarget)&&(dg(fg(r,t,l),`forward`)||e.currentTarget.blur(),p())}})})]})},`PopoverContentNonModal`)),ig=M.forwardRef(Y(function(e,t){let{__scopePopover:n,trapFocus:r,loopFocus:i=!0,onOpenAutoFocus:a,onCloseAutoFocus:o,disableOutsidePointerEvents:s,onEscapeKeyDown:c,onPointerDownOutside:l,onFocusOutside:u,onInteractOutside:d,"aria-describedby":f,branchNodes:p,branchRegistry:m,...h}=e,g=lh(_h,n),_=sh(n),[b,x]=M.useState(null),S=v(t,x,g.contentRef);return sr(b),P.jsx(ar,{registry:m,children:P.jsx(nr,{asChild:!0,loop:r||i,trapped:r,branches:p,onMountAutoFocus:a,onUnmountAutoFocus:o,children:P.jsx(dt,{asChild:!0,disableOutsidePointerEvents:s,onInteractOutside:d,onEscapeKeyDown:c,onPointerDownOutside:l,onFocusOutside:u,onDismiss:()=>g.onOpenChange(!1),deferPointerDownOutside:!0,children:P.jsx(ll,{"data-state":ag(g.open),role:`dialog`,id:g.contentId,"aria-labelledby":g.titlePresent?g.titleId:void 0,"aria-describedby":g.descriptionPresent?y(f,g.descriptionId):f,..._,...h,ref:S,style:{...h.style,"--radix-popover-content-transform-origin":`var(--radix-popper-transform-origin)`,"--radix-popover-content-available-width":`var(--radix-popper-available-width)`,"--radix-popover-content-available-height":`var(--radix-popper-available-height)`,"--radix-popover-trigger-width":`var(--radix-popper-anchor-width)`,"--radix-popover-trigger-height":`var(--radix-popper-anchor-height)`}})})})})},`PopoverContentImpl`));function ag(e){return e?`open`:`closed`}function og(e){let t=new Map(e.map(e=>[e,e.getAttribute(`tabindex`)]));for(let t of e)t.setAttribute(`tabindex`,`-1`);return()=>{for(let[e,n]of t)n===null?e.removeAttribute(`tabindex`):e.setAttribute(`tabindex`,n)}}function sg(e){return e.tabIndex>=0}function X(e,{position:t,skippedElements:n=[],includeUncheckedRadios:r=!1}={}){let i=[],a=ee();function o(e){for(let s of cg(e))(b(s)&&(r||!a(s))||s===t)&&i.push(s),(!s.shadowRoot||Number(s.getAttribute(`tabindex`))>=0)&&!n.includes(s)&&o(s)}return Y(o,`addCandidatesInside`),o(e),i}function cg(e){if(`assignedElements`in e){let t=e.assignedElements();if(t.length>0)return t}return Array.from((`shadowRoot`in e&&e.shadowRoot||e).children)}function lg(e){let t=e.getRootNode();return`host`in t?t.host:null}function ug(e,t){let n=t;for(;n&&!e.contains(n);)n=lg(n);return n!==null}function dg(e,t){return(t===`forward`?e:[...e].reverse()).some(e=>{if(!c(e))return!1;let n=O(e);if(e.focus(),O(e)===n)return!1;let r=o(e)?e.contentDocument?.body:null;return r&&dg(X(r),t),!0})}function fg(e,t,n,{wrap:r=!0}={}){let i=[],a=[t],o=e;for(;;){let s=lg(o),c=n?.contains(o)?n:null,l=s?o.getRootNode():d(e).body,u=X(c??l,{position:o,skippedElements:a});if(i.push(...u.slice(u.indexOf(o)+1)),c){r&&i.push(...X(c,{skippedElements:[t]}));break}if(!s)break;o=s,a.push(s)}return i.filter(n=>{let r=n.getAttribute(`data-radix-popover-focus-sentinel`);if(r===null)return n!==t;let i=n.previousElementSibling;return r===`after`&&!!i&&ug(i,e)})}Y(ag,`getState`),Y(og,`removeFromTabOrder`),Y(sg,`isInTabOrder`),Y(X,`getTabbableCandidates`),Y(cg,`getRenderedChildren`),Y(lg,`getShadowHost`),Y(ug,`containsNode`),Y(dg,`focusCandidates`),Y(fg,`getCandidatesAfter`);var pg=globalThis,mg=pg.ShadowRoot&&(pg.ShadyCSS===void 0||pg.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,hg=Symbol(),gg=new WeakMap,_g=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==hg)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(mg&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=gg.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&gg.set(t,e))}return e}toString(){return this.cssText}},e_=e=>new _g(typeof e==`string`?e:e+``,void 0,hg),t_=(e,...t)=>new _g(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,hg),n_=(e,t)=>{if(mg)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),r=pg.litNonce;r!==void 0&&t.setAttribute(`nonce`,r),t.textContent=n.cssText,e.appendChild(t)}},r_=mg?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return e_(t)})(e):e,{is:i_,defineProperty:a_,getOwnPropertyDescriptor:o_,getOwnPropertyNames:s_,getOwnPropertySymbols:c_,getPrototypeOf:l_}=Object,u_=globalThis,d_=u_.trustedTypes,f_=d_?d_.emptyScript:``,p_=u_.reactiveElementPolyfillSupport,m_=(e,t)=>e,h_={toAttribute(e,t){switch(t){case Boolean:e=e?f_:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},g_=(e,t)=>!i_(e,t),__={attribute:!0,type:String,converter:h_,reflect:!1,useDefault:!1,hasChanged:g_};Symbol.metadata??=Symbol(`metadata`),u_.litPropertyMetadata??=new WeakMap;var e1=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=__){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&a_(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=o_(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??__}static _$Ei(){if(this.hasOwnProperty(m_(`elementProperties`)))return;let e=l_(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(m_(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(m_(`properties`))){let e=this.properties,t=[...s_(e),...c_(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(r_(e))}else e!==void 0&&t.push(r_(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return n_(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?h_:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?h_:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??g_)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};e1.elementStyles=[],e1.shadowRootOptions={mode:`open`},e1[m_(`elementProperties`)]=new Map,e1[m_(`finalized`)]=new Map,p_?.({ReactiveElement:e1}),(u_.reactiveElementVersions??=[]).push(`2.1.2`);var t1=globalThis,n1=e=>e,r1=t1.trustedTypes,i1=r1?r1.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,a1=`$lit$`,o1=`lit$${Math.random().toFixed(9).slice(2)}$`,s1=`?`+o1,c1=`<${s1}>`,l1=document,u1=()=>l1.createComment(``),d1=e=>e===null||typeof e!=`object`&&typeof e!=`function`,f1=Array.isArray,p1=`[ 	
\f\r]`,m1=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,h1=/-->/g,g1=/>/g,_1=RegExp(`>|${p1}(?:([^\\s"'>=/]+)(${p1}*=${p1}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,`g`),e0=/'/g,t0=/"/g,n0=/^(?:script|style|textarea|title)$/i,Z=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),r0=Symbol.for(`lit-noChange`),Q=Symbol.for(`lit-nothing`),i0=new WeakMap,a0=l1.createTreeWalker(l1,129);function o0(e,t){if(!f1(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return i1===void 0?t:i1.createHTML(t)}var s0=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=m1;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,(c=o.exec(n))!==null);)u=o.lastIndex,o===m1?c[1]===`!--`?o=h1:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=_1):(n0.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=_1):o=g1:o===_1?c[0]===`>`?(o=i??m1,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?_1:c[3]===`"`?t0:e0):o===t0||o===e0?o=_1:o===h1||o===g1?o=m1:(o=_1,i=void 0);let d=o===_1&&e[t+1].startsWith(`/>`)?` `:``;a+=o===m1?n+c1:l>=0?(r.push(s),n.slice(0,l)+a1+n.slice(l)+o1+d):n+o1+(l===-2?t:d)}return[o0(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},c0=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=s0(t,n);if(this.el=e.createElement(l,r),a0.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=a0.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(a1)){let t=u[o++],n=i.getAttribute(e).split(o1),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?p0:r[1]===`?`?m0:r[1]===`@`?h0:f0}),i.removeAttribute(e)}else e.startsWith(o1)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(n0.test(i.tagName)){let e=i.textContent.split(o1),t=e.length-1;if(t>0){i.textContent=r1?r1.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],u1()),a0.nextNode(),c.push({type:2,index:++a});i.append(e[t],u1())}}}else if(i.nodeType===8){if(i.data===s1)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(o1,e+1))!==-1;)c.push({type:7,index:a}),e+=o1.length-1}}a++}}static createElement(e,t){let n=l1.createElement(`template`);return n.innerHTML=e,n}};function l0(e,t,n=e,r){if(t===r0)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=d1(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=l0(e,i._$AS(e,t.values),i,r)),t}var u0=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??l1).importNode(t,!0);a0.currentNode=r;let i=a0.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new d0(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new g0(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=a0.nextNode(),a++)}return a0.currentNode=l1,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},d0=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=Q,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=l0(this,e,t),d1(e)?e===Q||e==null||e===``?(this._$AH!==Q&&this._$AR(),this._$AH=Q):e!==this._$AH&&e!==r0&&this._(e):e._$litType$===void 0?e.nodeType===void 0?(e=>f1(e)||typeof e?.[Symbol.iterator]==`function`)(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==Q&&d1(this._$AH)?this._$AA.nextSibling.data=e:this.T(l1.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=c0.createElement(o0(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new u0(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=i0.get(e.strings);return t===void 0&&i0.set(e.strings,t=new c0(e)),t}k(t){f1(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(u1()),this.O(u1()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=n1(e).nextSibling;n1(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},f0=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=Q,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=Q}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=l0(this,e,t,0),(a=!d1(e)||e!==this._$AH&&e!==r0)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=l0(this,r[n+o],t,o))===r0&&(s=this._$AH[o]),a||=!d1(s)||s!==this._$AH[o],s===Q?e=Q:e!==Q&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===Q?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},p0=class extends f0{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===Q?void 0:e}},m0=class extends f0{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==Q)}},h0=class extends f0{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=l0(this,e,t,0)??Q)===r0)return;let n=this._$AH,r=e===Q&&n!==Q||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==Q&&(n===Q||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},g0=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){l0(this,e)}};(0,t1.litHtmlPolyfillSupport)?.(c0,d0),(t1.litHtmlVersions??=[]).push(`3.3.3`);var _0=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new d0(t.insertBefore(u1(),e),e,void 0,n??{})}return i._$AI(e),i},ev=globalThis,tv=class extends e1{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=_0(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return r0}};tv._$litElement$=!0,tv.finalized=!0,ev.litElementHydrateSupport?.({LitElement:tv}),(0,ev.litElementPolyfillSupport)?.({LitElement:tv}),(ev.litElementVersions??=[]).push(`4.2.2`);var nv=t_`
    /* Generated from shared/tokens.js by scripts/generate/host-tokens.js. */
    /* Shadow-local compositions only — all public tokens inherit natively from :root. */

    /* Font role compositions: re-evaluate inherited --font-*-family / --font-*-fallback slots. */
    --font-body: var(--font-body-family, 'Isophase Sans'), var(--font-body-fallback, system-ui, sans-serif);
    --font-label: var(--font-label-family, 'Isophase Mono'), var(--font-label-fallback, ui-monospace, monospace);
    --font-mono: var(--font-mono-family, 'Isophase Mono'), var(--font-mono-fallback, ui-monospace, monospace);
    --font-quote: var(--font-quote-family, Georgia), var(--font-quote-fallback, serif);
    --font-display: var(--font-display-family, var(--font-body-family, 'Isophase Sans')), var(--font-display-fallback, var(--font-body-fallback, system-ui, sans-serif));

    /* Private mirrors: components read these, consumers override --text-*. */
    --_text-xs: var(--text-xs, 12px);
    --_text-sm: var(--text-sm, 16px);
    --_text-md: var(--text-md, 17px);
    --_text-lg: var(--text-lg, clamp(18px, 1.5vw, 20px));
    --_text-xl: var(--text-xl, clamp(22px, 2.5vw, 26px));
    --_text-2xl: var(--text-2xl, clamp(28px, 3vw, 36px));
    --_text-3xl: var(--text-3xl, clamp(36px, 5vw, 52px));

    /* Status glow (reads shadow-private --_status-rgb + inherited alpha / minimal hook) */
    --glow-status: var(--_arc-glow-status, 0 0 12px rgba(var(--_status-rgb), var(--glow-status-alpha, 0.15)));

    /* Lobes of light (read per-host --lobe-rgb / --lobe-alpha / --lobe-axis / minimal hook) */
    --lobe-line: var(--_arc-lobe-line, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-start: var(--_arc-lobe-start, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-end: var(--_arc-lobe-end, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1))));
    --lobe-ambient: var(--_arc-lobe-ambient, radial-gradient(var(--lobe-shape, ellipse), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 0.08)) 0%, rgba(var(--lobe-rgb, var(--border-default-rgb)), 0) var(--lobe-extent, 70%)));
`,rv=new WeakMap;function iv(e=typeof document<`u`?document:null){if(!e||typeof e.createElement!=`function`||rv.get(e)?.isConnected)return;let t=e.querySelector?.(`[data-arc-defaults]`);if(t){rv.set(e,t);return}let n=e.head||e.documentElement;if(n)try{let t=e.createElement(`style`);t.setAttribute(`data-arc-defaults`,``),t.textContent=`@layer arc-defaults {
  :root {
    --bg-deep: rgb(3, 3, 7);
    --bg-surface: rgb(10, 10, 15);
    --bg-base: rgb(10, 10, 15);
    --bg-card: rgb(13, 13, 18);
    --bg-elevated: rgb(17, 17, 22);
    --text-primary: rgb(232, 232, 236);
    --text-secondary: rgb(150, 152, 162);
    --text-muted: rgb(142, 142, 155);
    --text-ghost: rgb(133, 133, 154);
    --border-subtle: rgb(24, 24, 30);
    --border-default: rgb(34, 34, 41);
    --border-bright: rgb(51, 51, 64);
    --accent-primary: rgb(77, 126, 247);
    --accent-secondary: rgb(148, 104, 255);
    --_brand-primary: var(--accent-primary);
    --_brand-secondary: var(--accent-secondary);
    --accent-primary-rgb: 77, 126, 247;
    --accent-secondary-rgb: 148, 104, 255;
    --text-primary-rgb: 232, 232, 236;
    --text-muted-rgb: 142, 142, 155;
    --border-default-rgb: 34, 34, 41;
    --color-error-rgb: 240, 69, 69;
    --white-rgb: 255, 255, 255;
    --black-rgb: 0, 0, 0;
    --accent-primary-subtle: rgba(var(--accent-primary-rgb), 0.06);
    --accent-primary-border: rgba(var(--accent-primary-rgb), 0.12);
    --accent-primary-glow: rgba(var(--accent-primary-rgb), 0.2);
    --accent-primary-ring: rgba(var(--accent-primary-rgb), 0.15);
    --accent-secondary-subtle: rgba(var(--accent-secondary-rgb), 0.06);
    --accent-secondary-border: rgba(var(--accent-secondary-rgb), 0.12);
    --accent-secondary-glow: rgba(var(--accent-secondary-rgb), 0.2);
    --color-success: rgb(52, 211, 153);
    --color-success-rgb: 52, 211, 153;
    --color-error: rgb(240, 69, 69);
    --color-error-subtle: rgba(var(--color-error-rgb), 0.1);
    --color-warning: rgb(245, 158, 11);
    --color-warning-rgb: 245, 158, 11;
    --color-warning-subtle: rgba(var(--color-warning-rgb), 0.1);
    --color-info: rgb(59, 130, 246);
    --color-info-rgb: 59, 130, 246;
    --color-info-subtle: rgba(var(--color-info-rgb), 0.1);
    --chart-1: #4d7ef7;
    --chart-2: #ea580c;
    --chart-3: #0d9488;
    --chart-4: #8b5cf6;
    --chart-5: #db2777;
    --chart-6: #65a30d;
    --chart-1-rgb: 77, 126, 247;
    --chart-2-rgb: 234, 88, 12;
    --chart-3-rgb: 13, 148, 136;
    --chart-4-rgb: 139, 92, 246;
    --chart-5-rgb: 219, 39, 119;
    --chart-6-rgb: 101, 163, 13;
    --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.2);
    --shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.2), 0 1px 2px rgba(0, 0, 0, 0.15);
    --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.25), 0 2px 4px rgba(0, 0, 0, 0.15);
    --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.3), 0 4px 8px rgba(0, 0, 0, 0.15);
    --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.35), 0 8px 16px rgba(0, 0, 0, 0.15);
    --shadow-overlay: 0 8px 32px rgba(0, 0, 0, 0.4);
    --shadow-inset: inset 0 1px 3px rgba(0, 0, 0, 0.25);
    --z-base: 0;
    --z-sticky: 100;
    --z-chrome: 200;
    --z-dropdown: 1000;
    --z-tooltip: 1100;
    --z-overlay: 1200;
    --z-modal: 1300;
    --z-toast: 1400;
    --z-max: 9999;
    --breakpoint-xs: 480px;
    --breakpoint-sm: 640px;
    --breakpoint-md: 768px;
    --breakpoint-lg: 1024px;
    --breakpoint-xl: 1280px;
    --breakpoint-2xl: 1536px;
    --opacity-disabled: 0.5;
    --opacity-muted: 0.6;
    --opacity-hover: 0.8;
    --opacity-visible: 1;
    --font-body-family: 'Isophase Sans';
    --font-body-fallback: system-ui, sans-serif;
    --font-body-weight: 500;
    --font-body: var(--font-body-family), var(--font-body-fallback);
    --font-label-family: 'Isophase Mono';
    --font-label-fallback: ui-monospace, monospace;
    --font-label-weight: 600;
    --font-label: var(--font-label-family), var(--font-label-fallback);
    --font-mono-family: 'Isophase Mono';
    --font-mono-fallback: ui-monospace, monospace;
    --font-mono-weight: 400;
    --font-mono: var(--font-mono-family), var(--font-mono-fallback);
    --font-display-family: var(--font-body-family);
    --font-display-fallback: var(--font-body-fallback);
    --font-display-weight: 500;
    --font-display: var(--font-display-family), var(--font-display-fallback);
    --font-quote-family: Georgia;
    --font-quote-fallback: serif;
    --font-quote-weight: 200;
    --font-quote: var(--font-quote-family), var(--font-quote-fallback);
    --font-accent: var(--font-label);
    --text-xs: 12px;
    --text-sm: 16px;
    --text-md: 17px;
    --text-lg: clamp(18px, 1.5vw, 20px);
    --text-xl: clamp(22px, 2.5vw, 26px);
    --text-2xl: clamp(28px, 3vw, 36px);
    --text-3xl: clamp(36px, 5vw, 52px);
    --_text-xs: var(--text-xs);
    --_text-sm: var(--text-sm);
    --_text-md: var(--text-md);
    --_text-lg: var(--text-lg);
    --_text-xl: var(--text-xl);
    --_text-2xl: var(--text-2xl);
    --_text-3xl: var(--text-3xl);
    --display-xl-size: var(--text-3xl);
    --display-xl-weight: var(--font-display-weight);
    --display-xl-spacing: -1px;
    --heading-size: var(--text-xl);
    --heading-weight: var(--font-display-weight);
    --heading-lh: 1.2;
    --body-size: var(--text-md);
    --body-weight: var(--font-body-weight);
    --body-lh: 1.7;
    --wordmark-size: clamp(20px, 2.5vw, 28px);
    --wordmark-weight: var(--font-display-weight);
    --wordmark-spacing: clamp(8px, 1.2vw, 14px);
    --glyph-lh: 1;
    --ui-lh: 1.4;
    --ui-size: 14px;
    --numeral-size: clamp(24px, 3vw, 36px);
    --numeral-weight: 200;
    --label-size: var(--text-xs);
    --label-weight: var(--font-label-weight);
    --label-spacing: 1px;
    --section-title-size: var(--label-size);
    --section-title-weight: var(--label-weight);
    --section-title-spacing: var(--label-spacing);
    --ui-accent-size: 16px;
    --ui-accent-weight: var(--font-label-weight);
    --ui-accent-spacing: 0.5px;
    --code-size: 14px;
    --code-lh: 1.8;
    --label-inline-size: 10px;
    --label-inline-spacing: 0.5px;
    --field-weight: 400;
    --touch-min: 24px;
    --touch-pad: 4px;
    --space-xs: 4px;
    --space-sm: 8px;
    --space-md: 16px;
    --space-lg: 24px;
    --space-xl: 40px;
    --space-2xl: 64px;
    --space-3xl: 96px;
    --space-4xl: 128px;
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 10px;
    --radius-lg: 14px;
    --radius-xl: 20px;
    --radius-full: 9999px;
    --radius-control: 9999px;
    --corner-shape: round;
    --control-corner-shape: round;
    --_sq-br: 1;
    --_sq-ring-display: none;
    --_sq-overflow: hidden;
    --_sq-overflow-clip: clip;
    --_sq-shadow-overlay: none;
    --_sq-shadow-lg: none;
    --_sq-clip-xs: none;
    --_sq-clip-sm: none;
    --_sq-clip-md: none;
    --_sq-clip-lg: none;
    --_sq-clip-lg-in: none;
    --_sq-clip-xl: none;
    --_sq-ring-sm: none;
    --_sq-ring-md: none;
    --_sq-ring-lg: none;
    --_sq-ring-xl: none;
    --_sq-focus-filter: none;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
    --transition-fast: var(--duration-fast) var(--ease-standard);
    --transition-base: var(--duration-base) var(--ease-standard);
    --transition-slow: var(--duration-slow) var(--ease-standard);
    --transition-enter: var(--duration-enter) var(--ease-out);
    --transition-exit: var(--duration-exit) var(--ease-in);
    --ease-standard: cubic-bezier(0.4, 0, 0.2, 1);
    --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
    --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
    --duration-fast: 120ms;
    --duration-base: 200ms;
    --duration-slow: 400ms;
    --duration-enter: 500ms;
    --duration-exit: 300ms;
    --ease-out-expo: var(--ease-out);
    --ease-in-out: var(--ease-standard);
    --gradient-display-text: linear-gradient(135deg, var(--text-primary) 0%, var(--text-muted) 100%);
    --gradient-accent-text: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary));
    --gradient-divider: linear-gradient(90deg, rgba(var(--border-default-rgb), 0), rgb(var(--border-default-rgb)), rgba(var(--border-default-rgb), 0));
    --gradient-divider-glow: linear-gradient(90deg, rgba(var(--accent-primary-rgb),0), rgba(var(--accent-primary-rgb),0.2), rgba(var(--accent-secondary-rgb),0.12), rgba(var(--accent-secondary-rgb),0));
    --gradient-page-ambient: radial-gradient(ellipse, rgba(255, 255, 255,0.015) 0%, rgba(255, 255, 255,0) 70%);
    --gradient-sunset: linear-gradient(135deg, #ff6b6b, #ffa500, #ff4757);
    --gradient-ocean: linear-gradient(135deg, #00d2ff, #3a7bd5, #6dd5fa);
    --orb-close: #ff5f57;
    --orb-minimize: #febc2e;
    --orb-maximize: #28c840;
    --glow-white: 0 0 6px rgba(var(--text-primary-rgb),0.6), 0 0 18px rgba(var(--text-primary-rgb),0.25), 0 0 40px rgba(var(--text-primary-rgb),0.1);
    --glow-primary: 0 0 8px rgba(var(--accent-primary-rgb),0.9), 0 0 20px rgba(var(--accent-primary-rgb),0.5), 0 0 44px rgba(var(--accent-primary-rgb),0.25), 0 0 80px rgba(var(--accent-primary-rgb),0.1);
    --glow-secondary: 0 0 8px rgba(var(--accent-secondary-rgb),0.9), 0 0 20px rgba(var(--accent-secondary-rgb),0.4), 0 0 40px rgba(var(--accent-secondary-rgb),0.15);
    --lobe-line: var(--_arc-lobe-line, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-start: var(--_arc-lobe-start, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1)), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0)));
    --lobe-end: var(--_arc-lobe-end, linear-gradient(var(--lobe-axis, 90deg), rgba(var(--lobe-rgb, var(--border-default-rgb)), 0), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 1))));
    --lobe-ambient: var(--_arc-lobe-ambient, radial-gradient(var(--lobe-shape, ellipse), rgba(var(--lobe-rgb, var(--border-default-rgb)), var(--lobe-alpha, 0.08)) 0%, rgba(var(--lobe-rgb, var(--border-default-rgb)), 0) var(--lobe-extent, 70%)));
    --glow-line-white: linear-gradient(90deg, rgba(var(--text-primary-rgb),0), rgba(var(--text-primary-rgb),0.35), rgba(var(--text-primary-rgb),0));
    --glow-line-blue: linear-gradient(90deg, rgba(var(--accent-primary-rgb),0), rgba(var(--accent-primary-rgb),0.7), rgba(var(--accent-primary-rgb),0));
    --glow-line-gradient: linear-gradient(90deg, rgba(var(--accent-primary-rgb),0), var(--accent-primary), var(--accent-secondary), rgba(var(--accent-secondary-rgb),0));
    --glow-xs: 0 0 6px rgba(var(--accent-primary-rgb), 0.3);
    --glow-sm: 0 0 8px rgba(var(--accent-primary-rgb), 0.3);
    --glow-md: 0 0 12px rgba(var(--accent-primary-rgb), 0.25);
    --glow-status-alpha: 0.15;
    --glow-hover: 0 0 12px rgba(var(--accent-primary-rgb), 0.15);
    --glow-card-hover: 0 0 20px rgba(var(--accent-primary-rgb),0.08), 0 0 40px rgba(var(--accent-secondary-rgb),0.04);
    --gradient-border-glow: linear-gradient(135deg, rgba(var(--accent-primary-rgb),0.15), rgba(var(--accent-secondary-rgb),0.1), rgba(var(--accent-primary-rgb),0.05));
    --gradient-ambient: radial-gradient(circle at 15% 85%, rgba(var(--accent-primary-rgb),0.04) 0%, rgba(var(--accent-primary-rgb),0) 50%), radial-gradient(circle at 85% 15%, rgba(var(--accent-secondary-rgb),0.03) 0%, rgba(var(--accent-secondary-rgb),0) 50%);
    --focus-ring: 0 0 0 1px rgba(var(--accent-primary-rgb),0.25);
    --focus-glow: 0 0 0 1px rgba(var(--accent-primary-rgb),0.2), 0 0 6px rgba(var(--accent-primary-rgb),0.35), 0 0 16px rgba(var(--accent-primary-rgb),0.2), 0 0 40px rgba(var(--accent-secondary-rgb),0.12);
    --focus-error: 0 0 0 2px var(--surface-base), 0 0 0 4px var(--color-error), 0 0 16px rgba(var(--color-error-rgb), 0.2);
    --focus-inset: inset 0 0 0 2px var(--interactive);
    --focus-thumb: 0 0 8px rgba(var(--interactive-rgb), 0.5), 0 0 20px rgba(var(--interactive-rgb), 0.25);
    --max-width: 1120px;
    --max-width-sm: 720px;
    --nav-height: 64px;
    --nav-row-inset: var(--space-sm);
    --bg-hover: rgba(255, 255, 255, 0.04);
    --overlay-backdrop: rgba(0, 0, 0, 0.6);
    --accent-text-mix: 0%;
    --on-accent: var(--surface-base);
    --interactive: var(--accent-primary);
    --interactive-rgb: var(--accent-primary-rgb);
    --interactive-hover: var(--glow-hover);
    --interactive-active: var(--glow-primary);
    --interactive-focus: var(--focus-glow);
    --interactive-focus-ring: var(--focus-ring);
    --interactive-focus-error: var(--focus-error);
    --interactive-focus-inset: var(--focus-inset);
    --interactive-focus-thumb: var(--focus-thumb);
    --interactive-muted: var(--text-ghost);
    --surface-base: var(--bg-deep);
    --surface-primary: var(--bg-surface);
    --surface-raised: var(--bg-card);
    --surface-overlay: var(--bg-elevated);
    --surface-hover: var(--bg-hover);
    --divider: var(--border-subtle);
    --divider-glow: var(--glow-line-gradient);
    --feedback-error-subtle: var(--color-error-subtle);
    --feedback-error-border: rgba(var(--color-error-rgb), 0.2);
    --feedback-error-glow: 0 0 12px rgba(var(--color-error-rgb), 0.15);
    --feedback-success-subtle: rgba(var(--color-success-rgb), 0.1);
    --feedback-success-border: rgba(var(--color-success-rgb), 0.2);
    --feedback-success-glow: 0 0 12px rgba(var(--color-success-rgb), 0.15);
    --feedback-warning-subtle: var(--color-warning-subtle);
    --feedback-warning-border: rgba(var(--color-warning-rgb), 0.2);
    --feedback-warning-glow: 0 0 12px rgba(var(--color-warning-rgb), 0.15);
    --feedback-info-subtle: var(--color-info-subtle);
    --feedback-info-border: rgba(var(--color-info-rgb), 0.2);
    --feedback-info-glow: 0 0 12px rgba(var(--color-info-rgb), 0.15);
  }

  [data-corners="round"] {
    --corner-shape: round;
    --control-corner-shape: round;
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 10px;
    --radius-lg: 14px;
    --radius-xl: 20px;
    --radius-control: 9999px;
    --_sq-br: 1;
    --_sq-ring-display: none;
    --_sq-overflow: hidden;
    --_sq-overflow-clip: clip;
    --_sq-shadow-overlay: none;
    --_sq-shadow-lg: none;
    --_sq-clip-xs: none;
    --_sq-clip-sm: none;
    --_sq-clip-md: none;
    --_sq-clip-lg: none;
    --_sq-clip-lg-in: none;
    --_sq-clip-xl: none;
    --_sq-ring-sm: none;
    --_sq-ring-md: none;
    --_sq-ring-lg: none;
    --_sq-ring-xl: none;
    --_sq-focus-filter: none;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
  }

  [data-corners="rounded"] {
    --corner-shape: round;
    --control-corner-shape: round;
    --radius-xs: 2px;
    --radius-sm: 4px;
    --radius-md: 10px;
    --radius-lg: 14px;
    --radius-xl: 20px;
    --radius-control: 10px;
    --_sq-br: 1;
    --_sq-ring-display: none;
    --_sq-overflow: hidden;
    --_sq-overflow-clip: clip;
    --_sq-shadow-overlay: none;
    --_sq-shadow-lg: none;
    --_sq-clip-xs: none;
    --_sq-clip-sm: none;
    --_sq-clip-md: none;
    --_sq-clip-lg: none;
    --_sq-clip-lg-in: none;
    --_sq-clip-xl: none;
    --_sq-ring-sm: none;
    --_sq-ring-md: none;
    --_sq-ring-lg: none;
    --_sq-ring-xl: none;
    --_sq-focus-filter: none;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
  }

  [data-corners="squircle"] {
    --corner-shape: superellipse(1.55);
    --control-corner-shape: superellipse(1.55);
    --radius-control: 10px;
  }

  @supports (corner-shape: superellipse(1.55)) {
    [data-corners="squircle"] {
      --radius-xs: 3px;
      --radius-sm: 5px;
      --radius-md: 12px;
      --radius-lg: 18px;
      --radius-xl: 25px;
      --radius-control: 12px;
    }
  }

  @supports (not (corner-shape: superellipse(1.55))) and (clip-path: shape(from 0 0, close)) {
    [data-corners="squircle"] {
      --radius-xs: 3px;
      --radius-sm: 5px;
      --radius-md: 12px;
      --radius-lg: 18px;
      --radius-xl: 25px;
      --radius-control: 12px;
      --_sq-br: 0;
      --_sq-ring-display: block;
      --_sq-overflow: visible;
      --_sq-overflow-clip: visible;
      --_sq-shadow-overlay: drop-shadow(0 10px 24px color-mix(in srgb, var(--overlay-backdrop) 72%, transparent));
      --_sq-shadow-lg: drop-shadow(0 16px 32px color-mix(in srgb, var(--overlay-backdrop) 52%, transparent));
      --_sq-clip-xs: shape(from min(var(--radius-xs), 50%) 0, hline to calc(100% - min(var(--radius-xs), 50%)), curve to 100% min(var(--radius-xs), 50%) with calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-xs), 50%) * 0.23), vline to calc(100% - min(var(--radius-xs), 50%)), curve to calc(100% - min(var(--radius-xs), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)) 100%, hline to min(var(--radius-xs), 50%), curve to 0 calc(100% - min(var(--radius-xs), 50%)) with calc(min(var(--radius-xs), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-xs), 50%) * 0.23)), vline to min(var(--radius-xs), 50%), curve to min(var(--radius-xs), 50%) 0 with 0 calc(min(var(--radius-xs), 50%) * 0.23) / calc(min(var(--radius-xs), 50%) * 0.23) 0, close);
      --_sq-clip-sm: shape(from min(var(--radius-sm), 50%) 0, hline to calc(100% - min(var(--radius-sm), 50%)), curve to 100% min(var(--radius-sm), 50%) with calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-sm), 50%) * 0.23), vline to calc(100% - min(var(--radius-sm), 50%)), curve to calc(100% - min(var(--radius-sm), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 100%, hline to min(var(--radius-sm), 50%), curve to 0 calc(100% - min(var(--radius-sm), 50%)) with calc(min(var(--radius-sm), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)), vline to min(var(--radius-sm), 50%), curve to min(var(--radius-sm), 50%) 0 with 0 calc(min(var(--radius-sm), 50%) * 0.23) / calc(min(var(--radius-sm), 50%) * 0.23) 0, close);
      --_sq-clip-md: shape(from min(var(--radius-md), 50%) 0, hline to calc(100% - min(var(--radius-md), 50%)), curve to 100% min(var(--radius-md), 50%) with calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-md), 50%) * 0.23), vline to calc(100% - min(var(--radius-md), 50%)), curve to calc(100% - min(var(--radius-md), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 100%, hline to min(var(--radius-md), 50%), curve to 0 calc(100% - min(var(--radius-md), 50%)) with calc(min(var(--radius-md), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-md), 50%) * 0.23)), vline to min(var(--radius-md), 50%), curve to min(var(--radius-md), 50%) 0 with 0 calc(min(var(--radius-md), 50%) * 0.23) / calc(min(var(--radius-md), 50%) * 0.23) 0, close);
      --_sq-clip-lg: shape(from min(var(--radius-lg), 50%) 0, hline to calc(100% - min(var(--radius-lg), 50%)), curve to 100% min(var(--radius-lg), 50%) with calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-lg), 50%) * 0.23), vline to calc(100% - min(var(--radius-lg), 50%)), curve to calc(100% - min(var(--radius-lg), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 100%, hline to min(var(--radius-lg), 50%), curve to 0 calc(100% - min(var(--radius-lg), 50%)) with calc(min(var(--radius-lg), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)), vline to min(var(--radius-lg), 50%), curve to min(var(--radius-lg), 50%) 0 with 0 calc(min(var(--radius-lg), 50%) * 0.23) / calc(min(var(--radius-lg), 50%) * 0.23) 0, close);
      --_sq-clip-lg-in: shape(from min(max(0px, calc(var(--radius-lg) - 1px)), 50%) 0, hline to calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)), curve to 100% min(max(0px, calc(var(--radius-lg) - 1px)), 50%) with calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)) 0 / 100% calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23), vline to calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)), curve to calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)) 100% with 100% calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)) / calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)) 100%, hline to min(max(0px, calc(var(--radius-lg) - 1px)), 50%), curve to 0 calc(100% - min(max(0px, calc(var(--radius-lg) - 1px)), 50%)) with calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23) 100% / 0 calc(100% - calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23)), vline to min(max(0px, calc(var(--radius-lg) - 1px)), 50%), curve to min(max(0px, calc(var(--radius-lg) - 1px)), 50%) 0 with 0 calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23) / calc(min(max(0px, calc(var(--radius-lg) - 1px)), 50%) * 0.23) 0, close);
      --_sq-clip-xl: shape(from min(var(--radius-xl), 50%) 0, hline to calc(100% - min(var(--radius-xl), 50%)), curve to 100% min(var(--radius-xl), 50%) with calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-xl), 50%) * 0.23), vline to calc(100% - min(var(--radius-xl), 50%)), curve to calc(100% - min(var(--radius-xl), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 100%, hline to min(var(--radius-xl), 50%), curve to 0 calc(100% - min(var(--radius-xl), 50%)) with calc(min(var(--radius-xl), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)), vline to min(var(--radius-xl), 50%), curve to min(var(--radius-xl), 50%) 0 with 0 calc(min(var(--radius-xl), 50%) * 0.23) / calc(min(var(--radius-xl), 50%) * 0.23) 0, close);
      --_sq-ring-sm: shape(evenodd from min(var(--radius-sm), 50%) 0, hline to calc(100% - min(var(--radius-sm), 50%)), curve to 100% min(var(--radius-sm), 50%) with calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-sm), 50%) * 0.23), vline to calc(100% - min(var(--radius-sm), 50%)), curve to calc(100% - min(var(--radius-sm), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)) 100%, hline to min(var(--radius-sm), 50%), curve to 0 calc(100% - min(var(--radius-sm), 50%)) with calc(min(var(--radius-sm), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-sm), 50%) * 0.23)), vline to min(var(--radius-sm), 50%), curve to min(var(--radius-sm), 50%) 0 with 0 calc(min(var(--radius-sm), 50%) * 0.23) / calc(min(var(--radius-sm), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-sm) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ring-md: shape(evenodd from min(var(--radius-md), 50%) 0, hline to calc(100% - min(var(--radius-md), 50%)), curve to 100% min(var(--radius-md), 50%) with calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-md), 50%) * 0.23), vline to calc(100% - min(var(--radius-md), 50%)), curve to calc(100% - min(var(--radius-md), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-md), 50%) * 0.23)) 100%, hline to min(var(--radius-md), 50%), curve to 0 calc(100% - min(var(--radius-md), 50%)) with calc(min(var(--radius-md), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-md), 50%) * 0.23)), vline to min(var(--radius-md), 50%), curve to min(var(--radius-md), 50%) 0 with 0 calc(min(var(--radius-md), 50%) * 0.23) / calc(min(var(--radius-md), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-md) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ring-lg: shape(evenodd from min(var(--radius-lg), 50%) 0, hline to calc(100% - min(var(--radius-lg), 50%)), curve to 100% min(var(--radius-lg), 50%) with calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-lg), 50%) * 0.23), vline to calc(100% - min(var(--radius-lg), 50%)), curve to calc(100% - min(var(--radius-lg), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)) 100%, hline to min(var(--radius-lg), 50%), curve to 0 calc(100% - min(var(--radius-lg), 50%)) with calc(min(var(--radius-lg), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-lg), 50%) * 0.23)), vline to min(var(--radius-lg), 50%), curve to min(var(--radius-lg), 50%) 0 with 0 calc(min(var(--radius-lg), 50%) * 0.23) / calc(min(var(--radius-lg), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-lg) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ring-xl: shape(evenodd from min(var(--radius-xl), 50%) 0, hline to calc(100% - min(var(--radius-xl), 50%)), curve to 100% min(var(--radius-xl), 50%) with calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-xl), 50%) * 0.23), vline to calc(100% - min(var(--radius-xl), 50%)), curve to calc(100% - min(var(--radius-xl), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)) 100%, hline to min(var(--radius-xl), 50%), curve to 0 calc(100% - min(var(--radius-xl), 50%)) with calc(min(var(--radius-xl), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-xl), 50%) * 0.23)), vline to min(var(--radius-xl), 50%), curve to min(var(--radius-xl), 50%) 0 with 0 calc(min(var(--radius-xl), 50%) * 0.23) / calc(min(var(--radius-xl), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-xl) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-focus-filter: drop-shadow(0 0 1px var(--interactive)) drop-shadow(0 0 5px rgba(var(--interactive-rgb), 0.7));
      --_sq-ctrl-br: 0;
      --_sq-ctrl-ring-display: block;
      --_sq-ctrl-clip: shape(from min(var(--radius-control), 50%) 0, hline to calc(100% - min(var(--radius-control), 50%)), curve to 100% min(var(--radius-control), 50%) with calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-control), 50%) * 0.23), vline to calc(100% - min(var(--radius-control), 50%)), curve to calc(100% - min(var(--radius-control), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 100%, hline to min(var(--radius-control), 50%), curve to 0 calc(100% - min(var(--radius-control), 50%)) with calc(min(var(--radius-control), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-control), 50%) * 0.23)), vline to min(var(--radius-control), 50%), curve to min(var(--radius-control), 50%) 0 with 0 calc(min(var(--radius-control), 50%) * 0.23) / calc(min(var(--radius-control), 50%) * 0.23) 0, close);
      --_sq-ctrl-clip-in: shape(from min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0, hline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to 100% min(max(0px, calc(var(--radius-control) - 3px)), 50%) with calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 0 / 100% calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23), vline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) 100% with 100% calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) / calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 100%, hline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to 0 calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) with calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 100% / 0 calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)), vline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0 with 0 calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) / calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 0, close);
      --_sq-ctrl-ring: shape(evenodd from min(var(--radius-control), 50%) 0, hline to calc(100% - min(var(--radius-control), 50%)), curve to 100% min(var(--radius-control), 50%) with calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 0 / 100% calc(min(var(--radius-control), 50%) * 0.23), vline to calc(100% - min(var(--radius-control), 50%)), curve to calc(100% - min(var(--radius-control), 50%)) 100% with 100% calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) / calc(100% - calc(min(var(--radius-control), 50%) * 0.23)) 100%, hline to min(var(--radius-control), 50%), curve to 0 calc(100% - min(var(--radius-control), 50%)) with calc(min(var(--radius-control), 50%) * 0.23) 100% / 0 calc(100% - calc(min(var(--radius-control), 50%) * 0.23)), vline to min(var(--radius-control), 50%), curve to min(var(--radius-control), 50%) 0 with 0 calc(min(var(--radius-control), 50%) * 0.23) / calc(min(var(--radius-control), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(var(--radius-control) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
      --_sq-ctrl-ring-in: shape(evenodd from min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0, hline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to 100% min(max(0px, calc(var(--radius-control) - 3px)), 50%) with calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 0 / 100% calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23), vline to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)), curve to calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) 100% with 100% calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) / calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)) 100%, hline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to 0 calc(100% - min(max(0px, calc(var(--radius-control) - 3px)), 50%)) with calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 100% / 0 calc(100% - calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23)), vline to min(max(0px, calc(var(--radius-control) - 3px)), 50%), curve to min(max(0px, calc(var(--radius-control) - 3px)), 50%) 0 with 0 calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) / calc(min(max(0px, calc(var(--radius-control) - 3px)), 50%) * 0.23) 0, close, move to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) 1px, hline to calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px) calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) with calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) 1px / calc(100% - 1px) calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) calc(100% - 1px) with calc(100% - 1px) calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) / calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px), hline to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to 1px calc(100% - 1px - min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) with calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) calc(100% - 1px) / 1px calc(100% - 1px - calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)), vline to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))), curve to calc(1px + min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px))) 1px with 1px calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) / calc(1px + calc(min(max(0px, calc(max(0px, calc(var(--radius-control) - 3px)) - 1px)), calc(50% - 1px)) * 0.23)) 1px, close);
    }
  }

  [data-controls="round"] {
    --radius-control: 9999px;
    --control-corner-shape: round;
    --_sq-ctrl-br: 1;
    --_sq-ctrl-ring-display: none;
    --_sq-ctrl-clip: none;
    --_sq-ctrl-clip-in: none;
    --_sq-ctrl-ring: none;
    --_sq-ctrl-ring-in: none;
  }

  @media (pointer: coarse) {
    :root {
      --touch-min: 36px;
      --touch-pad: 8px;
    }
  }
}`;let r=n.querySelector?.(`link[rel~="stylesheet"], style`);r?r.before(t):n.prepend(t),rv.set(e,t)}catch{}}globalThis.__arcEnsureDefaults=iv,iv(),t_`
  *, *::before, *::after {
    box-sizing: border-box;
  }
`;var av=t_`
  *, *::before, *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    corner-shape: var(--corner-shape, round);
  }

  /* Neutralise the UA stylesheet for [popover]. PositionController promotes
     floating panels to the top layer, and the UA rules for a popover include
     a solid border, padding, a canvas background and inset:0/margin:auto,
     enough to inflate a measured panel by 14px and to paint a border no
     component asked for. :where() keeps this at zero specificity so it beats
     the UA origin but loses to every rule a component writes for itself. */
  :where([popover]) {
    border: 0;
    padding: 0;
    margin: 0;
    inset: auto;
    width: auto;
    height: auto;
    background: none;
    color: inherit;
    overflow: visible;
  }

  :host {
    corner-shape: var(--corner-shape, round);
    transition: opacity var(--transition-fast);

    ${nv}
  }

  /* The hidden attribute hides, on every component. A component's own
     :host display (block, flex, inline-flex…) — or higher-specificity rules
     like :host([orientation="vertical"]) — outranked the UA's [hidden] and
     even plain :host([hidden]). !important guarantees [hidden] always wins. */
  :host([hidden]) {
    display: none !important;
  }

  /* Disabled via an ancestor <fieldset disabled> (no own [disabled] attribute):
     match the native FACE :disabled state without double-dimming hosts that
     already style :host([disabled]). */
  :host(:disabled:not([disabled])) {
    opacity: 0.5;
    pointer-events: none;
  }

  /* Forced Colors (Windows High Contrast): box-shadow is stripped by the UA,
     so every keyboard-focused control gets a guaranteed system Highlight outline
     even where a component suppressed outline in favour of a focus glow. */
  @media (forced-colors: active) {
    :host :focus-visible,
    :host(:focus-visible),
    ::slotted(:focus-visible) {
      outline: 2px solid Highlight !important;
      outline-offset: 2px;
    }
  }

  /* Reduced motion, once, for every component that adopts these styles.
     Includes :host itself and ::backdrop so dialogs/sheets/drawers honor it.
     0.01ms rather than "animation: none" so animationend listeners still fire.
     Components opting into gentle reduced-motion feedback (slow spinners,
     opacity-only fades) live in a later stylesheet and can override with
     !important in their own reduced-motion block. */
  @media (prefers-reduced-motion: reduce) {
    :host,
    :host *,
    :host *::before,
    :host *::after,
    :host *::backdrop {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`,ov=t_`
  /* ── Primary ── */
  :host([variant="primary"]) .btn,
  :host([variant="primary"]) .btn-slot::slotted(a) {
    background: var(--interactive);
    color: var(--on-accent);
    border-color: var(--interactive);
  }
  :host([variant="primary"]) .btn:hover,
  :host([variant="primary"]) .btn-slot::slotted(a:hover) {
    box-shadow: var(--interactive-active);
  }

  /* ── Secondary ── */
  :host([variant="secondary"]) .btn,
  :host([variant="secondary"]) .btn-slot::slotted(a) {
    --_bdr: var(--border-default);
    background: transparent;
    color: var(--text-primary);
    border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-ctrl-br, 1) * 100%), transparent);
  }
  :host([variant="secondary"]) .btn:hover,
  :host([variant="secondary"]) .btn-slot::slotted(a:hover) {
    --_bdr: var(--interactive);
    border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-ctrl-br, 1) * 100%), transparent);
    color: var(--interactive);
    box-shadow: 0 0 20px rgba(var(--interactive-rgb), 0.15);
  }

  /* ── Ghost ── */
  :host([variant="ghost"]) .btn,
  :host([variant="ghost"]) .btn-slot::slotted(a) {
    background: transparent;
    color: var(--text-muted);
    border-color: transparent;
  }
  :host([variant="ghost"]) .btn:hover,
  :host([variant="ghost"]) .btn-slot::slotted(a:hover) {
    color: var(--text-primary);
    background: var(--surface-hover);
  }

  /* ── Focus ── */
  .btn:focus-visible { outline: 2px solid transparent; outline-offset: 2px; box-shadow: var(--interactive-focus); }
  .btn-slot::slotted(a:focus-visible) { outline: 2px solid transparent; outline-offset: 2px; box-shadow: var(--interactive-focus); }

  @media (forced-colors: active) {
    :host([variant="primary"]) .btn,
    :host([variant="primary"]) .btn-slot::slotted(a) {
      border-color: ButtonText;
    }
  }

  /* ── Disabled ── */
  :host([disabled]) .btn,
  :host([disabled]) .btn-slot::slotted(a) { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
`;t_`
  /* Circular. An icon-only control has no text to give it a reading direction,
     so a square is arbitrary about its corners in a way a circle is not; it
     also separates the bare-glyph controls from the labeled, rectangular ones
     at a glance. This is the shape arc-theme-toggle already had, now applied to
     both rather than to one of them. */
  .btn:not(.btn--has-text),
  .btn-slot::slotted(a) {
    border-radius: calc(var(--radius-control) * var(--_sq-ctrl-br, 1));
    corner-shape: var(--control-corner-shape, round);
    clip-path: var(--_sq-ctrl-clip, none);
  }

  .btn:not(.btn--has-text) { aspect-ratio: 1; }

  .btn:not(.btn--has-text),
  .btn-slot::slotted(a) { min-width: var(--touch-min); min-height: var(--touch-min); }

  /* The default arm is keyed on "not the others" so an unrecognized size lands
     on it rather than on no rule at all. See check-enum-fallbacks.js. The
     explicit [size="md"] selector stays so prism can infer the union. */
  :host(:not([size="lg"]):not([size="sm"]):not([size="xs"])) .btn:not(.btn--has-text),
  :host(:not([size="lg"]):not([size="sm"]):not([size="xs"])) .btn-slot::slotted(a),
  :host([size="md"]) .btn:not(.btn--has-text),
  :host([size="md"]) .btn-slot::slotted(a) { width: 36px; height: 36px; }

  :host([size="xs"]) .btn:not(.btn--has-text),
  :host([size="xs"]) .btn-slot::slotted(a) { width: 28px; height: 28px; }

  :host([size="sm"]) .btn:not(.btn--has-text),
  :host([size="sm"]) .btn-slot::slotted(a) { width: 32px; height: 32px; }

  :host([size="lg"]) .btn:not(.btn--has-text),
  :host([size="lg"]) .btn-slot::slotted(a) { width: 44px; height: 44px; }
`;var sv=/[\s\u0000-\u001F\u007F-\u009F]+/g,cv={amp:`&`,lt:`<`,gt:`>`,quot:`"`,apos:`'`,colon:`:`,tab:`	`,newline:`
`,nbsp:` `};function lv(e,t={}){if(typeof e!=`string`)return``;let n=e.trim();if(!n)return``;let{allowDataImage:r=!1,allowBlob:i=!1,allowProtocolRelative:a=!0,fragmentOnly:o=!1}=t,s=function(e){return function(e){let t=String(e??``);for(let e=0;e<3;e++){let e=t.replace(/&(?:#[xX]0*([0-9a-fA-F]+)|#0*([0-9]+)|([a-zA-Z]+));?/g,(e,t,n,r)=>{if(t){if(t.length>6)return``;let e=parseInt(t,16);return Number.isFinite(e)&&e>=0&&e<=1114111?String.fromCodePoint(e):``}if(n){if(n.length>7)return``;let e=parseInt(n,10);return Number.isFinite(e)&&e>=0&&e<=1114111?String.fromCodePoint(e):``}if(r){let e=r.toLowerCase();if(Object.hasOwn(cv,e))return cv[e]}return e});if(e===t)break;t=e}return t}(e).replace(sv,``).toLowerCase()}(n);return s?o?s.startsWith(`#`)?n:``:s.startsWith(`#`)?n:/^[/\\]{2}/.test(s)?a?n:``:!/^[a-z][a-z0-9+.-]*:/.test(s)||/^(?:https?|mailto|tel):/.test(s)||i&&s.startsWith(`blob:`)||r&&/^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,/i.test(s)?n:``:``}var uv=new WeakSet;function dv(e,t,n){let r=e.constructor.elementProperties?.get(t),i=r?.attribute===!1?null:typeof r?.attribute==`string`?r.attribute:t.toLowerCase();if(i&&e.hasAttribute(i)){let t=r?.converter?.fromAttribute??r?.converter;if(typeof t==`function`)return t(e.getAttribute(i),r.type)}return $(e,n)}var fv=new Set([`false`,`0`,`off`]);function pv(e=!1,{negative:t=null,attribute:n,reflect:r=!0,derived:i=!1,blockedBy:a,nullable:o=!1}={}){if(o&&(e=e===!1?null:e),e&&!t)throw Error('flag(true) needs a `negative` attribute name — a true default has no presence-based markup for its false state. e.g. flag(true, { negative: "no-dots" })');return{type:Boolean,reflect:r,...n?{attribute:n}:{},converter:{fromAttribute:t=>t===null?e:!fv.has(t.toLowerCase()),toAttribute:e=>e?``:null},arc:{kind:`flag`,default:e,negative:t,derived:i,blockedBy:a,nullable:o}}}function mv(e,{default:t=e[0],attribute:n,reflect:r=!0,derived:i=!1}={}){if(!e?.length)throw Error(`oneOf() needs at least one value`);let a=e.every(e=>typeof e==`number`);if(!a&&e.some(e=>typeof e==`number`))throw Error(`oneOf() values must be all strings or all numbers, not a mix`);if(typeof t!=`function`&&!e.includes(t))throw Error(`oneOf() default ${JSON.stringify(t)} is not one of ${e.join(`|`)}`);return{type:a?Number:String,reflect:r,...n?{attribute:n}:{},arc:{kind:`enum`,values:[...e],default:t,derived:i,numeric:a}}}function hv({default:e=0,min:t,max:n,step:r,clamp:i=null,int:a=!1,nullable:o=!1,attribute:s,reflect:c=!1}={}){if(o&&e===0&&(e=null),i&&i!==`toRange`)throw Error(`unknown clamp mode ${i}`);if(i&&t===void 0&&n===void 0)throw Error(`clamp: "toRange" needs a min and/or a max to clamp to`);return{type:Number,reflect:c,...s?{attribute:s}:{},converter:{fromAttribute:t=>t===null||t.trim()===``?o?null:typeof e==`function`?void 0:e:Number(t)},arc:{kind:`number`,default:e,min:t,max:n,step:r,clamp:i,int:a,nullable:o}}}function $(e,t){return typeof t.default==`function`?t.default(e):t.default}function gv(e,t){if(t===void 0)return;if(typeof t==`number`)return Number.isFinite(t)?t:void 0;let n=typeof e[t]==`function`?e[t]():e[t];return typeof n==`number`&&Number.isFinite(n)?n:void 0}function _v(e){return!!e.blockedBy||typeof e.min==`string`||typeof e.max==`string`}function ey(e,t){let n=e.elementProperties?.get(t);return n?.attribute===!1?null:typeof n?.attribute==`string`?n.attribute:t.toLowerCase()}function ty(e){return e!==null&&fv.has(String(e).toLowerCase())}function ny(e){let t=[];for(let[n,r]of e.elementProperties??[])r?.arc&&t.push([n,r.arc]);return t}function ry(e,t){for(let n=e;n;n=Object.getPrototypeOf(n)){let e=Object.getOwnPropertyDescriptor(n,t);if(e)return e}return null}var iy=Symbol(`arc.blocked`);function ay(e,t){if(e===t)return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}var oy=e=>class extends e{static get observedAttributes(){let e=super.observedAttributes,t=[];for(let[,n]of ny(this))n.negative&&!e.includes(n.negative)&&t.push(n.negative);return t.length?[...e,...t]:e}constructor(...e){super(...e),function(e){if(!Object.prototype.hasOwnProperty.call(e,iy)){Object.defineProperty(e,iy,{value:!0});for(let[t,n]of ny(e)){if(!n.blockedBy)continue;let r=ry(e.prototype,t);if(!r?.set||!r?.get||r.get[iy])continue;let i=e.elementProperties?.get(t),a=i?.reflect===!0?typeof i.attribute==`string`?i.attribute:i.attribute===!1?null:t.toLowerCase():null,o=function(){return r.get.call(this)};o[iy]=!0,Object.defineProperty(e.prototype,t,{configurable:!0,enumerable:r.enumerable,get:o,set(e){let t=$(this,n);this[n.blockedBy]&&e!==t?a&&this.removeAttribute?.(a):r.set.call(this,e)}})}}}(this.constructor);for(let[e,t]of ny(this.constructor))this[e]===void 0&&(this[e]=$(this,t));this.addController({hostUpdate:()=>{{let e=this,t=ny(this.constructor),n=(t,n)=>{let r=e[t],i=function(e,t,n){if(t.blockedBy&&e[t.blockedBy])return $(e,t);if(t.nullable&&(n==null||n===``))return null;if(t.kind===`flag`)return typeof n==`boolean`?n:$(e,t);if(t.kind===`enum`){let r=t.numeric&&typeof n==`string`&&n.trim()!==``?Number(n):n;return t.values.includes(r)?r:$(e,t)}if(t.kind===`list`)return Array.isArray(n)?t.numeric&&!n.every(e=>typeof e==`number`&&Number.isFinite(e))?function(e){let t=[];for(let n of e)if(typeof n==`number`)Number.isFinite(n)&&t.push(n);else if(typeof n==`string`){let e=n.trim();if(e!==``){let n=Number(e);Number.isFinite(n)&&t.push(n)}}return t}(n):n:$(e,t);if(t.kind===`number`){if(n==null||typeof n==`boolean`||typeof n==`string`&&n.trim()===``)return $(e,t);let r=typeof n==`number`?n:Number(n);if(!Number.isFinite(r))return $(e,t);if(t.int&&(r=Math.trunc(r)),t.clamp===`toRange`){let n=gv(e,t.min),i=gv(e,t.max);n!==void 0&&(r=Math.max(n,r)),i!==void 0&&(r=Math.min(i,r))}return r}return n}(e,n,r);i!==r&&!Number.isNaN(i)&&(e[t]=i)};for(let[e,r]of t)_v(r)||n(e,r);for(let[e,r]of t)_v(r)&&n(e,r)}},hostUpdated:()=>{for(let[e,t]of ny(this.constructor)){if(t.kind!==`flag`)continue;let n=this.constructor.elementProperties?.get(e),r=ey(this.constructor,e);if(n?.reflect!==!1&&r&&this[e]===!1&&this.hasAttribute(r)&&this.removeAttribute(r),!t.negative)continue;let i=this[e]!==t.default,a=this.hasAttribute(t.negative);i?(!a||ty(this.getAttribute(t.negative)))&&this.setAttribute(t.negative,``):a&&this.removeAttribute(t.negative)}}})}attributeChangedCallback(e,t,n){for(let[t,r]of ny(this.constructor))if(r.negative===e){let e=n!==null&&!ty(n)?!r.default:r.default;this[t]===e?n!==null&&ty(n)&&this.requestUpdate():this[t]=e;return}if(super.attributeChangedCallback(e,t,n),n!==null&&ty(n))for(let[t,n]of ny(this.constructor))n.kind===`flag`&&this.constructor.elementProperties?.get(t)?.reflect!==!1&&ey(this.constructor,t)===e&&this[t]===!1&&this.requestUpdate()}connectedCallback(){typeof document<`u`&&this.ownerDocument&&globalThis.__arcEnsureDefaults?.(this.ownerDocument),!this.hasUpdated&&this.shadowRoot!==null&&uv.add(this),super.connectedCallback()}shouldUpdate(e){if(uv.has(this)){uv.delete(this);let e=[];for(let[t,n]of ny(this.constructor)){if(n.kind!==`list`)continue;let r=dv(this,t,n);ay(this[t],r)||(e.push([t,r,this[t]]),this[t]=r)}e.length&&this.updateComplete.then(()=>queueMicrotask(()=>{if(this.isConnected)for(let[t,n,r]of e)this[t]===n&&(this[t]=r)}))}return super.shouldUpdate(e)}},sy=class extends oy(tv){static properties={variant:mv([`primary`,`secondary`,`ghost`]),size:mv([`sm`,`md`,`lg`],{default:`md`}),href:{type:String},disabled:pv(!1),loading:pv(!1),type:mv([`button`,`submit`,`reset`],{reflect:!1}),_hasPrefix:{state:!0},_hasSuffix:{state:!0},_slottedAnchor:{state:!0}};static styles=[av,ov,t_`
      :host { display: inline-flex; }
      :host([disabled]),
      :host([loading]) { pointer-events: none; }

      :host([loading]) .btn { opacity: 0.7; }

      /* Anchor-adoption form: the slotted <a> *is* the control, so it takes the
         same box styling as .btn. The slot itself is display:contents (UA
         default), so the anchor becomes the host's flex item directly. Rules
         below pair .btn with .btn-slot::slotted(a) rather than duplicating
         declarations; keep the two in step when editing either. */

      .btn__spinner {
        display: none;
        width: 14px;
        height: 14px;
        border: 2px solid currentColor;
        border-top-color: transparent;
        border-radius: 50%;
        corner-shape: round;
        animation: arc-btn-spin 600ms linear infinite;
      }

      :host([loading]) .btn__spinner { display: inline-block; }
      :host([loading]) .btn__label { opacity: 0.6; }

      @keyframes arc-btn-spin {
        to { transform: rotate(360deg); }
      }

      .btn,
      .btn-slot::slotted(a) {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-sm);
        font-family: var(--font-label);
        font-weight: var(--font-label-weight, 600);
        text-transform: uppercase;
        letter-spacing: var(--label-spacing);
        border: 1px solid transparent;
        /* Follows --radius-control (pill in round, finite radius in rounded/squircle);
           arc-button-group overrides individual logical corners via --_btn-radius-*
           so joined buttons share seamless edges. */
        border-start-start-radius: calc(var(--_btn-radius-ss, var(--radius-control)) * var(--_sq-ctrl-br, 1));
        border-start-end-radius: calc(var(--_btn-radius-se, var(--radius-control)) * var(--_sq-ctrl-br, 1));
        border-end-start-radius: calc(var(--_btn-radius-es, var(--radius-control)) * var(--_sq-ctrl-br, 1));
        border-end-end-radius: calc(var(--_btn-radius-ee, var(--radius-control)) * var(--_sq-ctrl-br, 1));
        corner-shape: var(--control-corner-shape, round);
        clip-path: var(--_btn-clip, var(--_sq-ctrl-clip, none));
        cursor: pointer;
        transition:
          background var(--transition-base),
          border-color var(--transition-base),
          box-shadow var(--transition-base),
          color var(--transition-base),
          transform 120ms var(--ease-out-expo);
        text-decoration: none;
        white-space: nowrap;
        box-sizing: border-box;
        min-height: var(--touch-min);
      }

      :host([variant="secondary"]) .btn::after {
        content: '';
        display: var(--_sq-ctrl-ring-display, none);
        position: absolute;
        inset: -1px;
        z-index: 2;
        pointer-events: none;
        background: var(--_bdr, var(--border-default));
        clip-path: var(--_sq-ctrl-ring, none);
        transition: background var(--transition-base);
      }

      /* Sizes */
      :host([size="sm"]) .btn,
      :host([size="sm"]) .btn-slot::slotted(a) { font-size: var(--_text-xs); padding: var(--space-xs) var(--space-md); }
      :host(:not([size="lg"]):not([size="sm"])) .btn,
      :host(:not([size="lg"]):not([size="sm"])) .btn-slot::slotted(a),
      :host([size="md"]) .btn,
      :host([size="md"]) .btn-slot::slotted(a) { font-size: var(--_text-xs); padding: var(--space-sm) var(--space-lg); }
      :host([size="lg"]) .btn,
      :host([size="lg"]) .btn-slot::slotted(a) { font-size: var(--_text-xs); padding: var(--space-md) var(--space-xl); letter-spacing: var(--label-spacing); }

      /* Default → primary */
      :host(:not([variant="ghost"]):not([variant="secondary"])) .btn,
      :host(:not([variant="ghost"]):not([variant="secondary"])) .btn-slot::slotted(a) {
        background: var(--interactive);
        color: var(--on-accent);
        border-color: var(--interactive);
      }
      :host(:not([variant="ghost"]):not([variant="secondary"])) .btn:hover,
      :host(:not([variant="ghost"]):not([variant="secondary"])) .btn-slot::slotted(a:hover) { box-shadow: var(--interactive-active); }

      /* :active scale */
      :host(:not([variant="ghost"]):not([variant="secondary"])) .btn:active,
      :host(:not([variant="ghost"]):not([variant="secondary"])) .btn-slot::slotted(a:active),
      :host([variant="primary"]) .btn:active,
      :host([variant="primary"]) .btn-slot::slotted(a:active) { transform: scale(0.97); box-shadow: 0 0 8px rgba(var(--interactive-rgb),0.5); }
      :host([variant="secondary"]) .btn:active,
      :host([variant="secondary"]) .btn-slot::slotted(a:active) {
        transform: scale(0.97);
        background: rgba(var(--interactive-rgb),0.05);
      }
      :host([variant="ghost"]) .btn:active,
      :host([variant="ghost"]) .btn-slot::slotted(a:active) {
        transform: scale(0.97);
        background: var(--surface-overlay);
      }

      /* Prefix / Suffix */
      .btn__prefix,
      .btn__suffix {
        display: inline-flex;
        align-items: center;
      }

      .btn__prefix--empty,
      .btn__suffix--empty { display: none; }

      ::slotted([slot="prefix"]),
      ::slotted([slot="suffix"]) {
        display: flex;
      }
    `];static slotReaders={prefix:`_onPrefixSlotChange`,"":`_onDefaultSlotChange`,suffix:`_onSuffixSlotChange`};constructor(){super(),this.href=``,this._hasPrefix=!1,this._hasSuffix=!1,this._slottedAnchor=!1,this._onHostClickCapture=this._onHostClickCapture.bind(this)}connectedCallback(){super.connectedCallback(),this.addEventListener(`click`,this._onHostClickCapture,!0)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`click`,this._onHostClickCapture,!0)}_onHostClickCapture(e){(this.disabled||this.loading)&&(e.preventDefault(),e.stopImmediatePropagation())}focus(e){if(this._slottedAnchor){let t=(this.shadowRoot?.querySelector(`slot.btn-slot`))?.assignedElements({flatten:!0})[0];if(t&&typeof t.focus==`function`){t.focus(e);return}}let t=this.shadowRoot?.querySelector(`.btn`);t?t.focus(e):super.focus(e)}_handleClick(e){if(e.defaultPrevented||this.disabled||this.loading||this.type!==`submit`&&this.type!==`reset`)return;let t=this.closest(`arc-form, form`);t&&(t.tagName===`FORM`?this.type===`submit`?t.requestSubmit():t.reset():this.type===`submit`?t.submit():t.reset())}_onPrefixSlotChange(e){this._hasPrefix=e.target.assignedNodes({flatten:!0}).length>0}_onSuffixSlotChange(e){this._hasSuffix=e.target.assignedNodes({flatten:!0}).length>0}_onDefaultSlotChange(e){this._slottedAnchor=function(e){let t=e.assignedNodes({flatten:!0}).filter(e=>e.nodeType!==8&&(e.nodeType!==3||e.textContent.trim()!==``));return t.length===1&&t[0].nodeType===1&&t[0].localName===`a`}(e.target)}_renderContent(){return Z`
      ${this.loading?Z`<span class="btn__spinner" aria-hidden="true"></span>`:``}
      <span class="btn__prefix ${this._hasPrefix?``:`btn__prefix--empty`}">
        <slot name="prefix" @slotchange=${this._onPrefixSlotChange}></slot>
      </span>
      <span class="btn__label"><slot @slotchange=${this._onDefaultSlotChange}></slot></span>
      <span class="btn__suffix ${this._hasSuffix?``:`btn__suffix--empty`}">
        <slot name="suffix" @slotchange=${this._onSuffixSlotChange}></slot>
      </span>
    `}firstUpdated(){{let e=this,t=()=>{if(!e.isConnected)return;let t=e.renderRoot;if(t?.querySelectorAll)for(let e of t.querySelectorAll(`slot`))e.dispatchEvent(new Event(`slotchange`))};queueMicrotask(t),typeof document<`u`&&document.readyState===`loading`&&document.addEventListener(`DOMContentLoaded`,t,{once:!0})}}render(){if(this.href){let e=this.disabled||this.loading,t=lv(this.href);return Z`<a class="btn" href=${e||!t?Q:t} role=${e||!t?`link`:Q} aria-disabled=${e?`true`:Q} part="base button">${this._renderContent()}</a>`}return this._slottedAnchor?Z`<slot class="btn-slot" @slotchange=${this._onDefaultSlotChange}></slot>`:Z`<button class="btn" type=${this.type} ?disabled=${this.disabled||this.loading} aria-busy=${this.loading?`true`:`false`} @click=${this._handleClick} part="base button">${this._renderContent()}</button>`}};customElements.get(`arc-button`)||customElements.define(`arc-button`,sy),sy[Symbol.for(`tagName`)]=`arc-button`;var cy=class extends oy(tv){static properties={value:hv({default:0,min:0,max:100,clamp:`toRange`}),variant:mv([`bar`,`spinner`]),size:mv([`sm`,`md`,`lg`],{default:`md`}),indeterminate:pv(!1),showValue:pv(!1,{attribute:`show-value`}),label:{type:String}};static styles=[av,t_`
      :host { display: block; }

      .progress__label {
        font-family: var(--font-label);
        font-weight: var(--font-label-weight, 600);
        font-size: var(--label-inline-size);
        letter-spacing: var(--label-inline-spacing);
        text-transform: uppercase;
        color: var(--text-muted);
        margin-bottom: var(--space-xs);
        display: block;
      }

      /* Bar */
      .progress__track {
        width: 100%;
        border-radius: var(--radius-full);
        background: var(--border-subtle);
        overflow: hidden;
      }

      :host([size="sm"]) .progress__track { height: 4px; }
      :host(:not([size="lg"]):not([size="sm"])) .progress__track,
      :host([size="md"]) .progress__track { height: 8px; }
      :host([size="lg"]) .progress__track { height: 12px; }

      .progress__fill {
        height: 100%;
        border-radius: var(--radius-full);
        background: var(--gradient-accent-text);
        transition: width var(--transition-base);
        box-shadow: var(--glow-sm);
      }

      :host([indeterminate]) .progress__fill {
        width: 30% !important;
        animation: progress-indeterminate 1.5s ease-in-out infinite;
      }

      /* Spinner */
      .progress__spinner {
        display: inline-block;
      }

      :host([size="sm"]) .progress__spinner { width: 20px; height: 20px; }
      :host(:not([size="lg"]):not([size="sm"])) .progress__spinner,
      :host([size="md"]) .progress__spinner { width: 32px; height: 32px; }
      :host([size="lg"]) .progress__spinner { width: 48px; height: 48px; }

      .progress__spinner svg {
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
      }

      :host([indeterminate]) .progress__spinner svg {
        transform: none;
        animation: spinner-rotate 1.4s linear infinite;
      }

      .progress__spinner-track {
        fill: none;
        stroke: var(--border-subtle);
        stroke-width: 3;
      }

      .progress__spinner-fill {
        fill: none;
        stroke: var(--accent-primary);
        stroke-width: 3;
        stroke-linecap: round;
        transition: stroke-dashoffset var(--transition-base);
      }

      :host([indeterminate]) .progress__spinner-fill {
        stroke-dasharray: 80, 200;
        stroke-dashoffset: 0;
        transition: none;
        animation: spinner-dash 1.4s ease-in-out infinite;
      }

      .progress__header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: var(--space-sm);
        margin-bottom: var(--space-xs);
      }

      .progress__header .progress__label {
        margin-bottom: 0;
      }

      .progress__value {
        font-family: var(--font-mono);
        font-size: var(--_text-xs);
        color: var(--text-muted);
      }

      @keyframes progress-indeterminate {
        0%   { transform: translateX(-100%); }
        100% { transform: translateX(400%); }
      }

      @keyframes spinner-rotate {
        100% { transform: rotate(360deg); }
      }

      @keyframes spinner-dash {
        0%   { stroke-dasharray: 1, 200; stroke-dashoffset: 0; }
        50%  { stroke-dasharray: 80, 200; stroke-dashoffset: -35; }
        100% { stroke-dasharray: 80, 200; stroke-dashoffset: -125; }
      }

      @media (prefers-reduced-motion: reduce) {
        .progress__fill,
        .progress__spinner svg,
        .progress__spinner-fill {
          animation: none;
        }
      }
    `];constructor(){super(),this.label=``}render(){let e=this.value,t=this.label||this.showValue&&!this.indeterminate?Z`
          <div class="progress__header">
            ${this.label?Z`<span class="progress__label" part="label">${this.label}</span>`:Z`<span></span>`}
            ${this.showValue&&!this.indeterminate?Z`<span class="progress__value" part="value">${e}%</span>`:``}
          </div>
        `:``;if(this.variant===`spinner`){let n=+(2*Math.PI*20).toFixed(2),r=+(n*(1-e/100)).toFixed(2),i=this.indeterminate?Q:`stroke-dasharray: ${n}; stroke-dashoffset: ${r}`;return Z`
        <div part="base progress">
          ${t}
          <div
            class="progress__spinner"
            role="progressbar"
            aria-valuenow=${this.indeterminate?Q:e}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label=${this.label||`Loading`}
            part="spinner"
          >
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <circle class="progress__spinner-track" cx="22" cy="22" r="20"></circle>
              <circle
                class="progress__spinner-fill"
                cx="22"
                cy="22"
                r="20"
                style=${i}
              ></circle>
            </svg>
          </div>
        </div>
      `}return Z`
      <div part="base progress">
        ${t}
        <div
          class="progress__track"
          role="progressbar"
          aria-valuenow=${this.indeterminate?Q:e}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label=${this.label||`Progress`}
          part="track"
        >
          <div
            class="progress__fill"
            style="width: ${this.indeterminate?`30`:e}%"
            part="fill"
          ></div>
        </div>
      </div>
    `}};customElements.get(`arc-progress`)||customElements.define(`arc-progress`,cy),cy[Symbol.for(`tagName`)]=`arc-progress`;var ly={Орн:`Ornn`,Камилла:`Camille`,Гнар:`Gnar`,Вай:`Vi`,Седжуани:`Sejuani`,"Ли Син":`LeeSin`,Ари:`Ahri`,Орианна:`Orianna`,Сильас:`Sylas`,Джинкс:`Jinx`,"Кай’Са":`Kaisa`,Эзреаль:`Ezreal`,Треш:`Thresh`,Наутилус:`Nautilus`,Лулу:`Lulu`,Джакс:`Jax`,Фиора:`Fiora`,"К’Санте":`KSante`,Нидали:`Nidalee`,Элиза:`Elise`,Гвен:`Gwen`,Азир:`Azir`,Виктор:`Viktor`,Эш:`Ashe`,Джин:`Jhin`,Варус:`Varus`,Ракан:`Rakan`,Рэлл:`Rell`,Браум:`Braum`,Сион:`Sion`,Мальфит:`Malphite`,Зак:`Zac`,Амуму:`Amumu`,Галио:`Galio`,Анивия:`Anivia`,Дрейвен:`Draven`,Тристана:`Tristana`,Сивир:`Sivir`,Леона:`Leona`,Алистар:`Alistar`,Рамбл:`Rumble`,Кеннен:`Kennen`,Вьего:`Viego`,Грейвз:`Graves`,Акали:`Akali`,Леблан:`Leblanc`,Зери:`Zeri`,Нами:`Nami`,Карма:`Karma`,Иллаой:`Illaoi`,Дариус:`Darius`,Гарен:`Garen`,Зайра:`Zyra`,Фиддлстикс:`Fiddlesticks`,Лиллия:`Lillia`,Моргана:`Morgana`,Вейгар:`Veigar`,Люкс:`Lux`,Кейтлин:`Caitlyn`,"Мисс Фортуна":`MissFortune`,Сона:`Sona`,Жанна:`Janna`,Гангпланк:`Gangplank`,Диана:`Diana`,Экко:`Ekko`,Физз:`Fizz`,Талия:`Taliyah`,"Твистед Фэйт":`TwistedFate`,Афелий:`Aphelios`,Люциан:`Lucian`,Пайк:`Pyke`},uy=[{cs:7.4,kill:3,assist:.42,damage:22,vision:.8},{cs:5.6,kill:3,assist:.58,damage:17,vision:1},{cs:7.8,kill:4,assist:.45,damage:26,vision:.8},{cs:8.3,kill:5,assist:.4,damage:28,vision:.7},{cs:1.1,kill:1,assist:.72,damage:7,vision:2}],dy=4,fy=[{name:`KDA`,max:30,limit:5,full:`5`,of:e=>e.kda},{name:`Участие в убийствах`,max:25,limit:.75,full:`75%`,of:e=>e.participation},{name:`Фарм`,max:20,limit:9,full:`9 CS/мин`,of:e=>e.csPerMinute,skip:dy},{name:`Доля урона`,max:15,limit:.32,full:`32%`,of:e=>e.share},{name:`Обзор`,max:10,limit:1,full:`1 в минуту`,of:e=>e.visionPerMinute,supportLimit:2}];function py(e){let t=fy.filter(t=>t.skip!==e.role).map(({name:t,max:n,limit:r,supportLimit:i,of:a})=>({name:t,max:n,value:Math.round(n*Math.min(1,a(e)/(e.role===dy&&i||r)))})),n=e=>t.reduce((t,n)=>t+n[e],0);return{points:t,score:Math.round(n(`value`)/n(`max`)*100)}}function my({id:e,opponent:t,date:n,time:r,type:i}){let a=function(e){let t=[...e].reduce((e,t)=>Math.imul(e^t.codePointAt(0),16777619),0x811c9dc5);return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}(e),o=a()<.55,s=Math.round(1200+a()*1100),c=s/60,l=[ie,ne(t)].map((e,t)=>({team:e,win:t?!o:o,players:e.players.map((e,t)=>({id:e.id,role:t,champion:{name:e.champions[Math.floor(a()*3)][0]},kills:0,deaths:0,assists:0}))}));for(let[e,t]of l.entries()){let n=Math.round(c*(t.win?.95:.6)+a()*6),r=t.players.flatMap(e=>Array(uy[e.role].kill).fill(e));for(let i=0;i<n;i++){let n=r[Math.floor(a()*r.length)];n.kills++,l[1-e].players[Math.floor(a()*5)].deaths++;for(let e of t.players)e!==n&&a()<uy[e.role].assist&&e.assists++}}for(let e of l){e.kills=e.players.reduce((e,t)=>e+t.kills,0),e.deaths=e.players.reduce((e,t)=>e+t.deaths,0);for(let t of e.players){let e=uy[t.role];t.champion.id=ly[t.champion.name],t.cs=Math.round(c*e.cs*(.85+a()*.25)),t.vision=Math.round(c*e.vision*(.7+a()*.6)),t.damage=e.damage*(.7+a()*.4)+t.kills*1.5}let t=e.players.reduce((e,t)=>e+t.damage,0);for(let n of e.players)n.share=n.damage/t,n.kda=(n.kills+n.assists)/Math.max(1,n.deaths),n.participation=(n.kills+n.assists)/Math.max(1,e.kills),n.csPerMinute=n.cs/c,n.visionPerMinute=n.vision/c,Object.assign(n,py(n))}let u=l.flatMap(e=>e.players).sort((e,t)=>t.score-e.score);for(let e of u)e.place=u.findIndex(t=>t.score===e.score)+1;return{id:e,type:i,date:n,time:r,seconds:s,win:o,sides:l,me:l[0].players.find(e=>e.id===re),rival:l[1].team.name}}var hy=[[`signal`,`2026-12-26`,`21:50`,`Скрим`],[`foxes`,`2026-12-24`,`20:05`,`Скрим`],[`tide`,`2026-12-20`,`18:40`,`Турнирная игра`],[`anvil`,`2026-12-20`,`16:15`,`Турнирная игра`],[`thorn`,`2026-12-17`,`21:20`,`Скрим`],[`anvil`,`2026-12-15`,`20:30`,`Скрим`],[`foxes`,`2026-12-13`,`19:10`,`Турнирная игра`],[`signal`,`2026-12-11`,`22:05`,`Скрим`],[`thorn`,`2026-12-08`,`20:45`,`Скрим`],[`tide`,`2026-12-06`,`17:30`,`Турнирная игра`]].map(([e,t,n,r])=>({id:`demo-`+t+e,opponent:e,date:t,time:n,type:r})),gy=500,_y=50;function e2({x:e,y:t,width:n,height:r,index:i,fill:a,dim:o,started:s,still:c}){if(!r)return null;let l=Date.now()-s-i*_y,u=P.jsx(fe,{x:e,y:t,width:n,height:r,radius:[4,4,0,0],fill:a,opacity:o?.3:1});return c||l>=gy?u:P.jsx(he.g,{initial:{scaleY:Math.max(0,l/gy)},animate:{scaleY:1},style:{originY:1},transition:{duration:(gy-Math.max(0,l))/1e3,delay:Math.max(0,-l)/1e3,ease:[0,.7,.5,1]},children:u})}function t2({active:e,payload:t}){let n=e&&t?.[0]?.payload;return n?P.jsxs(`div`,{className:`chart-tip`,children:[P.jsx(`strong`,{children:n.champion}),P.jsxs(`span`,{children:[P.jsx(`i`,{"data-win":n.isWin}),n.isWin?`Победа`:`Поражение`,P.jsx(`b`,{children:n.score})]}),P.jsx(`span`,{children:n.when})]}):null}function n2({games:e}){let t=M.useId().replaceAll(`:`,``),n=me(),[r]=M.useState(()=>Date.now()),[i,a]=M.useState(null),o=Math.round(e.reduce((e,t)=>e+t.score,0)/e.length),s=e.map((e,t)=>({...e,index:t,[e.isWin?`win`:`loss`]:e.score})).toReversed().map((e,t)=>({...e,index:t})),c=e=>t=>P.jsx(e2,{...t,fill:e,started:r,still:n,dim:i!==null&&i!==t.index});return P.jsxs(`figure`,{className:`score-chart`,children:[P.jsxs(`figcaption`,{children:[P.jsx(`h3`,{children:`Оценка по играм`}),P.jsxs(`p`,{children:[`В среднем `,o,` из 100`]}),P.jsxs(`span`,{children:[P.jsx(`i`,{"data-win":`true`}),`Победа`]}),P.jsxs(`span`,{children:[P.jsx(`i`,{"data-win":`false`}),`Поражение`]})]}),P.jsx(`div`,{className:`chart-area`,children:P.jsx(se,{width:`100%`,height:`100%`,children:P.jsxs(pe,{data:s,margin:{top:8,right:0,bottom:0,left:0},barCategoryGap:`28%`,accessibilityLayer:!0,onMouseMove:e=>a(e.isTooltipActive?Number(e.activeTooltipIndex):null),onMouseLeave:()=>a(null),children:[P.jsx(`defs`,{children:P.jsxs(`pattern`,{id:t,width:`5`,height:`5`,patternUnits:`userSpaceOnUse`,patternTransform:`rotate(-45)`,children:[P.jsx(`rect`,{width:`5`,height:`5`,fill:`var(--swatch)`,fillOpacity:`0.22`}),P.jsx(`rect`,{width:`1.5`,height:`5`,fill:`var(--swatch)`})]})}),P.jsx(oe,{vertical:!1,stroke:`var(--line)`,strokeDasharray:`3 3`}),P.jsx(de,{dataKey:`index`,tickFormatter:e=>s[e]?.day,tickLine:!1,axisLine:!1,minTickGap:12}),P.jsx(le,{domain:[0,100],ticks:[0,50,100],width:34,tickLine:!1,axisLine:!1}),P.jsx(ue,{cursor:!1,content:P.jsx(t2,{}),animationDuration:n?0:200}),P.jsx(ce,{dataKey:`win`,name:`Победа`,stackId:`score`,isAnimationActive:!1,shape:c(`var(--swatch)`)}),P.jsx(ce,{dataKey:`loss`,name:`Поражение`,stackId:`score`,isAnimationActive:!1,shape:c(`url(#${t})`)})]})})})]})}var r2=e=>`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/`+e+`.png`,i2=new Intl.NumberFormat(`ru`,{minimumFractionDigits:1,maximumFractionDigits:1}),a2=e=>Math.round(e*100)+`%`,o2=e=>Math.floor(e/60)+`:`+String(e%60).padStart(2,`0`),s2=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`short`,timeZone:`UTC`}),c2=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`numeric`,timeZone:`UTC`}),l2=[`Верх`,`Лес`,`Центр`,`Низ`,`Поддержка`],u2=5;function d2({id:e,name:t}){let[n,r]=M.useState(!1);return n?P.jsx(`span`,{className:`face`,"aria-hidden":`true`,children:t.slice(0,2)}):P.jsx(`img`,{className:`face`,src:r2(e),alt:``,loading:`lazy`,onError:()=>r(!0)})}function f2(){return P.jsxs(uh,{children:[P.jsxs(fh,{className:`rules-button`,children:[P.jsx(te,{"aria-hidden":`true`}),`Как считаем оценку`]}),P.jsx(gh,{children:P.jsxs(eg,{className:`rules`,align:`end`,sideOffset:8,collisionPadding:16,children:[P.jsx(`p`,{children:`Оценка за матч складывается из пяти показателей. Максимум за каждый дают при таких значениях:`}),P.jsx(`table`,{children:P.jsx(`tbody`,{children:fy.map(({name:e,max:t,full:n})=>P.jsxs(`tr`,{children:[P.jsx(`th`,{scope:`row`,children:e}),P.jsx(`td`,{children:n}),P.jsx(`td`,{children:t})]},e))})}),P.jsx(`p`,{children:`Для поддержки фарм не учитываем, поэтому остальные 80 баллов пересчитываем в 100, а порог обзора — 2 в минуту.`}),P.jsx(`p`,{children:`Номер рядом с чемпионом показывает место по оценке среди десяти игроков матча.`})]})})]})}function p2({game:e}){let[t,n]=M.useState(!1),{me:r}=e,i=`match-`+e.id;return P.jsxs(`li`,{className:`match t-acc`,"data-win":e.win,"data-open":t,children:[P.jsxs(`button`,{type:`button`,className:`match-row`,"aria-expanded":t,"aria-controls":i,onClick:()=>n(!t),children:[P.jsxs(`span`,{className:`who`,children:[P.jsx(d2,{...r.champion}),P.jsxs(`span`,{className:`pair`,children:[P.jsx(`strong`,{children:r.champion.name}),P.jsxs(`span`,{title:`Место по оценке среди десяти игроков`,children:[`№`,r.place,` · `,l2[r.role]]})]})]}),P.jsxs(`span`,{className:`pair result`,children:[P.jsx(`strong`,{children:e.win?`Победа`:`Поражение`}),P.jsx(`span`,{children:e.when})]}),P.jsxs(`span`,{className:`pair`,children:[P.jsxs(`strong`,{children:[r.kills,` / `,r.deaths,` / `,r.assists]}),P.jsxs(`span`,{children:[i2.format(r.kda),` KDA`]})]}),P.jsxs(`span`,{className:`pair farm`,children:[P.jsxs(`strong`,{children:[r.cs,` CS`]}),P.jsxs(`span`,{children:[i2.format(r.csPerMinute),` / мин`]})]}),P.jsxs(`span`,{className:`score`,children:[P.jsx(`strong`,{children:r.score}),P.jsx(`arc-progress`,{value:r.score,size:`md`,"aria-hidden":`true`})]}),P.jsx(`span`,{className:`t-acc-chevron`,children:P.jsx(m,{"aria-hidden":`true`})})]}),P.jsx(`div`,{id:i,className:`t-acc-panel`,inert:!t,children:P.jsx(`div`,{className:`t-acc-panel-inner`,children:P.jsxs(`div`,{className:`details`,children:[P.jsxs(`p`,{children:[e.type,` против «`,e.rival,`» · `,o2(e.seconds),` · Участие в убийствах `,a2(r.participation),` · Доля урона `,a2(r.share),` · Обзор `,r.vision]}),P.jsx(`ul`,{children:r.points.map(({name:e,value:t,max:n})=>P.jsxs(`li`,{children:[e,` `,P.jsxs(`strong`,{children:[t,`/`,n]})]},e))})]})})})]})}function m2(){let{state:e,now:t}=ge(),[n,r]=M.useState(!1),i=M.useMemo(()=>function(e,t){return[...ae(e,t).map(({id:e,from:t,to:n,slots:r})=>({id:e+t,opponent:t===ie.id?n:t,date:r[0].slice(0,10),time:r[0].slice(11)+`:00`,type:`Скрим`,hour:r[0]})).sort((e,t)=>t.hour.localeCompare(e.hour)),...hy].map(my)}(e,t).map(e=>{let t=new Date(e.date+`T00:00Z`);return{...e,day:c2.format(t),when:s2.format(t)+`, `+e.time}}),[e,t]);return P.jsxs(`section`,{className:`history`,"aria-labelledby":`history-title`,children:[P.jsxs(`div`,{className:`history-head`,children:[P.jsx(`h2`,{id:`history-title`,children:`Последние игры`}),P.jsx(f2,{})]}),P.jsx(`p`,{className:`history-demo`,children:`Демоданные: скримы и турнирные игры вымышлены.`}),P.jsxs(`div`,{className:`match-head`,"aria-hidden":`true`,children:[P.jsx(`span`,{children:`Чемпион`}),P.jsx(`span`,{children:`Итог`}),P.jsx(`span`,{children:`У / С / П`}),P.jsx(`span`,{children:`Фарм`}),P.jsx(`span`,{children:`Оценка`})]}),P.jsx(`ul`,{className:`matches`,children:(n?i:i.slice(0,u2)).map(e=>P.jsx(p2,{game:e},e.id))}),P.jsxs(`arc-button`,{variant:`ghost`,class:`all-games`,onClick:()=>r(!n),children:[n?`Свернуть`:`Все игры (`+i.length+`)`,P.jsx(m,{slot:`suffix`,"data-up":n||void 0})]}),P.jsx(n2,{games:i.map(e=>({score:e.me.score,isWin:e.win,champion:e.me.champion.name,day:e.day,when:e.when}))})]})}export{m2 as History};