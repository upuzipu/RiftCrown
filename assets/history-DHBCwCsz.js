import{a as e,c as t,n}from"./createLucideIcon-DCuvLJiM.js";import{o as a}from"./hub-D9EOURNt.js";import{t as i}from"./info-aDf2eh8M.js";import{t as r}from"./swords-t639klrg.js";import{t as o}from"./trophy-C3fXEbJu.js";import{t as s}from"./user-round-C6hNVPvh.js";import{i as c,n as l,r as u,t as d}from"./dist-DVIRWG4d.js";import{i as ee,n as te,r as ne}from"./matches-BOiaIJI8.js";import{i as re}from"./scrims-ui-Eun2_t4g.js";var f=t(e(),1),p=globalThis,m=p.ShadowRoot&&(p.ShadyCSS===void 0||p.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,h=Symbol(),ie=new WeakMap,ae=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==h)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(m&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=ie.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&ie.set(t,e))}return e}toString(){return this.cssText}},oe=e=>new ae(typeof e==`string`?e:e+``,void 0,h),g=(e,...t)=>new ae(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,h),se=(e,t)=>{if(m)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),r=p.litNonce;r!==void 0&&t.setAttribute(`nonce`,r),t.textContent=n.cssText,e.appendChild(t)}},ce=m?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return oe(t)})(e):e,{is:le,defineProperty:ue,getOwnPropertyDescriptor:de,getOwnPropertyNames:et,getOwnPropertySymbols:tt,getPrototypeOf:nt}=Object,_=globalThis,rt=_.trustedTypes,it=rt?rt.emptyScript:``,at=_.reactiveElementPolyfillSupport,v=(e,t)=>e,y={toAttribute(e,t){switch(t){case Boolean:e=e?it:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ot=(e,t)=>!le(e,t),st={attribute:!0,type:String,converter:y,reflect:!1,useDefault:!1,hasChanged:ot};Symbol.metadata??=Symbol(`metadata`),_.litPropertyMetadata??=new WeakMap;var b=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=st){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&ue(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=de(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??st}static _$Ei(){if(this.hasOwnProperty(v(`elementProperties`)))return;let e=nt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(v(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(v(`properties`))){let e=this.properties,t=[...et(e),...tt(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(ce(e))}else e!==void 0&&t.push(ce(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return se(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?y:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?y:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??ot)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};b.elementStyles=[],b.shadowRootOptions={mode:`open`},b[v(`elementProperties`)]=new Map,b[v(`finalized`)]=new Map,at?.({ReactiveElement:b}),(_.reactiveElementVersions??=[]).push(`2.1.2`);var x=globalThis,ct=e=>e,S=x.trustedTypes,lt=S?S.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,ut=`$lit$`,C=`lit$${Math.random().toFixed(9).slice(2)}$`,dt=`?`+C,en=`<${dt}>`,w=document,T=()=>w.createComment(``),E=e=>e===null||typeof e!=`object`&&typeof e!=`function`,D=Array.isArray,O=`[ 	
\f\r]`,k=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,tn=/-->/g,nn=/>/g,A=RegExp(`>|${O}(?:([^\\s"'>=/]+)(${O}*=${O}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,`g`),rn=/'/g,an=/"/g,on=/^(?:script|style|textarea|title)$/i,j=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),M=Symbol.for(`lit-noChange`),N=Symbol.for(`lit-nothing`),sn=new WeakMap,P=w.createTreeWalker(w,129);function cn(e,t){if(!D(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return lt===void 0?t:lt.createHTML(t)}var ln=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=k;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,(c=o.exec(n))!==null);)u=o.lastIndex,o===k?c[1]===`!--`?o=tn:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=A):(on.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=A):o=nn:o===A?c[0]===`>`?(o=i??k,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?A:c[3]===`"`?an:rn):o===an||o===rn?o=A:o===tn||o===nn?o=k:(o=A,i=void 0);let d=o===A&&e[t+1].startsWith(`/>`)?` `:``;a+=o===k?n+en:l>=0?(r.push(s),n.slice(0,l)+ut+n.slice(l)+C+d):n+C+(l===-2?t:d)}return[cn(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},F=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=ln(t,n);if(this.el=e.createElement(l,r),P.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=P.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(ut)){let t=u[o++],n=i.getAttribute(e).split(C),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?dn:r[1]===`?`?er:r[1]===`@`?tr:R}),i.removeAttribute(e)}else e.startsWith(C)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(on.test(i.tagName)){let e=i.textContent.split(C),t=e.length-1;if(t>0){i.textContent=S?S.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],T()),P.nextNode(),c.push({type:2,index:++a});i.append(e[t],T())}}}else if(i.nodeType===8){if(i.data===dt)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(C,e+1))!==-1;)c.push({type:7,index:a}),e+=C.length-1}}a++}}static createElement(e,t){let n=w.createElement(`template`);return n.innerHTML=e,n}};function I(e,t,n=e,r){if(t===M)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=E(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=I(e,i._$AS(e,t.values),i,r)),t}var un=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??w).importNode(t,!0);P.currentNode=r;let i=P.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new L(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new nr(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=P.nextNode(),a++)}return P.currentNode=w,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},L=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=N,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=I(this,e,t),E(e)?e===N||e==null||e===``?(this._$AH!==N&&this._$AR(),this._$AH=N):e!==this._$AH&&e!==M&&this._(e):e._$litType$===void 0?e.nodeType===void 0?(e=>D(e)||typeof e?.[Symbol.iterator]==`function`)(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==N&&E(this._$AH)?this._$AA.nextSibling.data=e:this.T(w.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=F.createElement(cn(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new un(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=sn.get(e.strings);return t===void 0&&sn.set(e.strings,t=new F(e)),t}k(t){D(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(T()),this.O(T()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ct(e).nextSibling;ct(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},R=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=N,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=N}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=I(this,e,t,0),(a=!E(e)||e!==this._$AH&&e!==M)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=I(this,r[n+o],t,o))===M&&(s=this._$AH[o]),a||=!E(s)||s!==this._$AH[o],s===N?e=N:e!==N&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===N?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},dn=class extends R{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===N?void 0:e}},er=class extends R{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==N)}},tr=class extends R{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=I(this,e,t,0)??N)===M)return;let n=this._$AH,r=e===N&&n!==N||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==N&&(n===N||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},nr=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){I(this,e)}};(0,x.litHtmlPolyfillSupport)?.(F,L),(x.litHtmlVersions??=[]).push(`3.3.3`);var rr=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new L(t.insertBefore(T(),e),e,void 0,n??{})}return i._$AI(e),i},z=globalThis,B=class extends b{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=rr(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return M}};B._$litElement$=!0,B.finalized=!0,z.litElementHydrateSupport?.({LitElement:B}),(0,z.litElementPolyfillSupport)?.({LitElement:B}),(z.litElementVersions??=[]).push(`4.2.2`);var ir=g`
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
`,V=new WeakMap;function ar(e=typeof document<`u`?document:null){if(!e||typeof e.createElement!=`function`||V.get(e)?.isConnected)return;let t=e.querySelector?.(`[data-arc-defaults]`);if(t){V.set(e,t);return}let n=e.head||e.documentElement;if(n)try{let t=e.createElement(`style`);t.setAttribute(`data-arc-defaults`,``),t.textContent=`@layer arc-defaults {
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
}`;let r=n.querySelector?.(`link[rel~="stylesheet"], style`);r?r.before(t):n.prepend(t),V.set(e,t)}catch{}}globalThis.__arcEnsureDefaults=ar,ar(),g`
  *, *::before, *::after {
    box-sizing: border-box;
  }
`;var or=g`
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

    ${ir}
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
`,sr=g`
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
`;g`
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
`;var cr=/[\s\u0000-\u001F\u007F-\u009F]+/g,lr={amp:`&`,lt:`<`,gt:`>`,quot:`"`,apos:`'`,colon:`:`,tab:`	`,newline:`
`,nbsp:` `};function ur(e,t={}){if(typeof e!=`string`)return``;let n=e.trim();if(!n)return``;let{allowDataImage:r=!1,allowBlob:i=!1,allowProtocolRelative:a=!0,fragmentOnly:o=!1}=t,s=function(e){return function(e){let t=String(e??``);for(let e=0;e<3;e++){let e=t.replace(/&(?:#[xX]0*([0-9a-fA-F]+)|#0*([0-9]+)|([a-zA-Z]+));?/g,(e,t,n,r)=>{if(t){if(t.length>6)return``;let e=parseInt(t,16);return Number.isFinite(e)&&e>=0&&e<=1114111?String.fromCodePoint(e):``}if(n){if(n.length>7)return``;let e=parseInt(n,10);return Number.isFinite(e)&&e>=0&&e<=1114111?String.fromCodePoint(e):``}if(r){let e=r.toLowerCase();if(Object.hasOwn(lr,e))return lr[e]}return e});if(e===t)break;t=e}return t}(e).replace(cr,``).toLowerCase()}(n);return s?o?s.startsWith(`#`)?n:``:s.startsWith(`#`)?n:/^[/\\]{2}/.test(s)?a?n:``:!/^[a-z][a-z0-9+.-]*:/.test(s)||/^(?:https?|mailto|tel):/.test(s)||i&&s.startsWith(`blob:`)||r&&/^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,/i.test(s)?n:``:``}var H=new WeakSet;function dr(e,t,n){let r=e.constructor.elementProperties?.get(t),i=r?.attribute===!1?null:typeof r?.attribute==`string`?r.attribute:t.toLowerCase();if(i&&e.hasAttribute(i)){let t=r?.converter?.fromAttribute??r?.converter;if(typeof t==`function`)return t(e.getAttribute(i),r.type)}return G(e,n)}var ei=new Set([`false`,`0`,`off`]);function U(e=!1,{negative:t=null,attribute:n,reflect:r=!0,derived:i=!1,blockedBy:a,nullable:o=!1}={}){if(o&&(e=e===!1?null:e),e&&!t)throw Error('flag(true) needs a `negative` attribute name — a true default has no presence-based markup for its false state. e.g. flag(true, { negative: "no-dots" })');return{type:Boolean,reflect:r,...n?{attribute:n}:{},converter:{fromAttribute:t=>t===null?e:!ei.has(t.toLowerCase()),toAttribute:e=>e?``:null},arc:{kind:`flag`,default:e,negative:t,derived:i,blockedBy:a,nullable:o}}}function W(e,{default:t=e[0],attribute:n,reflect:r=!0,derived:i=!1}={}){if(!e?.length)throw Error(`oneOf() needs at least one value`);let a=e.every(e=>typeof e==`number`);if(!a&&e.some(e=>typeof e==`number`))throw Error(`oneOf() values must be all strings or all numbers, not a mix`);if(typeof t!=`function`&&!e.includes(t))throw Error(`oneOf() default ${JSON.stringify(t)} is not one of ${e.join(`|`)}`);return{type:a?Number:String,reflect:r,...n?{attribute:n}:{},arc:{kind:`enum`,values:[...e],default:t,derived:i,numeric:a}}}function ti({default:e=0,min:t,max:n,step:r,clamp:i=null,int:a=!1,nullable:o=!1,attribute:s,reflect:c=!1}={}){if(o&&e===0&&(e=null),i&&i!==`toRange`)throw Error(`unknown clamp mode ${i}`);if(i&&t===void 0&&n===void 0)throw Error(`clamp: "toRange" needs a min and/or a max to clamp to`);return{type:Number,reflect:c,...s?{attribute:s}:{},converter:{fromAttribute:t=>t===null||t.trim()===``?o?null:typeof e==`function`?void 0:e:Number(t)},arc:{kind:`number`,default:e,min:t,max:n,step:r,clamp:i,int:a,nullable:o}}}function G(e,t){return typeof t.default==`function`?t.default(e):t.default}function ni(e,t){if(t===void 0)return;if(typeof t==`number`)return Number.isFinite(t)?t:void 0;let n=typeof e[t]==`function`?e[t]():e[t];return typeof n==`number`&&Number.isFinite(n)?n:void 0}function ri(e){return!!e.blockedBy||typeof e.min==`string`||typeof e.max==`string`}function ii(e,t){let n=e.elementProperties?.get(t);return n?.attribute===!1?null:typeof n?.attribute==`string`?n.attribute:t.toLowerCase()}function K(e){return e!==null&&ei.has(String(e).toLowerCase())}function q(e){let t=[];for(let[n,r]of e.elementProperties??[])r?.arc&&t.push([n,r.arc]);return t}function ai(e,t){for(let n=e;n;n=Object.getPrototypeOf(n)){let e=Object.getOwnPropertyDescriptor(n,t);if(e)return e}return null}var J=Symbol(`arc.blocked`);function oi(e,t){if(e===t)return!0;try{return JSON.stringify(e)===JSON.stringify(t)}catch{return!1}}var si=e=>class extends e{static get observedAttributes(){let e=super.observedAttributes,t=[];for(let[,n]of q(this))n.negative&&!e.includes(n.negative)&&t.push(n.negative);return t.length?[...e,...t]:e}constructor(...e){super(...e),function(e){if(!Object.prototype.hasOwnProperty.call(e,J)){Object.defineProperty(e,J,{value:!0});for(let[t,n]of q(e)){if(!n.blockedBy)continue;let r=ai(e.prototype,t);if(!r?.set||!r?.get||r.get[J])continue;let i=e.elementProperties?.get(t),a=i?.reflect===!0?typeof i.attribute==`string`?i.attribute:i.attribute===!1?null:t.toLowerCase():null,o=function(){return r.get.call(this)};o[J]=!0,Object.defineProperty(e.prototype,t,{configurable:!0,enumerable:r.enumerable,get:o,set(e){let t=G(this,n);this[n.blockedBy]&&e!==t?a&&this.removeAttribute?.(a):r.set.call(this,e)}})}}}(this.constructor);for(let[e,t]of q(this.constructor))this[e]===void 0&&(this[e]=G(this,t));this.addController({hostUpdate:()=>{{let e=this,t=q(this.constructor),n=(t,n)=>{let r=e[t],i=function(e,t,n){if(t.blockedBy&&e[t.blockedBy])return G(e,t);if(t.nullable&&(n==null||n===``))return null;if(t.kind===`flag`)return typeof n==`boolean`?n:G(e,t);if(t.kind===`enum`){let r=t.numeric&&typeof n==`string`&&n.trim()!==``?Number(n):n;return t.values.includes(r)?r:G(e,t)}if(t.kind===`list`)return Array.isArray(n)?t.numeric&&!n.every(e=>typeof e==`number`&&Number.isFinite(e))?function(e){let t=[];for(let n of e)if(typeof n==`number`)Number.isFinite(n)&&t.push(n);else if(typeof n==`string`){let e=n.trim();if(e!==``){let n=Number(e);Number.isFinite(n)&&t.push(n)}}return t}(n):n:G(e,t);if(t.kind===`number`){if(n==null||typeof n==`boolean`||typeof n==`string`&&n.trim()===``)return G(e,t);let r=typeof n==`number`?n:Number(n);if(!Number.isFinite(r))return G(e,t);if(t.int&&(r=Math.trunc(r)),t.clamp===`toRange`){let n=ni(e,t.min),i=ni(e,t.max);n!==void 0&&(r=Math.max(n,r)),i!==void 0&&(r=Math.min(i,r))}return r}return n}(e,n,r);i!==r&&!Number.isNaN(i)&&(e[t]=i)};for(let[e,r]of t)ri(r)||n(e,r);for(let[e,r]of t)ri(r)&&n(e,r)}},hostUpdated:()=>{for(let[e,t]of q(this.constructor)){if(t.kind!==`flag`)continue;let n=this.constructor.elementProperties?.get(e),r=ii(this.constructor,e);if(n?.reflect!==!1&&r&&this[e]===!1&&this.hasAttribute(r)&&this.removeAttribute(r),!t.negative)continue;let i=this[e]!==t.default,a=this.hasAttribute(t.negative);i?(!a||K(this.getAttribute(t.negative)))&&this.setAttribute(t.negative,``):a&&this.removeAttribute(t.negative)}}})}attributeChangedCallback(e,t,n){for(let[t,r]of q(this.constructor))if(r.negative===e){let e=n!==null&&!K(n)?!r.default:r.default;this[t]===e?n!==null&&K(n)&&this.requestUpdate():this[t]=e;return}if(super.attributeChangedCallback(e,t,n),n!==null&&K(n))for(let[t,n]of q(this.constructor))n.kind===`flag`&&this.constructor.elementProperties?.get(t)?.reflect!==!1&&ii(this.constructor,t)===e&&this[t]===!1&&this.requestUpdate()}connectedCallback(){typeof document<`u`&&this.ownerDocument&&globalThis.__arcEnsureDefaults?.(this.ownerDocument),!this.hasUpdated&&this.shadowRoot!==null&&H.add(this),super.connectedCallback()}shouldUpdate(e){if(H.has(this)){H.delete(this);let e=[];for(let[t,n]of q(this.constructor)){if(n.kind!==`list`)continue;let r=dr(this,t,n);oi(this[t],r)||(e.push([t,r,this[t]]),this[t]=r)}e.length&&this.updateComplete.then(()=>queueMicrotask(()=>{if(this.isConnected)for(let[t,n,r]of e)this[t]===n&&(this[t]=r)}))}return super.shouldUpdate(e)}},ci=class extends si(B){static properties={variant:W([`primary`,`secondary`,`ghost`]),size:W([`sm`,`md`,`lg`],{default:`md`}),href:{type:String},disabled:U(!1),loading:U(!1),type:W([`button`,`submit`,`reset`],{reflect:!1}),_hasPrefix:{state:!0},_hasSuffix:{state:!0},_slottedAnchor:{state:!0}};static styles=[or,sr,g`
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
    `];static slotReaders={prefix:`_onPrefixSlotChange`,"":`_onDefaultSlotChange`,suffix:`_onSuffixSlotChange`};constructor(){super(),this.href=``,this._hasPrefix=!1,this._hasSuffix=!1,this._slottedAnchor=!1,this._onHostClickCapture=this._onHostClickCapture.bind(this)}connectedCallback(){super.connectedCallback(),this.addEventListener(`click`,this._onHostClickCapture,!0)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`click`,this._onHostClickCapture,!0)}_onHostClickCapture(e){(this.disabled||this.loading)&&(e.preventDefault(),e.stopImmediatePropagation())}focus(e){if(this._slottedAnchor){let t=(this.shadowRoot?.querySelector(`slot.btn-slot`))?.assignedElements({flatten:!0})[0];if(t&&typeof t.focus==`function`){t.focus(e);return}}let t=this.shadowRoot?.querySelector(`.btn`);t?t.focus(e):super.focus(e)}_handleClick(e){if(e.defaultPrevented||this.disabled||this.loading||this.type!==`submit`&&this.type!==`reset`)return;let t=this.closest(`arc-form, form`);t&&(t.tagName===`FORM`?this.type===`submit`?t.requestSubmit():t.reset():this.type===`submit`?t.submit():t.reset())}_onPrefixSlotChange(e){this._hasPrefix=e.target.assignedNodes({flatten:!0}).length>0}_onSuffixSlotChange(e){this._hasSuffix=e.target.assignedNodes({flatten:!0}).length>0}_onDefaultSlotChange(e){this._slottedAnchor=function(e){let t=e.assignedNodes({flatten:!0}).filter(e=>e.nodeType!==8&&(e.nodeType!==3||e.textContent.trim()!==``));return t.length===1&&t[0].nodeType===1&&t[0].localName===`a`}(e.target)}_renderContent(){return j`
      ${this.loading?j`<span class="btn__spinner" aria-hidden="true"></span>`:``}
      <span class="btn__prefix ${this._hasPrefix?``:`btn__prefix--empty`}">
        <slot name="prefix" @slotchange=${this._onPrefixSlotChange}></slot>
      </span>
      <span class="btn__label"><slot @slotchange=${this._onDefaultSlotChange}></slot></span>
      <span class="btn__suffix ${this._hasSuffix?``:`btn__suffix--empty`}">
        <slot name="suffix" @slotchange=${this._onSuffixSlotChange}></slot>
      </span>
    `}firstUpdated(){{let e=this,t=()=>{if(!e.isConnected)return;let t=e.renderRoot;if(t?.querySelectorAll)for(let e of t.querySelectorAll(`slot`))e.dispatchEvent(new Event(`slotchange`))};queueMicrotask(t),typeof document<`u`&&document.readyState===`loading`&&document.addEventListener(`DOMContentLoaded`,t,{once:!0})}}render(){if(this.href){let e=this.disabled||this.loading,t=ur(this.href);return j`<a class="btn" href=${e||!t?N:t} role=${e||!t?`link`:N} aria-disabled=${e?`true`:N} part="base button">${this._renderContent()}</a>`}return this._slottedAnchor?j`<slot class="btn-slot" @slotchange=${this._onDefaultSlotChange}></slot>`:j`<button class="btn" type=${this.type} ?disabled=${this.disabled||this.loading} aria-busy=${this.loading?`true`:`false`} @click=${this._handleClick} part="base button">${this._renderContent()}</button>`}};customElements.get(`arc-button`)||customElements.define(`arc-button`,ci),ci[Symbol.for(`tagName`)]=`arc-button`;var li=class extends si(B){static properties={value:ti({default:0,min:0,max:100,clamp:`toRange`}),variant:W([`bar`,`spinner`]),size:W([`sm`,`md`,`lg`],{default:`md`}),indeterminate:U(!1),showValue:U(!1,{attribute:`show-value`}),label:{type:String}};static styles=[or,g`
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
    `];constructor(){super(),this.label=``}render(){let e=this.value,t=this.label||this.showValue&&!this.indeterminate?j`
          <div class="progress__header">
            ${this.label?j`<span class="progress__label" part="label">${this.label}</span>`:j`<span></span>`}
            ${this.showValue&&!this.indeterminate?j`<span class="progress__value" part="value">${e}%</span>`:``}
          </div>
        `:``;if(this.variant===`spinner`){let n=+(2*Math.PI*20).toFixed(2),r=+(n*(1-e/100)).toFixed(2),i=this.indeterminate?N:`stroke-dasharray: ${n}; stroke-dashoffset: ${r}`;return j`
        <div part="base progress">
          ${t}
          <div
            class="progress__spinner"
            role="progressbar"
            aria-valuenow=${this.indeterminate?N:e}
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
      `}return j`
      <div part="base progress">
        ${t}
        <div
          class="progress__track"
          role="progressbar"
          aria-valuenow=${this.indeterminate?N:e}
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
    `}};customElements.get(`arc-progress`)||customElements.define(`arc-progress`,li),li[Symbol.for(`tagName`)]=`arc-progress`;var Y=n(),X=`https://ddragon.leagueoflegends.com/cdn/15.1.1`,ui=e=>X+`/img/champion/`+e+`.png`,Z=new Intl.NumberFormat(`ru`,{minimumFractionDigits:1,maximumFractionDigits:1}),Q=e=>Math.round(e*100)+`%`,di=e=>Math.floor(e/60)+`:`+String(e%60).padStart(2,`0`),ea=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`short`,timeZone:`UTC`}),ta=[`Верх`,`Лес`,`Центр`,`Низ`,`Поддержка`],na=5;function ra({id:e,name:t}){let[n,r]=f.useState(!1);return n?Y.jsx(`span`,{className:`face`,"aria-hidden":`true`,children:t.slice(0,2)}):Y.jsx(`img`,{className:`face`,src:ui(e),alt:``,loading:`lazy`,onError:()=>r(!0)})}function ia(){return Y.jsxs(d,{children:[Y.jsxs(c,{className:`rules-button`,children:[Y.jsx(i,{"aria-hidden":`true`}),`Как считаем оценку`]}),Y.jsx(u,{children:Y.jsxs(l,{className:`rules`,align:`end`,sideOffset:8,collisionPadding:16,children:[Y.jsx(`p`,{children:`Оценка за матч складывается из пяти показателей. Максимум за каждый дают при таких значениях:`}),Y.jsx(`table`,{children:Y.jsx(`tbody`,{children:ne.map(({name:e,max:t,full:n})=>Y.jsxs(`tr`,{children:[Y.jsx(`th`,{scope:`row`,children:e}),Y.jsx(`td`,{children:n}),Y.jsx(`td`,{children:t})]},e))})}),Y.jsx(`p`,{children:`Для поддержки фарм не учитываем, поэтому остальные 80 баллов пересчитываем в 100, а порог обзора — 2 в минуту.`}),Y.jsx(`p`,{children:`При нуле смертей для расчёта KDA используем делитель 1. Урон и его доля учитывают только урон по чемпионам.`})]})})]})}var aa=[{type:``,label:`Все`},{type:`Турнирная игра`,label:`Турнирные`,Icon:o},{type:`Одиночная игра`,label:`Одиночные`,Icon:s},{type:`Скрим`,label:`Скримы`,Icon:r}],$=new Intl.NumberFormat(`ru`),oa=e=>ta[e]??`Без роли`,sa;function ca({id:e,name:t}){let[n,r]=f.useState(!1);if(!e)return Y.jsx(`span`,{"aria-hidden":`true`});let i=t||`Предмет `+e;return n?Y.jsx(`span`,{title:i,"aria-label":i,children:t?.slice(0,2)||e}):Y.jsx(`img`,{alt:i,title:i,src:X+`/img/item/`+e+`.png`,onError:()=>r(!0)})}function la({team:e}){return Y.jsx(`span`,{"data-side":e.color,children:e.name})}function ua({side:e,peak:t,items:n,account:r}){return Y.jsxs(`div`,{role:`group`,className:`game-team`,"data-win":e.win,"aria-label":e.team.name,children:[Y.jsxs(`div`,{className:`team-summary`,children:[Y.jsxs(`h4`,{children:[Y.jsx(`span`,{className:`team-result`,children:e.win?`Победа`:`Поражение`}),` `,Y.jsx(la,{team:e.team})]}),Y.jsxs(`span`,{children:[`Золото `,Y.jsx(`b`,{children:$.format(e.gold)})]}),Y.jsxs(`span`,{children:[`Башни `,Y.jsx(`b`,{children:e.towers??`—`})]}),Y.jsxs(`span`,{children:[`Драконы `,Y.jsx(`b`,{children:e.dragons??`—`})]}),Y.jsxs(`span`,{children:[`Бароны `,Y.jsx(`b`,{children:e.barons??`—`})]})]}),Y.jsxs(`table`,{"aria-label":`Статистика игроков · `+e.team.name,children:[Y.jsx(`thead`,{children:Y.jsxs(`tr`,{children:[Y.jsx(`th`,{children:`Игрок`}),Y.jsx(`th`,{children:`Оценка`}),Y.jsx(`th`,{children:`У / С / П`}),Y.jsx(`th`,{children:`Урон`}),Y.jsx(`th`,{children:`Золото`}),Y.jsx(`th`,{children:`Фарм`}),Y.jsx(`th`,{children:`Обзор`}),Y.jsx(`th`,{children:`Предметы`})]})}),Y.jsx(`tbody`,{children:e.players.map(e=>{let{champion:i,role:a,self:o,level:s}=e,c=e.name||o&&r||i.name;return Y.jsxs(`tr`,{"data-self":o,children:[Y.jsx(`th`,{scope:`row`,children:Y.jsxs(`div`,{className:`lineup-player`,children:[Y.jsxs(`div`,{className:`portrait-level`,children:[Y.jsx(ra,{...i}),Y.jsx(`small`,{children:s})]}),Y.jsxs(`div`,{children:[Y.jsx(`strong`,{children:c}),o&&Y.jsx(`em`,{children:`Вы`}),Y.jsxs(`small`,{children:[c!==i.name&&i.name+` · `,oa(a)]})]})]})}),Y.jsxs(`td`,{className:`player-grade`,children:[Y.jsx(`small`,{children:`Оценка `}),Y.jsx(`b`,{children:e.score})]}),Y.jsxs(`td`,{className:`player-kda`,children:[Y.jsxs(`b`,{children:[e.kills,` / `,e.deaths,` / `,e.assists]}),Y.jsxs(`small`,{children:[Z.format(e.kda),` KDA · `,Q(e.participation),` уч.`]})]}),Y.jsxs(`td`,{className:`player-damage`,children:[Y.jsx(`small`,{className:`mobile-metric`,children:`Урон `}),$.format(e.damage),` `,Y.jsx(`span`,{children:Q(e.share)}),Y.jsx(`div`,{"aria-hidden":`true`,children:Y.jsx(`i`,{style:{width:Q(e.damage/t)}})})]}),Y.jsxs(`td`,{className:`player-gold`,children:[Y.jsx(`small`,{className:`mobile-metric`,children:`Золото `}),$.format(e.gold)]}),Y.jsxs(`td`,{className:`player-farm`,children:[e.cs,` CS`,Y.jsxs(`small`,{children:[Z.format(e.csPerMinute),`/мин`]})]}),Y.jsxs(`td`,{className:`player-vision`,children:[Y.jsx(`small`,{className:`mobile-metric`,children:`Обзор `}),e.vision]}),Y.jsx(`td`,{className:`player-items`,children:Y.jsx(`div`,{children:e.items.map((e,t)=>Y.jsx(ca,{id:e,name:n[e]?.name},t+`-`+e))})})]},e.id??i.id)})})]})]})}function da({game:e}){let{sides:t,me:n,account:r}=e,i=Math.max(1,...t.flatMap(e=>e.players.map(e=>e.damage))),[a,o]=f.useState({});return f.useEffect(()=>{(sa??=fetch(X+`/data/ru_RU/item.json`).then(e=>e.json()).then(e=>e.data||{}).catch(()=>({}))).then(o)},[]),Y.jsxs(`div`,{className:`details`,children:[Y.jsxs(`div`,{className:`match-summary`,children:[Y.jsxs(`h3`,{children:[Y.jsx(la,{team:t[0].team}),` `,Y.jsxs(`strong`,{children:[t[0].kills,` : `,t[1].kills]}),` `,Y.jsx(la,{team:t[1].team})]}),Y.jsxs(`span`,{children:[e.type,` · `,di(e.seconds),` · `,e.when]})]}),t.map(e=>Y.jsx(ua,{side:e,items:a,peak:i,account:r},e.team.name)),Y.jsxs(`div`,{className:`grade-details`,children:[Y.jsxs(`h4`,{children:[`Ваша оценка · `,n.score,` из 100`]}),Y.jsx(`ul`,{children:n.points.map(({name:e,value:t,max:n})=>Y.jsxs(`li`,{children:[e,` `,Y.jsxs(`strong`,{children:[t,`/`,n]})]},e))})]})]})}function eo({game:e}){let[t,n]=f.useState(!1),{me:r}=e,i=f.useId(),{Icon:o}=aa.find(t=>t.type===e.type);return Y.jsxs(`li`,{className:`match t-acc`,"data-win":e.win,"data-open":t,children:[Y.jsxs(`button`,{type:`button`,className:`match-row`,"aria-expanded":t,"aria-controls":i,onClick:()=>n(!t),children:[Y.jsxs(`span`,{className:`who`,children:[Y.jsx(ra,{...r.champion}),Y.jsxs(`span`,{className:`pair`,children:[Y.jsx(`strong`,{children:r.champion.name}),Y.jsx(`span`,{children:oa(r.role)})]})]}),Y.jsxs(`span`,{className:`game-mode`,children:[Y.jsx(o,{"aria-hidden":`true`}),Y.jsx(`span`,{children:e.type}),Y.jsx(`small`,{children:di(e.seconds)})]}),Y.jsxs(`span`,{className:`pair result`,children:[Y.jsx(`strong`,{children:e.win?`Победа`:`Поражение`}),Y.jsx(`span`,{children:e.when})]}),Y.jsxs(`span`,{className:`pair kda`,children:[Y.jsxs(`strong`,{children:[r.kills,` / `,r.deaths,` / `,r.assists]}),Y.jsxs(`span`,{children:[Z.format(r.kda),` KDA`]})]}),Y.jsxs(`span`,{className:`pair farm`,children:[Y.jsxs(`strong`,{children:[r.cs,` CS`]}),Y.jsxs(`span`,{children:[Z.format(r.csPerMinute),` / мин`]})]}),Y.jsxs(`span`,{className:`score`,children:[Y.jsx(`strong`,{children:r.score}),Y.jsx(`arc-progress`,{value:r.score,size:`md`,"aria-hidden":`true`})]}),Y.jsx(`span`,{className:`t-acc-chevron`,children:Y.jsx(a,{"aria-hidden":`true`})})]}),Y.jsx(`div`,{id:i,className:`t-acc-panel`,inert:!t,children:Y.jsx(`div`,{className:`t-acc-panel-inner`,children:t&&Y.jsx(da,{game:e})})})]})}function to(){let{state:e,now:t}=re(),n=f.useMemo(()=>te(e,t).map(e=>({...e,when:ea.format(new Date(e.date+`T00:00Z`))+`, `+e.time})),[e,t]);return Y.jsx(io,{games:n,demo:!0})}var no=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`,timeZone:`Europe/Moscow`});function ro({solo:e=[],loading:t}){let n=f.useMemo(()=>e.map(e=>ee({...e,type:`Одиночная игра`,when:no.format(e.started)})),[e]);return Y.jsx(io,{games:n,loading:t})}function io({games:e,demo:t,loading:n}){let[r,i]=f.useState(``),[o,s]=f.useState(!1),c=r?e.filter(e=>e.type===r):e,l=r===`Турнирная игра`?`Турнирных игр пока нет. Они появятся после подключения результатов турниров.`:n?`Загружаем игры…`:`Среди загруженных матчей нет одиночных игр.`;return Y.jsxs(`section`,{className:`history`,"aria-labelledby":`history-title`,children:[Y.jsxs(`div`,{className:`history-head`,children:[Y.jsx(`h2`,{id:`history-title`,children:`Последние игры`}),Y.jsx(ia,{})]}),Y.jsx(`p`,{className:`history-demo`,children:t?`Демоданные · Матчи и показатели игроков вымышлены.`:`До 20 последних матчей Solo/Duo по всем аккаунтам · Время МСК`}),Y.jsx(`div`,{className:`game-filters`,role:`group`,"aria-label":`Тип игры`,children:aa.map(t=>{let n=t.type?e.filter(e=>e.type===t.type).length:e.length;return!n&&t.type===`Скрим`?null:Y.jsxs(`button`,{type:`button`,"aria-pressed":r===t.type,onClick:()=>{i(t.type),s(!1)},children:[t.label,` `,Y.jsx(`span`,{children:n})]},t.label)})}),c.length?Y.jsxs(Y.Fragment,{children:[Y.jsxs(`div`,{className:`match-head`,children:[Y.jsx(`span`,{children:`Чемпион`}),Y.jsx(`span`,{children:`Тип игры`}),Y.jsx(`span`,{children:`Итог`}),Y.jsx(`span`,{children:`У / С / П`}),Y.jsx(`span`,{children:`Фарм`}),Y.jsx(`span`,{children:`Оценка`})]}),Y.jsx(`ul`,{className:`matches`,children:(o?c:c.slice(0,na)).map(e=>Y.jsx(eo,{game:e},JSON.stringify([e.id,e.account])))}),c.length>na&&Y.jsxs(`arc-button`,{variant:`ghost`,class:`all-games`,onClick:()=>s(!o),children:[o?`Свернуть`:(r?`Показать все`:`Все игры`)+` (`+c.length+`)`,Y.jsx(a,{slot:`suffix`,"data-up":o||void 0})]})]}):Y.jsx(`p`,{className:`history-empty`,role:`status`,children:l})]})}export{to as DemoHistory,ro as History};