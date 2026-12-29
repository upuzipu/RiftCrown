import{a as e,c as t,n}from"./createLucideIcon-g0yHyS3S.js";import{t as b}from"./chevron-down-Cx78iovs.js";import{t as i}from"./info-Crh68rPs.js";import{t as a}from"./swords-CUZ12587.js";import{t as _}from"./trophy-B5edWotm.js";import{t as y}from"./user-round-BnL_7AYV.js";import{i as m,n as g,r,t as p}from"./dist-BwWG9MyD.js";import{c,d,f,i as h,l,o,r as v,s,u}from"./button.register-BAdmfIHA.js";import{i as x,n as S,r as C}from"./matches-TqZlI3Ya.js";import{i as w}from"./scrims-ui-CvmNSwoG.js";var T=t(e(),1),E=class extends v(l){static properties={value:o({default:0,min:0,max:100,clamp:`toRange`}),variant:s([`bar`,`spinner`]),size:s([`sm`,`md`,`lg`],{default:`md`}),indeterminate:h(!1),showValue:h(!1,{attribute:`show-value`}),label:{type:String}};static styles=[c,f`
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
    `];constructor(){super(),this.label=``}render(){let e=this.value,t=this.label||this.showValue&&!this.indeterminate?d`
          <div class="progress__header">
            ${this.label?d`<span class="progress__label" part="label">${this.label}</span>`:d`<span></span>`}
            ${this.showValue&&!this.indeterminate?d`<span class="progress__value" part="value">${e}%</span>`:``}
          </div>
        `:``;if(this.variant===`spinner`){let n=+(2*Math.PI*20).toFixed(2),b=+(n*(1-e/100)).toFixed(2),i=this.indeterminate?u:`stroke-dasharray: ${n}; stroke-dashoffset: ${b}`;return d`
        <div part="base progress">
          ${t}
          <div
            class="progress__spinner"
            role="progressbar"
            aria-valuenow=${this.indeterminate?u:e}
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
      `}return d`
      <div part="base progress">
        ${t}
        <div
          class="progress__track"
          role="progressbar"
          aria-valuenow=${this.indeterminate?u:e}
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
    `}};customElements.get(`arc-progress`)||customElements.define(`arc-progress`,E),E[Symbol.for(`tagName`)]=`arc-progress`;var D=n(),O=`https://ddragon.leagueoflegends.com/cdn/15.1.1`,k=e=>O+`/img/champion/`+e+`.png`,A=new Intl.NumberFormat(`ru`,{minimumFractionDigits:1,maximumFractionDigits:1}),j=e=>Math.round(e*100)+`%`,M=e=>Math.floor(e/60)+`:`+String(e%60).padStart(2,`0`),N=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`short`,timeZone:`UTC`}),P=[`Верх`,`Лес`,`Центр`,`Низ`,`Поддержка`],F=5;function I({id:e,name:t}){let[n,b]=T.useState(!1);return n?D.jsx(`span`,{className:`face`,"aria-hidden":`true`,children:t.slice(0,2)}):D.jsx(`img`,{className:`face`,src:k(e),alt:``,loading:`lazy`,onError:()=>b(!0)})}function L(){return D.jsxs(p,{children:[D.jsxs(m,{className:`rules-button`,children:[D.jsx(i,{"aria-hidden":`true`}),`Как считаем оценку`]}),D.jsx(r,{children:D.jsxs(g,{className:`rules`,align:`end`,sideOffset:8,collisionPadding:16,children:[D.jsx(`p`,{children:`Оценка за матч складывается из пяти показателей. Максимум за каждый дают при таких значениях:`}),D.jsx(`table`,{children:D.jsx(`tbody`,{children:C.map(({name:e,max:t,full:n})=>D.jsxs(`tr`,{children:[D.jsx(`th`,{scope:`row`,children:e}),D.jsx(`td`,{children:n}),D.jsx(`td`,{children:t})]},e))})}),D.jsx(`p`,{children:`Для поддержки фарм не учитываем, поэтому остальные 80 баллов пересчитываем в 100, а порог обзора — 2 в минуту.`}),D.jsx(`p`,{children:`При нуле смертей для расчёта KDA используем делитель 1. Урон и его доля учитывают только урон по чемпионам.`})]})})]})}var R=[{type:``,label:`Все`},{type:`Турнирная игра`,label:`Турнирные`,Icon:_},{type:`Одиночная игра`,label:`Одиночные`,Icon:y},{type:`Скрим`,label:`Скримы`,Icon:a}],z=new Intl.NumberFormat(`ru`),B=e=>P[e]??`Без роли`,V;function H({id:e,name:t}){let[n,b]=T.useState(!1);if(!e)return D.jsx(`span`,{"aria-hidden":`true`});let i=t||`Предмет `+e;return n?D.jsx(`span`,{title:i,"aria-label":i,children:t?.slice(0,2)||e}):D.jsx(`img`,{alt:i,title:i,src:O+`/img/item/`+e+`.png`,onError:()=>b(!0)})}function U({side:e,peak:t,items:n,account:b}){return D.jsxs(`div`,{role:`group`,className:`game-team`,"data-win":e.win,"aria-label":e.team.name,children:[D.jsxs(`div`,{className:`team-summary`,children:[D.jsxs(`h4`,{children:[D.jsx(`span`,{className:`team-result`,children:e.win?`Победа`:`Поражение`}),` `,D.jsx(`span`,{"data-side":e.team.color,children:e.team.name})]}),D.jsxs(`span`,{children:[`Золото `,D.jsx(`b`,{children:z.format(e.gold)})]}),D.jsxs(`span`,{children:[`Башни `,D.jsx(`b`,{children:e.towers??`—`})]}),D.jsxs(`span`,{children:[`Драконы `,D.jsx(`b`,{children:e.dragons??`—`})]}),D.jsxs(`span`,{children:[`Бароны `,D.jsx(`b`,{children:e.barons??`—`})]})]}),D.jsxs(`table`,{"aria-label":`Статистика игроков · `+e.team.name,children:[D.jsx(`thead`,{children:D.jsxs(`tr`,{children:[D.jsx(`th`,{children:`Игрок`}),D.jsx(`th`,{children:`Оценка`}),D.jsx(`th`,{children:`У / С / П`}),D.jsx(`th`,{children:`Урон`}),D.jsx(`th`,{children:`Золото`}),D.jsx(`th`,{children:`Фарм`}),D.jsx(`th`,{children:`Обзор`}),D.jsx(`th`,{children:`Предметы`})]})}),D.jsx(`tbody`,{children:e.players.map(e=>{let{champion:i,role:a,self:_,level:y}=e,m=e.name||_&&b||i.name;return D.jsxs(`tr`,{"data-self":_,children:[D.jsx(`th`,{scope:`row`,children:D.jsxs(`div`,{className:`lineup-player`,children:[D.jsxs(`div`,{className:`portrait-level`,children:[D.jsx(I,{...i}),D.jsx(`small`,{children:y})]}),D.jsxs(`div`,{children:[D.jsx(`strong`,{children:m}),_&&D.jsx(`em`,{children:`Вы`}),D.jsxs(`small`,{children:[m!==i.name&&i.name+` · `,B(a)]})]})]})}),D.jsxs(`td`,{className:`player-grade`,children:[D.jsx(`small`,{children:`Оценка `}),D.jsx(`b`,{children:e.score})]}),D.jsxs(`td`,{className:`player-kda`,children:[D.jsxs(`b`,{children:[e.kills,` / `,e.deaths,` / `,e.assists]}),D.jsxs(`small`,{children:[A.format(e.kda),` KDA · `,j(e.participation),` уч.`]})]}),D.jsxs(`td`,{className:`player-damage`,children:[D.jsx(`small`,{className:`mobile-metric`,children:`Урон `}),z.format(e.damage),` `,D.jsx(`span`,{children:j(e.share)}),D.jsx(`div`,{"aria-hidden":`true`,children:D.jsx(`i`,{style:{width:j(e.damage/t)}})})]}),D.jsxs(`td`,{className:`player-gold`,children:[D.jsx(`small`,{className:`mobile-metric`,children:`Золото `}),z.format(e.gold)]}),D.jsxs(`td`,{className:`player-farm`,children:[e.cs,` CS`,D.jsxs(`small`,{children:[A.format(e.csPerMinute),`/мин`]})]}),D.jsxs(`td`,{className:`player-vision`,children:[D.jsx(`small`,{className:`mobile-metric`,children:`Обзор `}),e.vision]}),D.jsx(`td`,{className:`player-items`,children:D.jsx(`div`,{children:e.items.map((e,t)=>D.jsx(H,{id:e,name:n[e]?.name},t+`-`+e))})})]},e.id??i.id)})})]})]})}function W({game:e}){let{sides:t,me:n,account:b}=e,i=Math.max(1,...t.flatMap(e=>e.players.map(e=>e.damage))),[a,_]=T.useState({});return T.useEffect(()=>{(V??=fetch(O+`/data/ru_RU/item.json`).then(e=>e.json()).then(e=>e.data||{}).catch(()=>({}))).then(_)},[]),D.jsxs(`div`,{className:`details`,children:[t.map(e=>D.jsx(U,{side:e,items:a,peak:i,account:b},e.team.name)),D.jsxs(`div`,{className:`grade-details`,children:[D.jsxs(`h4`,{children:[`Ваша оценка · `,n.score,` из 100`]}),D.jsx(`ul`,{children:n.points.map(({name:e,value:t,max:n})=>D.jsxs(`li`,{children:[e,` `,D.jsxs(`strong`,{children:[t,`/`,n]})]},e))})]})]})}function G({game:e}){let[t,n]=T.useState(!1),{me:i}=e,a=T.useId(),{Icon:_}=R.find(t=>t.type===e.type);return D.jsxs(`li`,{className:`match t-acc`,"data-win":e.win,"data-open":t,children:[D.jsxs(`button`,{type:`button`,className:`match-row`,"aria-expanded":t,"aria-controls":a,onClick:()=>n(!t),children:[D.jsxs(`span`,{className:`who`,children:[D.jsx(I,{...i.champion}),D.jsxs(`span`,{className:`pair`,children:[D.jsx(`strong`,{children:i.champion.name}),D.jsx(`span`,{children:B(i.role)})]})]}),D.jsxs(`span`,{className:`game-mode`,children:[D.jsx(_,{"aria-hidden":`true`}),D.jsx(`span`,{children:e.type}),D.jsx(`small`,{children:M(e.seconds)})]}),D.jsxs(`span`,{className:`pair result`,children:[D.jsx(`strong`,{children:e.win?`Победа`:`Поражение`}),D.jsx(`span`,{children:e.when})]}),D.jsxs(`span`,{className:`pair kda`,children:[D.jsxs(`strong`,{children:[i.kills,` / `,i.deaths,` / `,i.assists]}),D.jsxs(`span`,{children:[A.format(i.kda),` KDA`]})]}),D.jsxs(`span`,{className:`pair farm`,children:[D.jsxs(`strong`,{children:[i.cs,` CS`]}),D.jsxs(`span`,{children:[A.format(i.csPerMinute),` / мин`]})]}),D.jsxs(`span`,{className:`score`,children:[D.jsx(`strong`,{children:i.score}),D.jsx(`arc-progress`,{value:i.score,size:`md`,"aria-hidden":`true`})]}),D.jsx(`span`,{className:`t-acc-chevron`,children:D.jsx(b,{"aria-hidden":`true`})})]}),D.jsx(`div`,{id:a,className:`t-acc-panel`,inert:!t,children:D.jsx(`div`,{className:`t-acc-panel-inner`,children:t&&D.jsx(W,{game:e})})})]})}function K(){let{state:e,now:t}=w(),n=T.useMemo(()=>S(e,t).map(e=>({...e,when:N.format(new Date(e.date+`T00:00Z`))+`, `+e.time})),[e,t]);return D.jsx(Y,{games:n,demo:!0})}var q=new Intl.DateTimeFormat(`ru`,{day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`,timeZone:`Europe/Moscow`});function J({solo:e=[],loading:t}){let n=T.useMemo(()=>e.map(e=>x({...e,type:`Одиночная игра`,when:q.format(e.started)})),[e]);return D.jsx(Y,{games:n,loading:t})}function Y({games:e,demo:t,loading:n}){let[i,a]=T.useState(``),[_,y]=T.useState(!1),m=i?e.filter(e=>e.type===i):e,g=i===`Турнирная игра`?`Турнирных игр пока нет. Они появятся после подключения результатов турниров.`:n?`Загружаем игры…`:`Среди загруженных матчей нет одиночных игр.`;return D.jsxs(`section`,{className:`history`,"aria-labelledby":`history-title`,children:[D.jsxs(`div`,{className:`history-head`,children:[D.jsx(`h2`,{id:`history-title`,children:`Последние игры`}),D.jsx(L,{})]}),D.jsx(`p`,{className:`history-demo`,children:t?`Демоданные · Матчи и показатели игроков вымышлены.`:`До 20 последних матчей Solo/Duo по всем аккаунтам · Время МСК`}),D.jsx(`div`,{className:`game-filters`,role:`group`,"aria-label":`Тип игры`,children:R.map(t=>{let n=t.type?e.filter(e=>e.type===t.type).length:e.length;return!n&&t.type===`Скрим`?null:D.jsxs(`button`,{type:`button`,"aria-pressed":i===t.type,onClick:()=>{a(t.type),y(!1)},children:[t.label,` `,D.jsx(`span`,{children:n})]},t.label)})}),m.length?D.jsxs(D.Fragment,{children:[D.jsxs(`div`,{className:`match-head`,children:[D.jsx(`span`,{children:`Чемпион`}),D.jsx(`span`,{children:`Тип игры`}),D.jsx(`span`,{children:`Итог`}),D.jsx(`span`,{children:`У / С / П`}),D.jsx(`span`,{children:`Фарм`}),D.jsx(`span`,{children:`Оценка`})]}),D.jsx(`ul`,{className:`matches`,children:(_?m:m.slice(0,F)).map(e=>D.jsx(G,{game:e},JSON.stringify([e.id,e.account])))}),m.length>F&&D.jsxs(`arc-button`,{variant:`ghost`,class:`all-games`,onClick:()=>y(!_),children:[_?`Свернуть`:(i?`Показать все`:`Все игры`)+` (`+m.length+`)`,D.jsx(b,{slot:`suffix`,"data-up":_||void 0})]})]}):D.jsx(`p`,{className:`history-empty`,role:`status`,children:g})]})}export{K as DemoHistory,J as History};