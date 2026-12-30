import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{i as t,n,r}from"./topbar-BCqWjUhm.js";/* empty css            *//* empty css                    */import{a as i,n as b,r as g,t as v}from"./createLucideIcon-CfB3MYkw.js";import{t as f}from"./proxy-BWjarMFt.js";import{t as m}from"./check-BjzpGp_C.js";import{a,c,d,i as p,l,n as h,o,r as _,s,t as y,u}from"./button.register-CaSuSfML.js";var x={name:`copy`,size:24,node:[[`rect`,{width:`14`,height:`14`,x:`8`,y:`8`,rx:`2`,ry:`2`,key:`17jyea`}],[`path`,{d:`M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2`,key:`zix9uf`}]]};x.node;var S=v(x),C={name:`mail-open`,size:24,node:[[`path`,{d:`M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0z`,key:`1otn1a`}],[`path`,{d:`m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10`,key:`1qfld7`}]]};C.node;var w=v(C),T={name:`pencil`,size:24,node:[[`path`,{d:`M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z`,key:`1a8usu`}],[`path`,{d:`m15 5 4 4`,key:`1mk7zo`}]]};T.node;var E=v(T),D=e(i(),1),O=g(),k=new Set([`button`,`checkbox`,`color`,`file`,`hidden`,`image`,`radio`,`range`,`reset`,`submit`]);function A(e,t){t?e.setAttribute(`data-arc-editing`,``):e.removeAttribute(`data-arc-editing`)}var j=`input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled), [tabindex]:not([tabindex="-1"]), [role="combobox"], [role="listbox"], [role="slider"], [role="checkbox"], [role="switch"], [role="radio"]`,M=e=>class extends e{static formAssociated=!0;static properties={required:p(!1),readonly:p(!1)};static createProperty(e,t){e===`disabled`?super.createProperty(e,{...t,type:Boolean,converter:void 0,reflect:!1,noAccessor:!0}):super.createProperty(e,t)}constructor(){super(),this._internals=this.attachInternals(),this.__ownDisabled=!1,this.__fieldsetDisabled=!1,this.addController({hostUpdate:()=>{this.toggleAttribute?.(`disabled`,this.__ownDisabled),this.__ownDisabled||(this.__fieldsetDisabled=!!this.matches?.(`:disabled`))}}),this.__onEditingFocusIn=e=>{A(this,function(e){if(!e||typeof e!=`object`)return!1;if(e.isContentEditable)return!0;switch(e.tagName){case`TEXTAREA`:case`SELECT`:return!0;case`INPUT`:return!k.has((e.type||`text`).toLowerCase());default:return!1}}(e.composedPath()[0]))},this.__onEditingFocusOut=()=>A(this,!1)}get disabled(){return!!(this.__ownDisabled||this.__fieldsetDisabled)}set disabled(e){let t=!!e;if(t===this.__ownDisabled)return;let n=this.disabled;this.__ownDisabled=t,this.disabled===n?this.requestUpdate():this.requestUpdate(`disabled`,n)}connectedCallback(){super.connectedCallback(),this.__resetState===void 0&&(this.__resetState=this._formResetState()),this.constructor.autoValidates!==!1&&this._syncRequiredValidity(),this.addEventListener(`focusin`,this.__onEditingFocusIn),this.addEventListener(`focusout`,this.__onEditingFocusOut)}disconnectedCallback(){super.disconnectedCallback?.(),this.removeEventListener(`focusin`,this.__onEditingFocusIn),this.removeEventListener(`focusout`,this.__onEditingFocusOut),A(this,!1)}_validationAnchor(){return this.shadowRoot?.querySelector(j)??void 0}focus(e){let t=this._validationAnchor();t?.focus?t.focus(e):super.focus(e)}_formResetState(){return{value:this.value}}_applyFormState(e){Object.assign(this,e)}_formValue(){return this.value??null}static autoValidates=!0;_formValueIsEmpty(e){return e==null||e===``?!0:Array.isArray(e)?e.length===0:typeof FormData<`u`&&e instanceof FormData&&[...e.keys()].length===0}_syncRequiredValidity(){this.required&&!this.readonly&&this._formValueIsEmpty(this._formValue())?this._setValidity({valueMissing:!0},`Please fill out this field.`,this._validationAnchor()):this._setValidity({})}_updateFormValue(){this._internals.setFormValue(this._formValue()),this.constructor.autoValidates!==!1&&this._syncRequiredValidity()}_setValidity(e={},t=``,n=void 0){let r=Object.values(e).some(Boolean)?n??this._validationAnchor():void 0;this._internals.setValidity(e,t,r)}updated(e){super.updated?.(e),(e.has(`value`)||e.has(`checked`)||e.has(`name`))&&this._updateFormValue(),(e.has(`required`)||e.has(`readonly`))&&this.constructor.autoValidates!==!1&&this._syncRequiredValidity()}formDisabledCallback(e){let t=this.disabled;this.__fieldsetDisabled=!!e&&!this.__ownDisabled&&!this.hasAttribute(`disabled`),this.disabled!==t&&this.requestUpdate(`disabled`,t)}_recaptureFormResetState(){this.__resetState=this._formResetState()}formResetCallback(){this.__resetState!==void 0&&(this._applyFormState(this.__resetState),this._updateFormValue())}_restoreFormState(e,t){if(typeof e==`string`)return typeof this.checked==`boolean`?this.checked=e!==``&&e!==`false`:this.value=e,!0;let n=Array.isArray(e)?e:globalThis.FormData&&e instanceof globalThis.FormData?[...e.entries()]:null;return n?.length&&Array.isArray(this.value)?(this.value=n.map(([,e])=>String(e)),!0):!1}formStateRestoreCallback(e,t){this._restoreFormState(e,t)&&this._updateFormValue()}get form(){return this._internals.form}get validity(){return this._internals.validity}get validationMessage(){return this._internals.validationMessage}checkValidity(){return this._internals.checkValidity()}reportValidity(){return this._internals.reportValidity()}},N=new WeakSet,P=new Set([`INPUT`,`SELECT`,`TEXTAREA`,`BUTTON`,`ARC-BUTTON`,`ARC-ICON-BUTTON`,`ARC-SEARCH`]),F=class extends _(c){static properties={action:{type:String},method:{type:String},novalidate:p(!1),loading:p(!1),disabled:p(!1),errorSummary:p(!0,{attribute:`error-summary`,negative:`no-error-summary`}),_errors:{state:!0}};static styles=[s,d`
      :host { display: block; font-family: var(--font-body); }

      form {
        display: contents;
      }

      .form-layout {
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
      }

      ::slotted(*) {
        margin: 0;
      }

      /* Loading state */
      :host([loading]) .form-layout {
        pointer-events: none;
        opacity: 0.7;
      }

      /* Disabled state */
      :host([disabled]) .form-layout {
        pointer-events: none;
        opacity: 0.5;
      }

      /* Error summary */
      .form-errors {
        border: 1px solid var(--feedback-error-border);
        border-radius: var(--radius-md);
        background: rgba(var(--color-error-rgb), 0.06);
        padding: var(--space-sm) var(--space-md);
        margin-bottom: var(--space-sm);
      }

      .form-errors__title {
        font-family: var(--font-label);
        font-size: var(--_text-xs);
        font-weight: var(--font-label-weight, 600);
        letter-spacing: var(--label-spacing);
        text-transform: uppercase;
        color: var(--color-error);
        margin: 0 0 var(--space-xs) 0;
      }

      .form-errors__list {
        margin: 0;
        padding: 0 0 0 var(--space-md);
        font-size: var(--_text-sm);
        color: var(--color-error);
        line-height: var(--body-lh);
      }
    `];constructor(){super(),this.action=``,this.method=``,this.disabled=!1,this._errors=[],this._ownCascaded=new Set,this._flagged=new WeakSet,this._loadingButtons=new Set,this._pendingFormData=null,this._onKeyDown=this._onKeyDown.bind(this)}connectedCallback(){super.connectedCallback(),this.addEventListener(`keydown`,this._onKeyDown)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`keydown`,this._onKeyDown)}_onKeyDown(e){if(this.loading||this.disabled||e.isComposing||e.keyCode===229||e.key!==`Enter`||e.defaultPrevented)return;let t=e.composedPath()[0];t&&t.tagName===`INPUT`&&([`checkbox`,`radio`,`button`,`submit`,`reset`,`file`,`range`,`color`].includes(t.type)||(e.preventDefault(),this.submit()))}_getFormControls(){let e=this.shadowRoot.querySelector(`slot`),t=e?e.assignedElements({flatten:!0}):[],n=[],r=e=>{for(let t of e)t.tagName?.startsWith(`ARC-`)&&t.constructor?.formAssociated&&n.push(t),t.children?.length&&r([...t.children])};return r(t),n}_isDisableableControl(e){return!e||!e.tagName?!1:P.has(e.tagName)?!0:!!(e.constructor?.formAssociated||customElements.get(e.localName)?.formAssociated)}_syncDisabled(){for(let e of this.querySelectorAll(`*`))this._isDisableableControl(e)?e.shadowRoot&&!e.hasUpdated?customElements.whenDefined(e.localName).then(()=>e.updateComplete).then(()=>this._syncDisabledControl(e)):this._syncDisabledControl(e):e.localName.includes(`-`)&&!customElements.get(e.localName)&&customElements.whenDefined(e.localName).then(()=>e.updateComplete).then(()=>{this._isDisableableControl(e)&&this._syncDisabledControl(e)});this._releaseDetachedCascaded()}_syncDisabledControl(e){if(this.contains(e)){if(this.disabled){if(e.hasAttribute(`disabled`))return;N.add(e),this._ownCascaded.add(e),e.setAttribute(`disabled`,``)}else N.has(e)&&!e.parentElement?.closest(`arc-fieldset[disabled], arc-form[disabled]`)?(N.delete(e),this._ownCascaded.delete(e),e.removeAttribute(`disabled`)):this._ownCascaded.delete(e)}}_releaseDetachedCascaded(){for(let e of[...this._ownCascaded])this.contains(e)&&this.disabled||(this._ownCascaded.delete(e),N.has(e)&&!e.parentElement?.closest(`arc-fieldset[disabled], arc-form[disabled]`)&&(N.delete(e),e.removeAttribute(`disabled`)))}firstUpdated(){this._onSlotChange()}_onSlotChange(){this.disabled?this._syncDisabled():this._ownCascaded.size&&this._releaseDetachedCascaded(),this.loading&&this._syncLoading()}updated(e){super.updated(e),e.has(`disabled`)&&this._syncDisabled(),e.has(`loading`)&&this._syncLoading()}_syncLoading(){if(this.loading)for(let e of this.querySelectorAll(`arc-button`))(e.type??e.getAttribute(`type`))===`submit`&&(e.shadowRoot&&!e.hasUpdated?customElements.whenDefined(`arc-button`).then(()=>e.updateComplete).then(()=>this._syncLoadingButton(e)):this._syncLoadingButton(e));else for(let e of[...this._loadingButtons])this._loadingButtons.delete(e),e.removeAttribute(`loading`)}_syncLoadingButton(e){if(this.loading){if(!this.contains(e)||(e.type??e.getAttribute(`type`))!==`submit`||e.hasAttribute(`loading`))return;this._loadingButtons.add(e),e.setAttribute(`loading`,``)}else this._loadingButtons.has(e)&&(this._loadingButtons.delete(e),e.removeAttribute(`loading`))}_onFormData(e){let t=this._pendingFormData??this._collectValues().formData;this._pendingFormData=null;for(let[n,r]of t)e.formData.append(n,r)}_collectValues(){let e=this._getFormControls(),t={},n=new FormData,r=[];for(let i of e){if(i.disabled||i.hasAttribute(`disabled`))continue;let e=i.getAttribute(`name`)||i.name||``,b=e||i.label||i.tagName.toLowerCase();if(typeof i.checked==`boolean`){if(t[b]=i.checked,e&&i.checked){let t=typeof i._formValue==`function`?i._formValue():i.value||`on`;t!=null&&n.append(e,String(t))}}else if(t[b]=Array.isArray(i.files)?[...i.files]:typeof i.low==`number`&&typeof i.high==`number`?{low:i.low,high:i.high}:i.value??``,e){if(typeof i._formValue==`function`){let t=i._formValue();if(typeof FormData<`u`&&t instanceof FormData)for(let[e,r]of t.entries())n.append(e,r);else t!=null&&n.append(e,String(t))}else n.append(e,i.value??``)}if(i.checkValidity&&!i.checkValidity()){let e=i.validationMessage||`${i.label||b} is required`;r.push({name:b,message:e,element:i}),i.error!==void 0&&(i.error=e,this._flagged.add(i))}else this._flagged.has(i)&&(i.error=``,this._flagged.delete(i))}return{values:t,formData:n,errors:r,valid:r.length===0}}_handleSubmit(e){if(this.loading||this.disabled){e.preventDefault();return}let{values:t,formData:n,errors:r,valid:i}=this._collectValues();if(!i&&!this.novalidate)e.preventDefault(),this._errors=r,this.dispatchEvent(new CustomEvent(`arc-invalid`,{detail:{errors:r},bubbles:!0,composed:!0}));else if(this._errors=[],h(this.action)){let r=new CustomEvent(`arc-submit`,{detail:{values:t,formData:n,valid:i},bubbles:!0,composed:!0,cancelable:!0});if(this.dispatchEvent(r),r.defaultPrevented){e.preventDefault(),this._pendingFormData=null;return}this._pendingFormData=n}else e.preventDefault(),this.dispatchEvent(new CustomEvent(`arc-submit`,{detail:{values:t,formData:n,valid:i},bubbles:!0,composed:!0,cancelable:!0}))}submit(){let e=this.shadowRoot?.querySelector(`form`);e?e.requestSubmit():this._handleSubmit(new Event(`submit`,{cancelable:!0}))}reset(){let e=this._getFormControls();for(let t of e)t.error!==void 0&&(t.error=``),t.formResetCallback?.();this._flagged=new WeakSet,this._errors=[],this.dispatchEvent(new CustomEvent(`arc-reset`,{bubbles:!0,composed:!0}))}render(){return u`
      <form
        part="base form"
        action=${h(this.action)||l}
        method=${this.method||l}
        ?novalidate=${this.novalidate}
        @submit=${this._handleSubmit}
        @formdata=${this._onFormData}
      >
        <div class="form-layout" part="layout">
          ${this.errorSummary&&this._errors.length>0?u`
            <div class="form-errors" role="alert" part="errors">
              <p class="form-errors__title">Please fix the following errors</p>
              <ul class="form-errors__list">
                ${this._errors.map(e=>u`<li>${e.message}</li>`)}
              </ul>
            </div>
          `:l}
          <slot @slotchange=${this._onSlotChange}></slot>
        </div>
      </form>
    `}};customElements.get(`arc-form`)||customElements.define(`arc-form`,F),F[Symbol.for(`tagName`)]=`arc-form`;var I=0,L=class extends _(M(c)){static autoValidates=!1;static properties={type:o([`text`,`email`,`tel`,`url`,`password`],{reflect:!1}),name:{type:String,reflect:!0},label:{type:String},placeholder:{type:String},value:{type:String},disabled:{type:Boolean,reflect:!0},required:p(!1),error:{type:String},size:o([`sm`,`md`,`lg`],{default:`md`}),multiline:p(!1),rows:{type:Number},_hasPrefix:{state:!0},_hasSuffix:{state:!0}};static styles=[s,d`
      :host { display: block; }

      .input-group {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
      }

      .input-group__label {
        font-family: var(--font-label);
        font-weight: var(--font-label-weight, 600);
        font-size: var(--label-inline-size);
        letter-spacing: var(--label-inline-spacing);
        text-transform: uppercase;
        color: var(--text-muted);
      }

      .input-group__wrapper {
        position: relative;
        display: flex;
        align-items: center;
        min-height: var(--touch-min);
        background: var(--surface-primary);
        --_bdr: var(--border-default);
        border: var(--input-border, 1px solid color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent));
        border-radius: calc(var(--input-radius, var(--radius-md)) * var(--_sq-br, 1));
        clip-path: var(--_sq-clip-md, none);
        transition:
          border-color var(--transition-fast),
          box-shadow var(--transition-fast),
          background var(--transition-fast);
        box-sizing: border-box;
        width: 100%;
        box-shadow: var(--input-shadow, var(--shadow-inset));
      }

      .input-group__wrapper::after {
        content: '';
        display: var(--_sq-ring-display, none);
        position: absolute;
        inset: -1px;
        pointer-events: none;
        background: var(--_bdr);
        clip-path: var(--_sq-ring-md, none);
        transition: background var(--transition-fast);
      }

      .input-group__wrapper:hover:not(:focus-within) {
        --_bdr: var(--border-bright);
        border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
        box-shadow: var(--input-shadow, var(--shadow-inset), var(--interactive-hover));
      }
      .input-group__wrapper:focus-within {
        --_bdr: rgba(var(--interactive-rgb), 0.4);
        border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
        box-shadow: var(--input-shadow, var(--shadow-inset), var(--interactive-focus));
        background: var(--surface-raised);
      }
      :host(:has(.input-group__wrapper:focus-within)) { filter: var(--_sq-focus-filter, none); }

      :host([disabled]) .input-group__wrapper { opacity: 0.5; cursor: not-allowed; }

      /* Error state */
      .input-group--error .input-group__wrapper {
        --_bdr: var(--color-error);
        border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
      }

      .input-group--error .input-group__wrapper:focus-within {
        --_bdr: var(--color-error);
        border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
        box-shadow: var(--input-shadow, var(--interactive-focus-error));
      }

      .input-group__error {
        font-size: var(--_text-xs);
        color: var(--color-error);
        line-height: var(--ui-lh);
      }

      /* Sizes */
      :host([size="sm"]) .input-group__field { padding: var(--space-xs) var(--space-sm); font-size: var(--_text-sm); }
      :host([size="sm"]) .input-group__label { font-size: calc(var(--label-inline-size) - 1px); }
      :host([size="lg"]) .input-group__field { padding: var(--space-md) var(--space-lg); font-size: var(--_text-md); }

      .input-group__field {
        font-family: var(--font-body);
        font-size: var(--body-size);
        font-weight: var(--field-weight, 400);
        color: var(--text-primary);
        background: transparent;
        border: none;
        padding: var(--space-sm) var(--space-md);
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
      }

      .input-group__field:focus-visible { outline: none; }
      .input-group__field::placeholder { color: var(--text-ghost); }
      .input-group__field:disabled { cursor: not-allowed; }

      textarea.input-group__field { resize: vertical; }

      .input-group__prefix,
      .input-group__suffix {
        display: flex;
        align-items: center;
        color: var(--text-muted);
        flex-shrink: 0;
      }

      .input-group__prefix { padding-inline-start: var(--space-md); }
      .input-group__suffix { padding-inline-end: var(--space-md); }

      .input-group__prefix--empty,
      .input-group__suffix--empty { display: none; }

      ::slotted([slot="prefix"]),
      ::slotted([slot="suffix"]) {
        width: 20px;
        height: 20px;
      }
    `];static slotReaders={prefix:`_onPrefixSlotChange`,suffix:`_onSuffixSlotChange`};constructor(){super(),this.name=``,this.label=``,this.placeholder=``,this.value=``,this.disabled=!1,this.error=``,this.rows=5,this._fieldId=`arc-input-${++I}`,this._hasPrefix=!1,this._hasSuffix=!1}connectedCallback(){super.connectedCallback(),this._syncValidity()}updated(e){super.updated(e),(e.has(`value`)||e.has(`required`)||e.has(`type`)||e.has(`multiline`)||e.has(`readonly`)||e.has(`disabled`))&&this._syncValidity()}_syncValidity(){if(this.readonly||this.disabled){this._setValidity({});return}let e=this.shadowRoot?.querySelector(`.input-group__field`)??void 0;if(e?.validity){if(!e.validity.valid){let t={};for(let n of[`valueMissing`,`typeMismatch`,`patternMismatch`,`tooLong`,`tooShort`,`rangeUnderflow`,`rangeOverflow`,`stepMismatch`,`badInput`])e.validity[n]&&(t[n]=!0);this._setValidity(t,e.validationMessage||`Please fill out this field.`,e);return}this._setValidity({})}else this.required&&!this.value?this._setValidity({valueMissing:!0},`Please fill out this field.`,e):this._setValidity({})}_handleInput(e){this.value=e.target.value,this._updateFormValue(),this.dispatchEvent(new CustomEvent(`arc-input`,{detail:{value:this.value},bubbles:!0,composed:!0}))}_handleChange(e){this.value=e.target.value,this._updateFormValue(),this.dispatchEvent(new CustomEvent(`arc-change`,{detail:{value:this.value},bubbles:!0,composed:!0}))}_onPrefixSlotChange(e){this._hasPrefix=e.target.assignedNodes({flatten:!0}).length>0}_onSuffixSlotChange(e){this._hasSuffix=e.target.assignedNodes({flatten:!0}).length>0}firstUpdated(){y(this)}render(){let e=this.name||this._fieldId,t=this.multiline?u`<textarea
          class="input-group__field"
          id=${e}
          name=${this.name}
          placeholder=${this.placeholder}
          rows=${this.rows}
          ?required=${this.required}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          aria-required=${this.required?`true`:`false`}
          aria-disabled=${this.disabled?`true`:`false`}
          .value=${this.value}
          @input=${this._handleInput}
          @change=${this._handleChange}
          part="field"
        ></textarea>`:u`<input
          class="input-group__field"
          type=${this.type}
          id=${e}
          name=${this.name}
          placeholder=${this.placeholder}
          ?required=${this.required}
          ?disabled=${this.disabled}
          ?readonly=${this.readonly}
          aria-required=${this.required?`true`:`false`}
          aria-disabled=${this.disabled?`true`:`false`}
          .value=${this.value}
          @input=${this._handleInput}
          @change=${this._handleChange}
          part="field"
        />`,n=!!this.error;return u`
      <div part="base" class="input-group ${n?`input-group--error`:``}">
        ${this.label?u`<label class="input-group__label" for=${e} part="label">${this.label}</label>`:``}
        <div class="input-group__wrapper" part="wrapper">
          <div class="input-group__prefix ${this._hasPrefix?``:`input-group__prefix--empty`}" part="prefix">
            <slot name="prefix" @slotchange=${this._onPrefixSlotChange}></slot>
          </div>
          ${t}
          <div class="input-group__suffix ${this._hasSuffix?``:`input-group__suffix--empty`}" part="suffix">
            <slot name="suffix" @slotchange=${this._onSuffixSlotChange}></slot>
          </div>
        </div>
        ${n?u`<span class="input-group__error" role="alert" part="error">${this.error}</span>`:``}
      </div>
    `}};customElements.get(`arc-input`)||customElements.define(`arc-input`,L),L[Symbol.for(`tagName`)]=`arc-input`;var R=0,z=class extends _(M(c)){static properties={value:{type:String},name:{type:String,reflect:!0},placeholder:{type:String},label:{type:String},rows:{type:Number},maxlength:a({default:0,min:0,clamp:`toRange`}),disabled:{type:Boolean,reflect:!0},readonly:p(!1),resize:o([`none`,`vertical`,`horizontal`,`both`],{default:`vertical`}),size:o([`sm`,`md`,`lg`],{default:`md`}),autoResize:p(!1,{attribute:`auto-resize`}),error:{type:String}};static styles=[s,d`
      :host { display: block; font-family: var(--font-body); }
      :host([disabled]) { opacity: 0.5; pointer-events: none; }

      .textarea-wrapper {
        display: flex;
        flex-direction: column;
        gap: var(--space-xs);
      }

      label {
        font-family: var(--font-label);
        font-weight: var(--font-label-weight, 600);
        font-size: var(--label-inline-size);
        letter-spacing: var(--label-inline-spacing);
        text-transform: uppercase;
        color: var(--text-muted);
      }

      .textarea-frame {
        position: relative;
        --_bdr: var(--border-default);
      }

      .textarea-frame::after {
        content: '';
        display: var(--_sq-ring-display, none);
        position: absolute;
        inset: 0;
        z-index: 2;
        pointer-events: none;
        background: var(--_bdr);
        clip-path: var(--_sq-ring-md, none);
        transition: background var(--transition-fast);
      }

      .textarea-frame:hover:not(:focus-within) { --_bdr: var(--border-bright); }
      .textarea-frame:focus-within { --_bdr: rgba(var(--interactive-rgb), 0.4); }
      .error .textarea-frame,
      .error .textarea-frame:focus-within { --_bdr: var(--color-error); }
      :host(:has(textarea:focus-visible)) { filter: var(--_sq-focus-filter, none); }

      textarea {
        display: block;
        font-family: var(--font-body);
        font-size: var(--_text-sm);
        font-weight: var(--field-weight, 400);
        line-height: var(--ui-lh);
        color: var(--text-primary);
        background: var(--surface-raised);
        border: 1px solid color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
        border-radius: calc(var(--radius-md) * var(--_sq-br, 1));
        clip-path: var(--_sq-clip-md, none);
        padding: var(--space-sm) var(--space-md);
        outline: none;
        transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
        width: 100%;
        box-sizing: border-box;
        box-shadow: var(--shadow-inset);
        resize: vertical;
      }

      /* Sizes */
      :host([size="sm"]) textarea { font-size: var(--_text-xs); padding: var(--space-xs) var(--space-sm); }
      :host([size="sm"]) label { font-size: calc(var(--label-inline-size) - 1px); }
      :host([size="lg"]) textarea { font-size: var(--_text-md); padding: var(--space-md) var(--space-lg); }

      :host([resize="none"]) textarea { resize: none; }
      :host([resize="vertical"]) textarea { resize: vertical; }
      :host([resize="horizontal"]) textarea { resize: horizontal; }
      :host([resize="both"]) textarea { resize: both; }

      :host([auto-resize]) textarea { resize: none; overflow: hidden; }

      textarea::placeholder {
        color: var(--text-muted);
      }

      textarea:hover:not(:disabled):not(:read-only):not(:focus) {
        border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
        box-shadow: var(--shadow-inset), var(--interactive-hover);
      }

      textarea:focus-visible {
        outline: none;
        border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
        box-shadow: var(--shadow-inset), var(--interactive-focus);
      }

      :host([readonly]) textarea {
        cursor: default;
        background: var(--surface-primary);
      }

      .error textarea {
        border-color: color-mix(in srgb, var(--_bdr) calc(var(--_sq-br, 1) * 100%), transparent);
      }

      .error textarea:focus-visible {
        outline: none;
        box-shadow: var(--interactive-focus-error);
      }

      .footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        min-height: 20px;
      }

      .error-message {
        font-size: var(--_text-xs);
        color: var(--color-error);
        line-height: var(--ui-lh);
      }

      .char-count {
        font-size: var(--_text-xs);
        color: var(--text-muted);
        margin-inline-start: auto;
      }

      .char-count.at-limit {
        color: var(--color-error);
      }
    `];constructor(){super(),this.value=``,this.name=``,this.placeholder=``,this.label=``,this.rows=4,this.disabled=!1,this.error=``,this._fieldId=`arc-textarea-${++R}`}_onInput(e){this.value=e.target.value,this._updateFormValue(),this.autoResize&&this._autoGrow(e.target),this.dispatchEvent(new CustomEvent(`arc-input`,{detail:{value:this.value},bubbles:!0,composed:!0}))}_autoGrow(e){e.style.height=`auto`,e.scrollHeight>0&&(e.style.height=`${e.scrollHeight}px`)}updated(e){super.updated(e);let t=this.shadowRoot?.querySelector(`textarea`);t&&(this.autoResize&&(e.has(`value`)||e.has(`autoResize`))?this._autoGrow(t):e.has(`autoResize`)&&!this.autoResize&&(t.style.height=``))}_onChange(e){this.value=e.target.value,this._updateFormValue(),this.dispatchEvent(new CustomEvent(`arc-change`,{detail:{value:this.value},bubbles:!0,composed:!0}))}render(){let e=this.name||this._fieldId,t=this.value??``,n=!!this.error,r=this.maxlength>0,i=r&&t.length>=this.maxlength;return u`
      <div class="textarea-wrapper ${n?`error`:``}" part="base wrapper">
        ${this.label?u`
          <label part="label" id="textarea-label" for=${e}>${this.label}</label>
        `:``}
        <div class="textarea-frame">
          <textarea
            part="textarea"
            id=${e}
            .value=${t}
            placeholder=${this.placeholder}
            rows=${this.rows}
            ?required=${this.required}
            ?disabled=${this.disabled}
            ?readonly=${this.readonly}
            maxlength=${this.maxlength>0?this.maxlength:l}
            aria-required=${this.required?`true`:l}
            aria-labelledby=${this.label?`textarea-label`:l}
            aria-invalid=${n?`true`:`false`}
            aria-describedby=${n?`error-msg`:l}
            @input=${this._onInput}
            @change=${this._onChange}
          ></textarea>
        </div>
        <div class="footer">
          ${n?u`
            <span class="error-message" id="error-msg" role="alert" part="error">${this.error}</span>
          `:u`<span></span>`}
          ${r?u`
            <span class="char-count ${i?`at-limit`:``}" part="counter" aria-live="polite">
              ${t.length}/${this.maxlength}
            </span>
          `:``}
        </div>
      </div>
    `}};customElements.get(`arc-textarea`)||customElements.define(`arc-textarea`,z),z[Symbol.for(`tagName`)]=`arc-textarea`;var B=b();r(),O.createRoot(document.querySelector(`#contact`)).render(B.jsx(function(){let e=D.useSyncExternalStore(t,n),[r,i]=D.useState({sender:``,email:``,subject:``,message:``}),[b,g]=D.useState({}),[v,a]=D.useState(``),[c,d]=D.useState(``),p=D.useRef(null),l=D.useRef(!1);return B.jsx(f.div,{className:`contact-panel`,initial:!e&&{opacity:0,y:v?10:-10},animate:{opacity:1,y:0},transition:{duration:e?0:.2},children:v?B.jsxs(B.Fragment,{children:[B.jsx(`label`,{htmlFor:`letter`,children:`Черновик письма`}),B.jsx(`textarea`,{id:`letter`,ref:p,readOnly:!0,autoFocus:!0,value:v}),B.jsxs(`div`,{className:`letter-actions`,children:[B.jsxs(`arc-button`,{onClick:()=>{l.current=!0,a(``)},class:`edit-letter`,children:[B.jsx(E,{slot:`prefix`,"aria-hidden":`true`}),`Изменить`]}),B.jsxs(`arc-button`,{onClick:async function(){try{await navigator.clipboard.writeText(v),d(`copied`)}catch{p.current?.select(),d(`manual`)}},children:[c===`copied`?B.jsx(m,{slot:`prefix`,"aria-hidden":`true`}):B.jsx(S,{slot:`prefix`,"aria-hidden":`true`}),`Скопировать`]})]}),B.jsxs(`p`,{role:`status`,children:[c===`copied`&&`Письмо скопировано.`,c===`manual`&&`Скопируйте выделенный текст через меню браузера.`]})]}):B.jsxs(`arc-form`,{novalidate:!0,"onarc-submit":function(e){let{sender:t,email:n,subject:r,message:b}=e.detail.values,v={};t.trim().length>80&&(v.sender=`Сократите имя до 80 символов.`),(n.length>254||!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(n.trim()))&&(v.email=`Укажите почту для ответа, например name@example.com.`),(!r.trim()||r.length>140)&&(v.subject=`Введите тему письма до 140 символов.`),b.trim()||(v.message=`Напишите сообщение.`),g(v);let f=Object.keys(v)[0];if(f){e.currentTarget.querySelector(`[name="`+f+`"]`).focus();return}i({sender:t,email:n,subject:r,message:b});let m=t.trim()?t.trim()+` <`+n.trim()+`>`:n.trim();a(`Тема: `+r.trim()+`
От: `+m+`

`+b.trim()),d(``)},"onarc-input":function(e){let t=e.target.name;b[t]&&g({...b,[t]:``})},role:`form`,"aria-label":`Письмо организаторам`,children:[B.jsxs(`div`,{className:`contact-pair`,children:[B.jsx(`arc-input`,{name:`sender`,label:`Имя (необязательно)`,value:r.sender,error:b.sender}),B.jsx(`arc-input`,{name:`email`,label:`Почта для ответа`,type:`email`,required:!0,value:r.email,error:b.email})]}),B.jsx(`arc-input`,{name:`subject`,label:`Тема`,required:!0,value:r.subject,error:b.subject,ref:e=>{e&&l.current&&(l.current=!1,e.updateComplete.then(()=>e.focus()))}}),B.jsx(`arc-textarea`,{name:`message`,label:`Сообщение`,rows:6,maxlength:3e3,required:!0,placeholder:`Например, расскажите, какой турнир хотите провести и для кого.`,value:r.message,error:b.message}),B.jsxs(`arc-button`,{type:`submit`,children:[B.jsx(w,{slot:`prefix`,"aria-hidden":`true`}),`Посмотреть письмо`]})]})},v?`preview`:`form`)},{}));