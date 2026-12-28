import{a as e,c as t,n}from"./createLucideIcon-CNS4FAV1.js";import{a as ut}from"./hub-D6M85wtL.js";import{a as i,i as a,n as o,r as s,t as c}from"./dist-CC9vIVRd.js";import{O,f,h,m}from"./bell-Eh6Zadx0.js";import{a as p,s as ee}from"./theme-D3GJbmSr.js";import{a as te,c as ne,i as re,n as ie,o as ae,r as oe,s as se,t as ce}from"./BarChart-ujW92idq.js";import{t as le}from"./proxy-BC1WtmNF.js";import{i as ue}from"./scrims-ui-uZ5Ywicv.js";var u=t(e(),1),d=globalThis,g=d.ShadowRoot&&(d.ShadyCSS===void 0||d.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,_=Symbol(),de=new WeakMap,et=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==_)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(g&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=de.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&de.set(t,e))}return e}toString(){return this.cssText}},tt=e=>new et(typeof e==`string`?e:e+``,void 0,_),v=(e,...t)=>new et(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,_),nt=(e,t)=>{if(g)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),r=d.litNonce;r!==void 0&&t.setAttribute(`nonce`,r),t.textContent=n.cssText,e.appendChild(t)}},rt=g?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return tt(t)})(e):e,{is:it,defineProperty:at,getOwnPropertyDescriptor:ot,getOwnPropertyNames:st,getOwnPropertySymbols:ct,getPrototypeOf:lt}=Object,r=globalThis,dt=r.trustedTypes,en=dt?dt.emptyScript:``,tn=r.reactiveElementPolyfillSupport,y=(e,t)=>e,b={toAttribute(e,t){switch(t){case Boolean:e=e?en:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},nn=(e,t)=>!it(e,t),rn={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:nn};Symbol.metadata??=Symbol(`metadata`),r.litPropertyMetadata??=new WeakMap;var x=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=rn){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&at(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=ot(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??rn}static _$Ei(){if(this.hasOwnProperty(y(`elementProperties`)))return;let e=lt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(y(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(y(`properties`))){let e=this.properties,t=[...st(e),...ct(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(rt(e))}else e!==void 0&&t.push(rt(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return nt(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?b:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?b:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??nn)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};x.elementStyles=[],x.shadowRootOptions={mode:`open`},x[y(`elementProperties`)]=new Map,x[y(`finalized`)]=new Map,tn?.({ReactiveElement:x}),(r.reactiveElementVersions??=[]).push(`2.1.2`);var S=globalThis,an=e=>e,C=S.trustedTypes,on=C?C.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,sn=`$lit$`,w=`lit$${Math.random().toFixed(9).slice(2)}$`,cn=`?`+w,ln=`<${cn}>`,T=document,E=()=>T.createComment(``),D=e=>e===null||typeof e!=`object`&&typeof e!=`function`,l=Array.isArray,k=`[ 	
\f\r]`,A=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,un=/-->/g,dn=/>/g,j=RegExp(`>|${k}(?:([^\\s"'>=/]+)(${k}*=${k}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,`g`),er=/'/g,tr=/"/g,nr=/^(?:script|style|textarea|title)$/i,M=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),N=Symbol.for(`lit-noChange`),P=Symbol.for(`lit-nothing`),rr=new WeakMap,F=T.createTreeWalker(T,129);function ir(e,t){if(!l(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return on===void 0?t:on.createHTML(t)}var ar=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=A;for(let t=0;t<n;t++){let n=e[t],s,c,O=-1,f=0;for(;f<n.length&&(o.lastIndex=f,(c=o.exec(n))!==null);)f=o.lastIndex,o===A?c[1]===`!--`?o=un:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=j):(nr.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=j):o=dn:o===j?c[0]===`>`?(o=i??A,O=-1):c[1]===void 0?O=-2:(O=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?j:c[3]===`"`?tr:er):o===tr||o===er?o=j:o===un||o===dn?o=A:(o=j,i=void 0);let h=o===j&&e[t+1].startsWith(`/>`)?` `:``;a+=o===A?n+ln:O>=0?(r.push(s),n.slice(0,O)+sn+n.slice(O)+w+h):n+w+(O===-2?t:h)}return[ir(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},I=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[O,f]=ar(t,n);if(this.el=e.createElement(O,r),F.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=F.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(sn)){let t=f[o++],n=i.getAttribute(e).split(w),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?sr:r[1]===`?`?cr:r[1]===`@`?lr:z}),i.removeAttribute(e)}else e.startsWith(w)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(nr.test(i.tagName)){let e=i.textContent.split(w),t=e.length-1;if(t>0){i.textContent=C?C.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],E()),F.nextNode(),c.push({type:2,index:++a});i.append(e[t],E())}}}else if(i.nodeType===8){if(i.data===cn)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(w,e+1))!==-1;)c.push({type:7,index:a}),e+=w.length-1}}a++}}static createElement(e,t){let n=T.createElement(`template`);return n.innerHTML=e,n}};function L(e,t,n=e,r){if(t===N)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=D(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=L(e,i._$AS(e,t.values),i,r)),t}var or=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??T).importNode(t,!0);F.currentNode=r;let i=F.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new R(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new ur(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=F.nextNode(),a++)}return F.currentNode=T,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},R=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=P,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=L(this,e,t),D(e)?e===P||e==null||e===``?(this._$AH!==P&&this._$AR(),this._$AH=P):e!==this._$AH&&e!==N&&this._(e):e._$litType$===void 0?e.nodeType===void 0?(e=>l(e)||typeof e?.[Symbol.iterator]==`function`)(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==P&&D(this._$AH)?this._$AA.nextSibling.data=e:this.T(T.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=I.createElement(ir(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new or(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=rr.get(e.strings);return t===void 0&&rr.set(e.strings,t=new I(e)),t}k(t){l(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(E()),this.O(E()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=an(e).nextSibling;an(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},z=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=P,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=P}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=L(this,e,t,0),(a=!D(e)||e!==this._$AH&&e!==N)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=L(this,r[n+o],t,o))===N&&(s=this._$AH[o]),a||=!D(s)||s!==this._$AH[o],s===P?e=P:e!==P&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===P?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},sr=class extends z{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===P?void 0:e}},cr=class extends z{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==P)}},lr=class extends z{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=L(this,e,t,0)??P)===N)return;let n=this._$AH,r=e===P&&n!==P||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==P&&(n===P||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ur=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){L(this,e)}};(0,S.litHtmlPolyfillSupport)?.(I,R),(S.litHtmlVersions??=[]).push(`3.3.3`);var dr=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new R(t.insertBefore(E(),e),e,void 0,n??{})}return i._$AI(e),i},B=globalThis,V=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=dr(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return N}};V._$litElement$=!0,V.finalized=!0,B.litElementHydrateSupport?.({LitElement:V}),(0,B.litElementPolyfillSupport)?.({LitElement:V}),(B.litElementVersions??=[]).push(`4.2.2`);var ei=v`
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
`,H=new WeakMap;function ti(e=typeof document<`u`?document:null){if(!e||typeof e.createElement!=`function`||H.get(e)?.isConnected)return;let t=e.querySelector?.(`[data-arc-defaults]`);if(t){H.set(e,t);return}let n=e.head||e.documentElement;if(n)try{let t=e.createElement(`style`);t.setAttribute(`data-arc-defaults`,``),t.textContent=`@layer arc-defaults {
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
}`;let r=n.querySelector?.(`link[rel~="stylesheet"], style`);r?r.before(t):n.prepend(t),H.set(e,t)}catch{}}globalThis.__arcEnsureDefaults=ti,ti(),v`
  *, *::before, *::after {
    box-sizing: border-box;
  }
`;var ni=v`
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

    ${ei}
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
`,ri=v`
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
`;v`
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
`;var ii=/[\s\u0000-\u001F\u007F-\u009F]+/g,ai={amp:`&`,lt:`<`,gt:`>`,quot:`"`,apos:`'`,colon:`:`,tab:`	`,newline:`
`,nbsp:` `};function oi(e,t={}){if(typeof e!=`string`)return``;let n=e.trim();if(!n)return``;let{allowDataImage:r=!1,allowBlob:i=!1,allowProtocolRelative:a=!0,fragmentOnly:o=!1}=t,s=function(e){return function(e){let t=String(e??``);for(let e=0;e<3;e++){let e=t.replace(/&(?:#[xX]0*([0-9a-fA-F]+)|#0*([0-9]+)|([a-zA-Z]+));?/g,(e,t,n,r)=>{if(t){if(t.length>6)return``;let e=parseInt(t,16);return Number.isFinite(e)&&e>=0&&e<=1114111?String.fromCodePoint(e):``}if(n){if(n.length>7)return``;let e=parseInt(n,10);return Number.isFinite(e)&&e>=0&&e<=1114111?String.fromCodePoint(e):``}if(r){let e=r.toLowerCase();if(Object.hasOwn(ai,e))return ai[e]}return e});if(e===t)break;t=e}return t}(e).replace(ii,``).toLowerCase()}(n);return s?o?s.startsWith(`#`)?n:``:s.startsWith(`#`)?n:/^[/\\]{2}/.test(s)?a?n:``:!/^[a-z][a-z0-9+.-]*:/.test(s)||/^(?:https?|mailto|tel):/.test(s)||i&&s.startsWith(`blob:`)||r&&/^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,/i.test(s)?n:``:``}var U=new WeakSet;function si(e,t,n){let r=e.constructor.elementProperties?.get(t),i=r?.attribute===!1?null:typeof r?.attribute==`string`?r.attribute:t.toLowerCase();if(i&&e.hasAttribute(i)){let t=r?.converter?.fromAttribute??r?.converter;if(typeof t==`function`)return t(e.getAttribute(i),r.type)}return K(e,n)}var ci=new Set([`false`,`0`,`off`]);function W(e=!1,{negative:t=null,attribute:n,reflect:r=!0,derived:i=!1,blockedBy:a,nullable:o=!1}={}){if(o&&(e=e===!1?null:e),e&&!t)throw Error('flag(true) needs a `negative` attribute name — a true default has no presence-based markup for its false state. e.g. flag(true, { negative: "no-dots" })');return{type:Boolean,reflect:r,...n?{attribute:n}:{},converter:{fromAttribute:t=>t===null?e:!ci.has(t.toLowerCase()),toAttribute:e=>e?``:null},arc:{kind:`flag`,default:e,negative:t,derived:i,blockedBy:a,nullable:o}}}function G(e,{default:t=e[0],attribute:n,reflect:r=!0,derived:i=!1}={}){if(!e?.length)throw Error(`oneOf() needs at least one value`);let a=e.every(e=>typeof e==`number`);if(!a&&e.some(e=>typeof e==`number`))throw Error(`oneOf() values must be all strings or all numbers, not a mix`);if(typeof t!=`function`&&!e.includes(t))throw Error(`oneOf() default ${JSON.stringify(t)} is not one of ${e.join(`|`)}`);return{type:a?Number:String,reflect:r,...n?{attribute:n}:{},arc:{kind:`enum`,values:[...e],default:t,derived:i,numeric:a}}}function li({default:e=0,min:t,max:n,step:r,clamp:i=null,int:a=!1,nullable:o=!1,attribute:s,reflect:c=!1}={}){if(o&&e===0&&(e=null),i&&i!==`toRange`)throw Error(`unknown clamp mode ${i}`);if(i&&t===void 0&&n===void 0)throw Error(`clamp: "toRange" needs a min and/or a max to clamp to`);return{type:Number,reflect:c,...s?{attribute:s}:{},converter:{fromAttribute:t=>t===null||t.trim()===``?o?null:typeof e==`function`?void 0:e:Number(t)},arc:{kind:`number`,default:e,min:t,max:n,step:r,clamp:i,int:a,nullable:o}}}function K(e,t){return typeof t.default==`function`?t.default(e):t.default}function ui(e,t){if(t===void 0)return;if(typeof t==`number`)return Number.isFinite(t)?t:void 0;let n=typeof e[t]==`function`?e[t]():e[t];return typeof n==`number`&&Number.isFinite(n)?n:void 0}function di(e){return!!e.blockedBy||typeof e.min==`string`||typeof e.max==`string`}function ea(e,t){let n=e.elementProperties?.get(t);return n?.attribute===!1?null:typeof n?.attribute==`string`?n.attribute:t.toLowerCase()}function q(e){return e!==null&&ci.has(String(e).toLowerCase())}function J(e){let t=[];for(let[n,r]of e.elementProperties??[])r?.arc&&t.push([n,r.arc]);return t}function ta(e,t){for(let n=e;n;n=Object.getPrototypeOf(n)){let e=Object.getOwnPropertyDescriptor(n,t);if(e)return e}return null}var Y=Symbol(`arc.blocked`);function na(e,t){if(e===t)return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}var X=e=>class extends e{static get observedAttributes(){let e=super.observedAttributes,t=[];for(let[,n]of J(this))n.negative&&!e.includes(n.negative)&&t.push(n.negative);return t.length?[...e,...t]:e}constructor(...e){super(...e),function(e){if(!Object.prototype.hasOwnProperty.call(e,Y)){Object.defineProperty(e,Y,{value:!0});for(let[t,n]of J(e)){if(!n.blockedBy)continue;let r=ta(e.prototype,t);if(!r?.set||!r?.get||r.get[Y])continue;let i=e.elementProperties?.get(t),a=i?.reflect===!0?typeof i.attribute==`string`?i.attribute:i.attribute===!1?null:t.toLowerCase():null,o=function(){return r.get.call(this)};o[Y]=!0,Object.defineProperty(e.prototype,t,{configurable:!0,enumerable:r.enumerable,get:o,set(e){let t=K(this,n);this[n.blockedBy]&&e!==t?a&&this.removeAttribute?.(a):r.set.call(this,e)}})}}}(this.constructor);for(let[e,t]of J(this.constructor))this[e]===void 0&&(this[e]=K(this,t));this.addController({hostUpdate:()=>{{let e=this,t=J(this.constructor),n=(t,n)=>{let r=e[t],i=function(e,t,n){if(t.blockedBy&&e[t.blockedBy])return K(e,t);if(t.nullable&&(n==null||n===``))return null;if(t.kind===`flag`)return typeof n==`boolean`?n:K(e,t);if(t.kind===`enum`){let r=t.numeric&&typeof n==`string`&&n.trim()!==``?Number(n):n;return t.values.includes(r)?r:K(e,t)}if(t.kind===`list`)return Array.isArray(n)?t.numeric&&!n.every(e=>typeof e==`number`&&Number.isFinite(e))?function(e){let t=[];for(let n of e)if(typeof n==`number`)Number.isFinite(n)&&t.push(n);else if(typeof n==`string`){let e=n.trim();if(e!==``){let n=Number(e);Number.isFinite(n)&&t.push(n)}}return t}(n):n:K(e,t);if(t.kind===`number`){if(n==null||typeof n==`boolean`||typeof n==`string`&&n.trim()===``)return K(e,t);let r=typeof n==`number`?n:Number(n);if(!Number.isFinite(r))return K(e,t);if(t.int&&(r=Math.trunc(r)),t.clamp===`toRange`){let n=ui(e,t.min),i=ui(e,t.max);n!==void 0&&(r=Math.max(n,r)),i!==void 0&&(r=Math.min(i,r))}return r}return n}(e,n,r);i!==r&&!Number.isNaN(i)&&(e[t]=i)};for(let[e,r]of t)di(r)||n(e,r);for(let[e,r]of t)di(r)&&n(e,r)}},hostUpdated:()=>{for(let[e,t]of J(this.constructor)){if(t.kind!==`flag`)continue;let n=this.constructor.elementProperties?.get(e),r=ea(this.constructor,e);if(n?.reflect!==!1&&r&&this[e]===!1&&this.hasAttribute(r)&&this.removeAttribute(r),!t.negative)continue;let i=this[e]!==t.default,a=this.hasAttribute(t.negative);i?(!a||q(this.getAttribute(t.negative)))&&this.setAttribute(t.negative,``):a&&this.removeAttribute(t.negative)}}})}attributeChangedCallback(e,t,n){for(let[t,r]of J(this.constructor))if(r.negative===e){let e=n!==null&&!q(n)?!r.default:r.default;this[t]===e?n!==null&&q(n)&&this.requestUpdate():this[t]=e;return}if(super.attributeChangedCallback(e,t,n),n!==null&&q(n))for(let[t,n]of J(this.constructor))n.kind===`flag`&&this.constructor.elementProperties?.get(t)?.reflect!==!1&&ea(this.constructor,t)===e&&this[t]===!1&&this.requestUpdate()}connectedCallback(){typeof document<`u`&&this.ownerDocument&&globalThis.__arcEnsureDefaults?.(this.ownerDocument),!this.hasUpdated&&this.shadowRoot!==null&&U.add(this),super.connectedCallback()}shouldUpdate(e){if(U.has(this)){U.delete(this);let e=[];for(let[t,n]of J(this.constructor)){if(n.kind!==`list`)continue;let r=si(this,t,n);na(this[t],r)||(e.push([t,r,this[t]]),this[t]=r)}e.length&&this.updateComplete.then(()=>queueMicrotask(()=>{if(this.isConnected)for(let[t,n,r]of e)this[t]===n&&(this[t]=r)}))}return super.shouldUpdate(e)}},ra=class extends X(V){static properties={variant:G([`primary`,`secondary`,`ghost`]),size:G([`sm`,`md`,`lg`],{default:`md`}),href:{type:String},disabled:W(!1),loading:W(!1),type:G([`button`,`submit`,`reset`],{reflect:!1}),_hasPrefix:{state:!0},_hasSuffix:{state:!0},_slottedAnchor:{state:!0}};static styles=[ni,ri,v`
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
    `];static slotReaders={prefix:`_onPrefixSlotChange`,"":`_onDefaultSlotChange`,suffix:`_onSuffixSlotChange`};constructor(){super(),this.href=``,this._hasPrefix=!1,this._hasSuffix=!1,this._slottedAnchor=!1,this._onHostClickCapture=this._onHostClickCapture.bind(this)}connectedCallback(){super.connectedCallback(),this.addEventListener(`click`,this._onHostClickCapture,!0)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`click`,this._onHostClickCapture,!0)}_onHostClickCapture(e){(this.disabled||this.loading)&&(e.preventDefault(),e.stopImmediatePropagation())}focus(e){if(this._slottedAnchor){let t=(this.shadowRoot?.querySelector(`slot.btn-slot`))?.assignedElements({flatten:!0})[0];if(t&&typeof t.focus==`function`){t.focus(e);return}}let t=this.shadowRoot?.querySelector(`.btn`);t?t.focus(e):super.focus(e)}_handleClick(e){if(e.defaultPrevented||this.disabled||this.loading||this.type!==`submit`&&this.type!==`reset`)return;let t=this.closest(`arc-form, form`);t&&(t.tagName===`FORM`?this.type===`submit`?t.requestSubmit():t.reset():this.type===`submit`?t.submit():t.reset())}_onPrefixSlotChange(e){this._hasPrefix=e.target.assignedNodes({flatten:!0}).length>0}_onSuffixSlotChange(e){this._hasSuffix=e.target.assignedNodes({flatten:!0}).length>0}_onDefaultSlotChange(e){this._slottedAnchor=function(e){let t=e.assignedNodes({flatten:!0}).filter(e=>e.nodeType!==8&&(e.nodeType!==3||e.textContent.trim()!==``));return t.length===1&&t[0].nodeType===1&&t[0].localName===`a`}(e.target)}_renderContent(){return M`
      ${this.loading?M`<span class="btn__spinner" aria-hidden="true"></span>`:``}
      <span class="btn__prefix ${this._hasPrefix?``:`btn__prefix--empty`}">
        <slot name="prefix" @slotchange=${this._onPrefixSlotChange}></slot>
      </span>
      <span class="btn__label"><slot @slotchange=${this._onDefaultSlotChange}></slot></span>
      <span class="btn__suffix ${this._hasSuffix?``:`btn__suffix--empty`}">
        <slot name="suffix" @slotchange=${this._onSuffixSlotChange}></slot>
      </span>
    `}firstUpdated(){{let e=this,t=()=>{if(!e.isConnected)return;let t=e.renderRoot;if(t?.querySelectorAll)for(let e of t.querySelectorAll(`slot`))e.dispatchEvent(new Event(`slotchange`))};queueMicrotask(t),typeof document<`u`&&document.readyState===`loading`&&document.addEventListener(`DOMContentLoaded`,t,{once:!0})}}render(){if(this.href){let e=this.disabled||this.loading,t=oi(this.href);return M`<a class="btn" href=${e||!t?P:t} role=${e||!t?`link`:P} aria-disabled=${e?`true`:P} part="base button">${this._renderContent()}</a>`}return this._slottedAnchor?M`<slot class="btn-slot" @slotchange=${this._onDefaultSlotChange}></slot>`:M`<button class="btn" type=${this.type} ?disabled=${this.disabled||this.loading} aria-busy=${this.loading?`true`:`false`} @click=${this._handleClick} part="base button">${this._renderContent()}</button>`}};customElements.get(`arc-button`)||customElements.define(`arc-button`,ra),ra[Symbol.for(`tagName`)]=`arc-button`;var ia=class extends X(V){static properties={value:li({default:0,min:0,max:100,clamp:`toRange`}),variant:G([`bar`,`spinner`]),size:G([`sm`,`md`,`lg`],{default:`md`}),indeterminate:W(!1),showValue:W(!1,{attribute:`show-value`}),label:{type:String}};static styles=[ni,v`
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
    `];constructor(){super(),this.label=``}render(){let e=this.value,t=this.label||this.showValue&&!this.indeterminate?M`
          <div class="progress__header">
            ${this.label?M`<span class="progress__label" part="label">${this.label}</span>`:M`<span></span>`}
            ${this.showValue&&!this.indeterminate?M`<span class="progress__value" part="value">${e}%</span>`:``}
          </div>
        `:``;if(this.variant===`spinner`){let n=+(2*Math.PI*20).toFixed(2),r=+(n*(1-e/100)).toFixed(2),i=this.indeterminate?P:`stroke-dasharray: ${n}; stroke-dashoffset: ${r}`;return M`
        <div part="base progress">
          ${t}
          <div
            class="progress__spinner"
            role="progressbar"
            aria-valuenow=${this.indeterminate?P:e}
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
      `}return M`
      <div part="base progress">
        ${t}
        <div
          class="progress__track"
          role="progressbar"
          aria-valuenow=${this.indeterminate?P:e}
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
    `}};customElements.get(`arc-progress`)||customElements.define(`arc-progress`,ia),ia[Symbol.for(`tagName`)]=`arc-progress`;var aa={Орн:`Ornn`,Камилла:`Camille`,Гнар:`Gnar`,Вай:`Vi`,Седжуани:`Sejuani`,"Ли Син":`LeeSin`,Ари:`Ahri`,Орианна:`Orianna`,Сильас:`Sylas`,Джинкс:`Jinx`,"Кай’Са":`Kaisa`,Эзреаль:`Ezreal`,Треш:`Thresh`,Наутилус:`Nautilus`,Лулу:`Lulu`,Джакс:`Jax`,Фиора:`Fiora`,"К’Санте":`KSante`,Нидали:`Nidalee`,Элиза:`Elise`,Гвен:`Gwen`,Азир:`Azir`,Виктор:`Viktor`,Эш:`Ashe`,Джин:`Jhin`,Варус:`Varus`,Ракан:`Rakan`,Рэлл:`Rell`,Браум:`Braum`,Сион:`Sion`,Мальфит:`Malphite`,Зак:`Zac`,Амуму:`Amumu`,Галио:`Galio`,Анивия:`Anivia`,Дрейвен:`Draven`,Тристана:`Tristana`,Сивир:`Sivir`,Леона:`Leona`,Алистар:`Alistar`,Рамбл:`Rumble`,Кеннен:`Kennen`,Вьего:`Viego`,Грейвз:`Graves`,Акали:`Akali`,Леблан:`Leblanc`,Зери:`Zeri`,Нами:`Nami`,Карма:`Karma`,Иллаой:`Illaoi`,Дариус:`Darius`,Гарен:`Garen`,Зайра:`Zyra`,Фиддлстикс:`Fiddlesticks`,Лиллия:`Lillia`,Моргана:`Morgana`,Вейгар:`Veigar`,Люкс:`Lux`,Кейтлин:`Caitlyn`,"Мисс Фортуна":`MissFortune`,Сона:`Sona`,Жанна:`Janna`,Гангпланк:`Gangplank`,Диана:`Diana`,Экко:`Ekko`,Физз:`Fizz`,Талия:`Taliyah`,"Твистед Фэйт":`TwistedFate`,Афелий:`Aphelios`,Люциан:`Lucian`,Пайк:`Pyke`},Z=[{cs:7.4,kill:3,assist:.42,damage:22,vision:.8},{cs:5.6,kill:3,assist:.58,damage:17,vision:1},{cs:7.8,kill:4,assist:.45,damage:26,vision:.8},{cs:8.3,kill:5,assist:.4,damage:28,vision:.7},{cs:1.1,kill:1,assist:.72,damage:7,vision:2}],oa=4,sa=[{name:`KDA`,max:30,limit:5,full:`5`,of:e=>e.kda},{name:`Участие в убийствах`,max:25,limit:.75,full:`75%`,of:e=>e.participation},{name:`Фарм`,max:20,limit:9,full:`9 CS/мин`,of:e=>e.csPerMinute,skip:oa},{name:`Доля урона`,max:15,limit:.32,full:`32%`,of:e=>e.share},{name:`Обзор`,max:10,limit:1,full:`1 в минуту`,of:e=>e.visionPerMinute,supportLimit:2}];function ca(e){let t=sa.filter(t=>t.skip!==e.role).map(({name:t,max:n,limit:r,supportLimit:i,of:a})=>({name:t,max:n,value:Math.round(n*Math.min(1,a(e)/(e.role===oa&&i||r)))})),n=e=>t.reduce((t,n)=>t+n[e],0);return{points:t,score:Math.round(n(`value`)/n(`max`)*100)}}function la({id:e,opponent:t,date:n,time:r,type:i}){let a=function(e){let t=[...e].reduce((e,t)=>Math.imul(e^t.codePointAt(0),16777619),0x811c9dc5);return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}(e),o=a()<.55,s=Math.round(1200+a()*1100),c=s/60,m=[h,O(t)].map((e,t)=>({team:e,win:t?!o:o,players:e.players.map((e,t)=>({id:e.id,role:t,champion:{name:e.champions[Math.floor(a()*3)][0]},kills:0,deaths:0,assists:0}))}));for(let[e,t]of m.entries()){let n=Math.round(c*(t.win?.95:.6)+a()*6),r=t.players.flatMap(e=>Array(Z[e.role].kill).fill(e));for(let i=0;i<n;i++){let n=r[Math.floor(a()*r.length)];n.kills++,m[1-e].players[Math.floor(a()*5)].deaths++;for(let e of t.players)e!==n&&a()<Z[e.role].assist&&e.assists++}}for(let e of m){e.kills=e.players.reduce((e,t)=>e+t.kills,0),e.deaths=e.players.reduce((e,t)=>e+t.deaths,0);for(let t of e.players){let e=Z[t.role];t.champion.id=aa[t.champion.name],t.cs=Math.round(c*e.cs*(.85+a()*.25)),t.vision=Math.round(c*e.vision*(.7+a()*.6)),t.damage=e.damage*(.7+a()*.4)+t.kills*1.5}let t=e.players.reduce((e,t)=>e+t.damage,0);for(let n of e.players)n.share=n.damage/t,n.kda=(n.kills+n.assists)/Math.max(1,n.deaths),n.participation=(n.kills+n.assists)/Math.max(1,e.kills),n.csPerMinute=n.cs/c,n.visionPerMinute=n.vision/c,Object.assign(n,ca(n))}let p=m.flatMap(e=>e.players).sort((e,t)=>t.score-e.score);for(let e of p)e.place=p.findIndex(t=>t.score===e.score)+1;return{id:e,type:i,date:n,time:r,seconds:s,win:o,sides:m,me:m[0].players.find(e=>e.id===f),rival:m[1].team.name}}var ua=[[`signal`,`2026-12-26`,`21:50`,`Скрим`],[`foxes`,`2026-12-24`,`20:05`,`Скрим`],[`tide`,`2026-12-20`,`18:40`,`Турнирная игра`],[`anvil`,`2026-12-20`,`16:15`,`Турнирная игра`],[`thorn`,`2026-12-17`,`21:20`,`Скрим`],[`anvil`,`2026-12-15`,`20:30`,`Скрим`],[`foxes`,`2026-12-13`,`19:10`,`Турнирная игра`],[`signal`,`2026-12-11`,`22:05`,`Скрим`],[`thorn`,`2026-12-08`,`20:45`,`Скрим`],[`tide`,`2026-12-06`,`17:30`,`Турнирная игра`]].map(([e,t,n,r])=>({id:`demo-`+t+e,opponent:e,date:t,time:n,type:r})),Q=n(),$=500,da=50;function eo({x:e,y:t,width:n,height:r,index:i,fill:a,dim:o,started:s,still:c}){if(!r)return null;let O=Date.now()-s-i*da,f=Q.jsx(se,{x:e,y:t,width:n,height:r,radius:[4,4,0,0],fill:a,opacity:o?.3:1});return c||O>=$?f:Q.jsx(le.g,{initial:{scaleY:Math.max(0,O/$)},animate:{scaleY:1},style:{originY:1},transition:{duration:($-Math.max(0,O))/1e3,delay:Math.max(0,-O)/1e3,ease:[0,.7,.5,1]},children:f})}function to({active:e,payload:t}){let n=e&&t?.[0]?.payload;return n?Q.jsxs(`div`,{className:`chart-tip`,children:[Q.jsx(`strong`,{children:n.champion}),Q.jsxs(`span`,{children:[Q.jsx(`i`,{"data-win":n.isWin}),n.isWin?`Победа`:`Поражение`,Q.jsx(`b`,{children:n.score})]}),Q.jsx(`span`,{children:n.when})]}):null}function no({games:e}){let t=u.useId().replaceAll(`:`,``),n=u.useSyncExternalStore(ee,p),[r]=u.useState(()=>Date.now()),[i,a]=u.useState(null),o=Math.round(e.reduce((e,t)=>e+t.score,0)/e.length),s=e.map((e,t)=>({...e,index:t,[e.isWin?`win`:`loss`]:e.score})).toReversed().map((e,t)=>({...e,index:t})),c=e=>t=>Q.jsx(eo,{...t,fill:e,started:r,still:n,dim:i!==null&&i!==t.index});return Q.jsxs(`figure`,{className:`score-chart`,children:[Q.jsxs(`figcaption`,{children:[Q.jsx(`h3`,{children:`Оценка по играм`}),Q.jsxs(`p`,{children:[`В среднем `,o,` из 100`]}),Q.jsxs(`span`,{children:[Q.jsx(`i`,{"data-win":`true`}),`Победа`]}),Q.jsxs(`span`,{children:[Q.jsx(`i`,{"data-win":`false`}),`Поражение`]})]}),Q.jsx(`div`,{className:`chart-area`,children:Q.jsx(ne,{width:`100%`,height:`100%`,children:Q.jsxs(ce,{data:s,margin:{top:8,right:0,bottom:0,left:0},barCategoryGap:`28%`,accessibilityLayer:!0,onMouseMove:e=>a(e.isTooltipActive?Number(e.activeTooltipIndex):null),onMouseLeave:()=>a(null),children:[Q.jsx(`defs`,{children:Q.jsxs(`pattern`,{id:t,width:`5`,height:`5`,patternUnits:`userSpaceOnUse`,patternTransform:`rotate(-45)`,children:[Q.jsx(`rect`,{width:`5`,height:`5`,fill:`var(--swatch)`,fillOpacity:`0.22`}),Q.jsx(`rect`,{width:`1.5`,height:`5`,fill:`var(--swatch)`})]})}),Q.jsx(te,{vertical:!1,stroke:`var(--line)`,strokeDasharray:`3 3`}),Q.jsx(oe,{dataKey:`index`,tickFormatter:e=>s[e]?.day,tickLine:!1,axisLine:!1,minTickGap:12}),Q.jsx(ie,{domain:[0,100],ticks:[0,50,100],width:34,tickLine:!1,axisLine:!1}),Q.jsx(ae,{cursor:!1,content:Q.jsx(to,{}),animationDuration:n?0:200}),Q.jsx(re,{dataKey:`win`,name:`Победа`,stackId:`score`,isAnimationActive:!1,shape:c(`var(--swatch)`)}),Q.jsx(re,{dataKey:`loss`,name:`Поражение`,stackId:`score`,isAnimationActive:!1,shape:c(`url(#${t})`)})]})})})]})}var ro=e=>`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/champion/`+e+`.png`,io=new Intl.NumberFormat(`ru`,{minimumFractionDigits:1,maximumFractionDigits:1}),ao=e=>Math.round(e*100)+`%`,oo=e=>Math.floor(e/60)+`:`+String(e%60).padStart(2,`0`),so=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`short`,timeZone:`UTC`}),co=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`numeric`,timeZone:`UTC`}),lo=[`Верх`,`Лес`,`Центр`,`Низ`,`Поддержка`],uo=5;function es({id:e,name:t}){let[n,r]=u.useState(!1);return n?Q.jsx(`span`,{className:`face`,"aria-hidden":`true`,children:t.slice(0,2)}):Q.jsx(`img`,{className:`face`,src:ro(e),alt:``,loading:`lazy`,onError:()=>r(!0)})}function ts(){return Q.jsxs(c,{children:[Q.jsxs(a,{className:`rules-button`,children:[Q.jsx(i,{"aria-hidden":`true`}),`Как считаем оценку`]}),Q.jsx(s,{children:Q.jsxs(o,{className:`rules`,align:`end`,sideOffset:8,collisionPadding:16,children:[Q.jsx(`p`,{children:`Оценка за матч складывается из пяти показателей. Максимум за каждый дают при таких значениях:`}),Q.jsx(`table`,{children:Q.jsx(`tbody`,{children:sa.map(({name:e,max:t,full:n})=>Q.jsxs(`tr`,{children:[Q.jsx(`th`,{scope:`row`,children:e}),Q.jsx(`td`,{children:n}),Q.jsx(`td`,{children:t})]},e))})}),Q.jsx(`p`,{children:`Для поддержки фарм не учитываем, поэтому остальные 80 баллов пересчитываем в 100, а порог обзора — 2 в минуту.`}),Q.jsx(`p`,{children:`Номер рядом с чемпионом показывает место по оценке среди десяти игроков матча.`})]})})]})}function ns({game:e}){let[t,n]=u.useState(!1),{me:r}=e,i=`match-`+e.id;return Q.jsxs(`li`,{className:`match t-acc`,"data-win":e.win,"data-open":t,children:[Q.jsxs(`button`,{type:`button`,className:`match-row`,"aria-expanded":t,"aria-controls":i,onClick:()=>n(!t),children:[Q.jsxs(`span`,{className:`who`,children:[Q.jsx(es,{...r.champion}),Q.jsxs(`span`,{className:`pair`,children:[Q.jsx(`strong`,{children:r.champion.name}),Q.jsxs(`span`,{title:`Место по оценке среди десяти игроков`,children:[`№`,r.place,` · `,lo[r.role]]})]})]}),Q.jsxs(`span`,{className:`pair result`,children:[Q.jsx(`strong`,{children:e.win?`Победа`:`Поражение`}),Q.jsx(`span`,{children:e.when})]}),Q.jsxs(`span`,{className:`pair`,children:[Q.jsxs(`strong`,{children:[r.kills,` / `,r.deaths,` / `,r.assists]}),Q.jsxs(`span`,{children:[io.format(r.kda),` KDA`]})]}),Q.jsxs(`span`,{className:`pair farm`,children:[Q.jsxs(`strong`,{children:[r.cs,` CS`]}),Q.jsxs(`span`,{children:[io.format(r.csPerMinute),` / мин`]})]}),Q.jsxs(`span`,{className:`score`,children:[Q.jsx(`strong`,{children:r.score}),Q.jsx(`arc-progress`,{value:r.score,size:`md`,"aria-hidden":`true`})]}),Q.jsx(`span`,{className:`t-acc-chevron`,children:Q.jsx(ut,{"aria-hidden":`true`})})]}),Q.jsx(`div`,{id:i,className:`t-acc-panel`,inert:!t,children:Q.jsx(`div`,{className:`t-acc-panel-inner`,children:Q.jsxs(`div`,{className:`details`,children:[Q.jsxs(`p`,{children:[e.type,` против «`,e.rival,`» · `,oo(e.seconds),` · Участие в убийствах `,ao(r.participation),` · Доля урона `,ao(r.share),` · Обзор `,r.vision]}),Q.jsx(`ul`,{children:r.points.map(({name:e,value:t,max:n})=>Q.jsxs(`li`,{children:[e,` `,Q.jsxs(`strong`,{children:[t,`/`,n]})]},e))})]})})})]})}function rs(){let{state:e,now:t}=ue(),[n,r]=u.useState(!1),i=u.useMemo(()=>function(e,t){return[...m(e,t).map(({id:e,from:t,to:n,slots:r})=>({id:e+t,opponent:t===h.id?n:t,date:r[0].slice(0,10),time:r[0].slice(11)+`:00`,type:`Скрим`,hour:r[0]})).sort((e,t)=>t.hour.localeCompare(e.hour)),...ua].map(la)}(e,t).map(e=>{let t=new Date(e.date+`T00:00Z`);return{...e,day:co.format(t),when:so.format(t)+`, `+e.time}}),[e,t]);return Q.jsxs(`section`,{className:`history`,"aria-labelledby":`history-title`,children:[Q.jsxs(`div`,{className:`history-head`,children:[Q.jsx(`h2`,{id:`history-title`,children:`Последние игры`}),Q.jsx(ts,{})]}),Q.jsx(`p`,{className:`history-demo`,children:`Демоданные: скримы и турнирные игры вымышлены.`}),Q.jsxs(`div`,{className:`match-head`,"aria-hidden":`true`,children:[Q.jsx(`span`,{children:`Чемпион`}),Q.jsx(`span`,{children:`Итог`}),Q.jsx(`span`,{children:`У / С / П`}),Q.jsx(`span`,{children:`Фарм`}),Q.jsx(`span`,{children:`Оценка`})]}),Q.jsx(`ul`,{className:`matches`,children:(n?i:i.slice(0,uo)).map(e=>Q.jsx(ns,{game:e},e.id))}),Q.jsxs(`arc-button`,{variant:`ghost`,class:`all-games`,onClick:()=>r(!n),children:[n?`Свернуть`:`Все игры (`+i.length+`)`,Q.jsx(ut,{slot:`suffix`,"data-up":n||void 0})]}),Q.jsx(no,{games:i.map(e=>({score:e.me.score,isWin:e.win,champion:e.me.champion.name,day:e.day,when:e.when}))})]})}export{rs as History};