(function(){const o=document.createElement("link").relList;if(o&&o.supports&&o.supports("modulepreload"))return;for(const e of document.querySelectorAll('link[rel="modulepreload"]'))s(e);new MutationObserver(e=>{for(const n of e)if(n.type==="childList")for(const d of n.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&s(d)}).observe(document,{childList:!0,subtree:!0});function r(e){const n={};return e.integrity&&(n.integrity=e.integrity),e.referrerPolicy&&(n.referrerPolicy=e.referrerPolicy),e.crossOrigin==="use-credentials"?n.credentials="include":e.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(e){if(e.ep)return;e.ep=!0;const n=r(e);fetch(e.href,n)}})();function B(){const t=document.getElementById("appearance"),o=matchMedia("(prefers-color-scheme: dark)");let r=!0;try{r=!["light","dark"].includes(localStorage.getItem("rgd-appearance")??localStorage.getItem("theme"))}catch{}function s(e,n=!1){if(!["dark","light"].includes(e))return;const d=e==="dark";if(document.documentElement.dataset.theme=e,t.setAttribute("aria-pressed",String(d)),t.title=d?"Use light mode":"Use dark mode",n){r=!1;try{localStorage.setItem("rgd-appearance",e)}catch{}}W(d)}t.addEventListener("click",()=>s(document.documentElement.dataset.theme==="light"?"dark":"light",!0)),o.addEventListener("change",e=>{r&&s(e.matches?"dark":"light")}),s(document.documentElement.dataset.theme)}function W(t){const o=document.querySelector(".lead canvas").getContext("2d");o.setTransform(3,0,0,3,0,0),o.clearRect(0,0,500,420);let r=154;function s(){return r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296}function e(l,i,f){o.beginPath(),o.arc(l,i,f,0,Math.PI*2),o.fill()}function n(l,i,f,y,b,w){o.lineWidth=b,o.strokeStyle=w,o.beginPath(),o.moveTo(l,i),o.lineTo(f,y),o.stroke()}for(const l of[26,474])for(const i of[40,388])n(l-5,i,l+5,i,1,"#797975"),n(l,i-5,l,i+5,1,"#797975");for(let l=0;l<12e3;l++){const i=s()*144,f=(s()-.5)*24;o.fillStyle=t?"#ff7248":"#d6330d",s()<.18+.42*Math.pow(f/12,2)+.2*Math.cos(.85*i)&&e(250+f+2*Math.sin(i/26),21+i,.65*s()+.26)}for(const l of[-1,1]){let f=function(y,b,w,x,h,M){const u=t?M>3?"#ff916e":"#fc7b51":M>3?"#c5310e":"#df4019";o.lineCap="round",n(y,b,w,x,h*1.25,u),n(y,b,w,x,h*.73,t?"#171916":"#faf9f4");for(let S=0;S<h*14;S++){const k=s();o.fillStyle=u,e(y+(w-y)*k+h*(s()-.5),b+(x-b)*k+h*(s()-.5),s()*.78)}if(!M)return;let g=Math.atan2(x-b,w-y),L=Math.hypot(x-b,w-y);for(let S of[-1,1]){let k=g+S*(.23+s()*.67),H=L*(.58+s()*.24);const c=w+Math.cos(k)*H,v=x+Math.sin(k)*H;o.isPointInPath(i,(250+c*l)*3,v*3)&&f(w,x,c,v,h*.65,M-1)}};var d=f;o.save(),o.translate(250,0),o.scale(l,1);const i=new Path2D("M42 92 C61 39 96 32 126 65 C181 126 207 227 210 310 C211 361 201 396 168 381 Q134 364 91 357 "+(l<0?"C44 347 17 341 18 294 Q22 243 27 179":"C67 352 55 341 72 303 Q83 280 51 249 Q15 218 27 179")+" Q28 128 42 92Z");o.save(),o.clip(i),o.fillStyle=t?"#ff7047":"#df3510";for(let y=0;y<118e3;y++){const b=s()*215,w=s()*390;let x=.21+.56*((b-113)/98)**2+.24*((w-226)/175)**2+.09*Math.sin(w/13+b/46)+.08*Math.sin(b/10+w/40)+.24*Math.exp(-((b-70)**2+(w-190)**2)/3e3);x+=.5*Math.exp(-Math.abs(w-208-.53*b)/5),l<0&&(x+=.38*Math.exp(-Math.abs(w-206+.07*b)/4)),s()<x&&e(b,w,s()*.84+.24)}o.restore(),f(0,159,58,198,14,0),f(51,194,75,144,7,6),f(59,197,117,177,6,6),f(56,197,96,238,9,0),f(94,236,154,236,6,5),f(94,236,112,299,7,6),f(101,262,l<0?62:90,312,4,5),o.restore()}}function J(t,o){const r=[["Study planner","Project team · Fall 2024","CourseCompanion","My teammates and I built a study planner that pulled due dates from Canvas and blocked off study time in Google Calendar. We took second place at MDST’s project showcase."],["GitHub guide","VP of Education · 2025–26","The first pull request","I wrote a GitHub guide for new members. It walks through picking an issue, submitting a change and getting it merged. Our team trained over 100 students."],["Data Science Night","MIDAS × MDST · Dec 3, 2026","Data Science Night",'As MDST president, I helped organize the event with the <a href="https://midas.umich.edu/about/">Michigan Institute for Data and AI in Society</a>. Master’s students presented their research alongside our project teams.']],s=[["EEG patterns","Student poster · MDST EEG Cognitive Modelling","Which brain waves differed?","The team compared EEG recordings from 121 people with and without a history of alcoholism. In several brain regions, the control group showed stronger delta and theta waves."],["World Cup goals","Student poster · MDST Sports Analysis","Can past matches predict goals?","The team used the 2018 and 2022 World Cup qualifiers to predict each European team’s goal total in the 2026 qualifiers. On average, their predictions were off by about six goals per team."]],e=(a,p)=>Array.from({length:a},($,E)=>p(E)).join(""),n=[150,450,750],d="M-117 292V150a117 117 0 0 1 234 0V292Z",l=a=>n.map((p,$)=>`<g transform="translate(${p} 0)">${a($)}</g>`).join("");function i(a,p,$,E,Q){const I=["#1a5660","#943429","#37416b","#a24f23","#245d69"][Q%5],j=['<path d="M-34 -42L-21 -55L-8 -51L9 -76L20 -67L33 -82" stroke-width="5" fill="none"/>',e(6,G=>`<rect x="${-33+G*12}" y="${-43-(G*23+6)%39}" width="8" height="${(G*23+6)%39+5}"/>`),'<circle cy="-61" r="24" fill="none" stroke-width="12" stroke-dasharray="103 48"/><circle cy="-61" r="24" fill="none" stroke="#dc8d35" stroke-width="12" stroke-dasharray="41 110" stroke-dashoffset="-107"/>',e(31,G=>`<circle cx="${G*2-32}" cy="${-44-G-G*23%21}" r="2.8"/>`)][Q%4];return`<g transform="translate(${a} ${p}) scale(${$}) skewY(${E})">
      <path d="M-114 -1H114L122 66H-127Z" fill="#201c2a"/>
      <path d="M-109 1L-122 59M-82 0L-91 63M-65 5L-68 60M64 0L72 62M106 0L117 61" stroke="#3a3240" stroke-width="5"/>
      <path d="M-100 -24H100L116 -3H-116Z" fill="#b57448"/>
      <path d="M-116 -3H116" stroke="#f2b860" stroke-width="5"/>
      <path d="M-95 -144H95V-17H-95Z" fill="#f8e7c3" stroke="#483543" stroke-width="3"/>
      <path d="M-95 -144L-49 -139V-22L-95 -17ZM95 -144L49 -139V-22L95 -17Z" fill="#ccb693"/>
      <path d="M-90 -137H90V-108H-90Z" fill="${I}"/>
      <path d="M-76 -126h99M-76 -118h56" stroke="#ffedc6" stroke-width="4"/>
      <circle cx="73" cy="-123" r="8" fill="#f1af4b"/>
      <g stroke="${I}" fill="${I}">${j}</g>
      ${[-86,55].map(G=>`<path d="M${G} -97h29M${G} -67h25" stroke="${I}" stroke-width="5"/>${e(8,R=>`<path d="M${G} ${-88+R*6+(R>2?10:0)}h${R%3?29:20}" stroke="#846a55" stroke-width="2.6"/>`)}`).join("")}
      <path d="M-48 -138V-24M48 -138V-24" stroke="#66402a" stroke-width="2" opacity=".42"/>
      <path d="M-39 -29H35" stroke="#ba965f" stroke-width="3"/>
    </g>`}const f=(a,p,$)=>{let E="";for(let Q=0;Q<=p;Q+=1.25){const I=Q/p,j=(Math.sin(I*30+$)*.27+Math.sin(I*51+$*5)*.44+Math.sin(I*116+$*2)*.18+Math.cos(I*97-$*3)*.21+Math.sin(I*7+$*7)*.11)*a*(1+.32*Math.sin(13*I+$*2));E+=(Q?"L":"M")+Q+" "+j.toFixed(1)}return E},y=`<g stroke-linecap="round" stroke-linejoin="round">
    <g transform="translate(80 79)">
      <path d="M-14 -59L0 -71L14 -59M-58 -16Q-76 -23 -68 -3T-56 14M58 -16Q76 -23 68 -3T56 14" stroke="#604456" fill="none" stroke-width="3.5"/>
      <circle r="60" fill="#f4d39b" stroke="#604456" stroke-width="3"/>
      <g fill="#d97c49"><ellipse rx="33" ry="24" cy="-23"/><ellipse rx="24" ry="29" cx="-29" cy="1"/><ellipse rx="24" ry="29" cx="29" cy="1"/></g>
      <ellipse rx="20" ry="16" cy="-25" fill="#ad422c"/>
      ${[8,12,20,24].map((a,p)=>e(a,$=>`<circle cx="${(Math.cos(($+.5)*6.283/a)*(11+p*14)).toFixed(1)}" cy="${(Math.sin(($+.5)*6.283/a)*(11+p*14)).toFixed(1)}" r="3" fill="#382f40"/>`)).join("")}
    </g>
    ${e(7,a=>`<path d="M173 ${15+a*21}h264" fill="none" stroke="#a99882" stroke-width=".65"/>`)}
    ${e(12,a=>`<path d="M${173+a*24} 15v126" stroke="#a99882" stroke-width=".65"/>`)}
    ${["#b94428","#185960","#94612c","#343955"].map((a,p)=>`<path class="eeg-trace" transform="translate(173 ${30+p*32})" d="${f(12,264,p+1)}" stroke="${a}" stroke-width="2.8" fill="none" pathLength="1"/>`).join("")}
  </g>`,b=`<g>
    <path d="M0 0H241V153H0Z" fill="#175352"/>
    ${e(5,a=>`<path d="M${a*48} 0h24v153h-24Z" fill="#397565"/>`)}
    <g stroke="#faf0ce" stroke-width="2" fill="none">
      <path d="M8 8H233V145H8ZM120.5 8V145M8 36H43V117H8M233 36H198V117H233M8 57H21V96H8M233 57H220V96H233"/>
      <circle cx="120.5" cy="76.5" r="22"/><circle cx="120.5" cy="76.5" r="1"/>
      <path d="M43 61Q57 76.5 43 92M198 61Q184 76.5 198 92"/>
    </g>
    <g fill="#ffd787">${[[27,75],[65,34],[65,71],[60,112],[95,126],[107,87],[98,31],[141,49],[150,94],[181,36],[180,108]].map(([a,p])=>`<circle cx="${a}" cy="${p}" r="5"/>`).join("")}</g>
    <path class="md-play" d="M65 71L107 87L141 49L180 108L230 75" stroke-dasharray="5 4" fill="none" stroke-width="2.5" stroke="#ffbc5c"/>
    <g fill="#bf472c" stroke="#f7e7bf" stroke-width="1">${[[121,60],[145,116],[168,81],[128,25],[196,52],[217,91],[180,129]].map(([a,p])=>`<circle cx="${a}" cy="${p}" r="5"/>`).join("")}</g>
    <g transform="translate(346 76) rotate(-15)" fill="#f4e6c8" stroke="#1a4145" stroke-width="3" stroke-linejoin="round">
      <circle r="69"/>
      <path d="M0 -27L26 -8L16 22H-16L-26 -8ZM-15 -67L0 -51L15 -67ZM-67 -16L-49 -15L-43 -39L-54 -42ZM67 -16L49 -15L43 -39L54 -42ZM-49 48L-30 41L-24 61L-36 59ZM49 48L30 41L24 61L36 59Z" fill="#1a4145"/>
      <path d="M0 -27V-51M26 -8L49 -15M-26 -8L-49 -15M-16 22L-30 41M16 22L30 41M-30 41L-54 28L-49 -15M30 41L54 28L49 -15M-43 -39L-22 -51L0 -51L22 -51L43 -39M-24 61H24M54 28L64 26M-54 28L-64 26" fill="none"/>
    </g>
  </g>`,w=[["EEG patterns","#65354b",y],["World Cup goals","#164c50",b]],x=a=>{const[p,$,E]=w[a];return`<g class="md-print md-print-${a}">
      <g transform="translate(${a?608:20} ${a?226:198}) skewY(${a?-6:6})">
        <path d="M-18 181H289L309 266H-38Z" fill="#1a1a2a"/>
        <path d="M10 187L-5 246M55 187L50 246M235 187L242 246M266 187L276 246" fill="none" stroke="#33293b" stroke-width="6"/>
        <path d="M-4 143H277L302 185H-30Z" fill="#b07346"/>
        <path d="M-30 185H302" stroke="#efb466" stroke-width="5"/>
        <path d="M-5 165H280" stroke="#693e32" stroke-width="4"/>
        <path d="M0 0H272V165H0Z" fill="#ffeac4" stroke="#372535" stroke-width="4"/>
        <path d="M6 7H266V48H6Z" fill="${$}"/>
        <text x="16" y="36" font-family="Georgia,serif" font-size="25" font-weight="bold" fill="#fff0ce">${p}</text>
        <g transform="translate(14 58) scale(.56)">${E}</g>
        <path d="M13 153H258" stroke="#c69155" stroke-width="2.4"/>
      </g></g>`},h=`
    <g opacity=".78">${e(17,a=>i(15+a*55,302+a%3*3,.241,0,a))}</g>
    <g opacity=".94">${e(8,a=>i(a<4?a*112+32:a*112+86,319+a%2*4,.46,a<4?3:-3,a+6))}</g>
    ${e(4,a=>i([76,284,616,824][a],363-(a%3?11:0),.79,a<2?5:-5,a+3))}
    ${x(0)}${x(1)}
    <g transform="translate(450 0)">
      <path d="M-44 339L-73 409M44 339L73 409M0 340V398" stroke="#271827" stroke-width="12"/>
      <path d="M-44 339L-73 409M44 339L73 409" stroke="#ac693d" stroke-width="4"/>
      <rect x="-82" y="203" width="164" height="163" fill="#902b18" stroke="#ffd58a" stroke-width="4"/>
      <g text-anchor="middle" fill="#fff1cf" font-family="Georgia,serif" font-weight="bold">
       <text y="249" font-size="38">DATA</text><text y="284" font-size="29">SCIENCE</text><text y="321" font-size="35">NIGHT</text>
      </g>
      <path d="M-66 331H66" stroke="#f6b766" stroke-width="1.5"/>
      <text x="0" y="352" font-family="Arial,sans-serif" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffdf9c">MIDAS × MDST</text>
    </g>`,M=`
   <g font-family="Arial,sans-serif" font-size="20" font-weight="bold" fill="#27364a">
    <text x="224" y="237">Canvas</text><text x="480" y="237">Google Calendar</text>
    ${e(3,a=>`<g transform="translate(225 ${260+a*33})"><circle cx="6" r="6" fill="${["#c64426","#1d6969","#a37027"][a]}"/><path d="M22 0h${94-a*10}" stroke="#635444" stroke-width="6"/></g>`)}
    <path d="M376 291H438M423 276L438 291L423 306" fill="none" stroke="#b54124" stroke-width="5"/>
    <path d="M480 250H671V342H480ZM480 281H671M480 312H671M528 250V342M576 250V342M624 250V342" stroke="#bd9c6e" stroke-width="2" fill="none"/>
    <g class="md-times"><path d="M483 254h42v23h-42ZM579 285h42v23h-42Z" fill="#c64426"/><path d="M531 285h42v23h-42ZM627 254h41v23h-41Z" fill="#1d6969"/><path d="M531 316h90v22h-90Z" fill="#bd8429"/></g>
   </g>`,u=`
   <path d="M251 269H644" fill="none" stroke="#184d59" stroke-width="7"/>
   <path class="md-branch" pathLength="1" d="M280 269C327 269 315 328 365 328H494C546 328 525 269 579 269" fill="none" stroke="#ce4627" stroke-width="7"/>
   ${[280,390,466,579].map((a,p)=>`<circle cx="${a}" cy="${p%3?328:269}" r="10" fill="#ffedc9" stroke="${p%3?"#ce4627":"#184d59"}" stroke-width="6"/>`).join("")}
   <g font-family="Arial,sans-serif" font-size="21" fill="#27364a" text-anchor="middle" font-weight="bold">
     <text x="280" y="243">Issue</text><text x="429" y="311">Pull request</text><text x="579" y="243">Merge</text>
   </g>`,g=(a,p)=>`<g class="md-sheet">
   <path d="M180 361H720L753 446H147Z" fill="#171828"/>
   <path d="M181 380H719L746 401H154Z" fill="#ac663e"/><path d="M154 401H746" stroke="#f2bf71" stroke-width="4"/>
   <rect x="186" y="134" width="528" height="248" fill="#f7e8c5" stroke="#2e2430" stroke-width="5"/>
   <rect x="196" y="144" width="508" height="62" fill="#183947"/>
   <text x="224" y="186" font-size="34" font-family="Georgia,serif" fill="#fff1d1">${a}</text>
   <path d="M222 359H678" stroke="#9c6946" stroke-width="2"/>${p}</g>`;function L(a){return`<g class="md-place">
      <g class="md-pool">
       <path d="M-35 72L-149 392Q0 443 149 392L35 72Z" fill="url(#md-beam)"/>
       <ellipse cy="398" rx="149" ry="35" fill="url(#md-glow)"/>
       ${e(31,p=>`<circle cx="${p*91%163-81}" cy="${119+p*73%193}" r="${p%3*.5+.6}" fill="#ffe4a1"/>`)}
      </g>
      <g stroke="#c59554" stroke-width="2.2" fill="none">
        <path d="M0 0V74M-48 70Q0 122 48 70M-33 61Q0 97 33 61M-45 73L0 23 45 73M-29 64L0 27 29 64"/>
        <circle cy="22" r="5" fill="#ecc974"/><path d="M0 92l5 9-5 9-5-9Z" fill="#faad56"/>
      </g>
      ${[-47,-31,0,31,47].map(p=>`<g transform="translate(${p} ${p===0?73:Math.abs(p)===31?51:60})"><circle class="md-fire" r="31" fill="url(#md-glow)"/><path d="M0 -11Q12 8 0 9Q-10 8 0 -11" fill="#ffedb7"/><path d="M-6 9h12" stroke="#db974b" stroke-width="4"/></g>`).join("")}
    </g>`}const S=`<svg viewBox="0 0 900 446" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="md-sky" x2="0" y2="1"><stop stop-color="#101b35"/><stop offset=".46" stop-color="#344776"/><stop offset=".74" stop-color="#ba6a62"/><stop offset="1" stop-color="#ffbf68"/></linearGradient>
    <linearGradient id="md-beam" x2="0" y2="1"><stop stop-color="#ffc348" stop-opacity=".1"/><stop offset="1" stop-color="#ffc56e" stop-opacity=".4"/></linearGradient>
    <radialGradient id="md-glow"><stop stop-color="#ffe295" stop-opacity=".92"/><stop offset="1" stop-color="#ffb039" stop-opacity="0"/></radialGradient>
    <pattern id="md-wood" width="78" height="22" patternUnits="userSpaceOnUse"><path d="M0 0L39 11L78 0M0 11L39 22L78 11M39 11V22" fill="none" stroke="#c68c61" opacity=".34" stroke-width="1.2"/></pattern>
    <clipPath id="md-glass">${n.map(a=>`<path transform="translate(${a} 0)" d="${d}"/>`).join("")}</clipPath>
    <filter id="md-grain" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs>
  <rect width="900" height="446" fill="#141c2e"/>
  <path d="M0 326H900V446H0Z" fill="#633942"/><path d="M0 326H900V446H0Z" fill="url(#md-wood)"/>
  <path d="M0 300H900M0 320H900" stroke="#926045" stroke-width="3"/>
  ${l(()=>`<path d="${d}" stroke="#77503d" stroke-width="22"/><path d="${d}" stroke="#19263d" stroke-width="17"/><path d="${d}" stroke="#f1b366" stroke-width="4"/>`)}
  <g clip-path="url(#md-glass)">
    <rect width="900" height="292" fill="url(#md-sky)"/>
    ${e(135,a=>`<circle cx="${a*77%901}" cy="${39+a*41%147}" r="${a%3*.55+.4}" fill="#ffebc5"/>`)}
    <circle cx="817" cy="107" r="45" fill="url(#md-glow)" opacity=".42"/><circle cx="817" cy="107" r="21" fill="#ffeec5"/>
    <path d="M0 210L88 190L181 221L302 197L455 180L587 210L783 188L900 211V310H0Z" fill="#734351"/>
    ${e(27,a=>`<g transform="translate(${a*35} ${204+a*31%45})"><path d="M0 0L15 -12H29L40 0V80H0Z" fill="#232644"/><path d="M8 10v7M17 10v7M26 10v7" stroke="#fbb65e" stroke-width="4"/></g>`)}
    <g transform="translate(494 102)">
      <path d="M-24 140V45H-20V20H-14L0 -13L14 20H20V45H24V140Z" fill="#18233c"/>
      <path d="M-19 21H20M-20 46H20M0 -20V-9" stroke="#edab64" stroke-width="2"/>
      ${e(5,a=>`<path d="M${a*7-14} 24v17" stroke="#e4a75b" stroke-width="3"/>`)}
      <circle cy="65" r="13" fill="#ffe3a2"/><path d="M0 55V65L8 69" fill="none" stroke="#192137" stroke-width="2.5"/>
    </g>
  </g>
  ${l(()=>'<path d="M-117 150H117M-117 200H117M0 34V288M-86 71L0 150L86 71M-58 47V285M58 47V285" stroke="#131e35" stroke-width="6" fill="none"/><path d="M-133 290H133" stroke="#cb8958" stroke-width="5"/>')}
  ${l(L)}
  <g class="md-gallery">${h}</g>
  ${g("CourseCompanion",M)}${g("GitHub guide",u)}
  ${w.map(([a,p,$])=>g(a,`<g transform="translate(249 214) scale(.9)">${$}</g>`).replace('fill="#183947"','fill="'+p+'"')).join("")}
  <rect width="900" height="446" filter="url(#md-grain)" opacity=".15" style="mix-blend-mode:soft-light"/>
  </svg>`;t.innerHTML=`
  <div class="rgd-night"><div class="md-spread">
    <figure><div class="md-room">
      <div class="md-stage">
        ${S}
        ${s.map(([a],p)=>`<button type="button" class="md-target" data-spot="${p}" aria-label="View student poster on ${a}" aria-expanded="false"><span aria-hidden="true">+</span></button>`).join("")}
        <button type="button" class="md-back" hidden aria-label="Return to the ballroom"><span aria-hidden="true">← Room</span></button>
      </div>
      <div class="md-actions" role="group" aria-label="Explore my roles at MDST">${r.map(([a])=>`<button type="button">${a}</button>`).join("")}</div>
    </div>
    <figcaption><b>Fig. ${o}</b><span class="md-label"></span></figcaption></figure>
    <div><div class="md-copy" aria-live="polite" aria-atomic="true">${[...r,...s].map(([,a,p,$],E)=>`<div><div class="md-kicker">${a}</div><h4 class="md-name">${p}</h4>${E===2?'<div class="md-counts"><span><strong>30+</strong> posters</span><span><strong>150</strong> attendees</span></div>':""}${$}</div>`).join("")}</div>
    </div>
  </div></div>`;const k=t.querySelectorAll(".md-actions button"),H=t.querySelectorAll(".md-sheet"),c=t.querySelector(".md-gallery"),v=t.querySelectorAll(".md-copy>div"),m=t.querySelectorAll(".md-target"),A=t.querySelector(".md-back");let V=2;function T(a){const p=a>2,$=V;V=a,t.querySelector(".md-label").textContent=["CourseCompanion · Illustration","GitHub guide · Illustration","Michigan League Ballroom","EEG · Illustration","World Cup · Illustration"][a],c.classList.toggle("away",a!==2),H.forEach((E,Q)=>E.classList.toggle("on",[0,1,3,4][Q]===a)),k.forEach((E,Q)=>E.setAttribute("aria-pressed",String((p?2:a)===Q))),v.forEach((E,Q)=>E.setAttribute("aria-hidden",String(Q!==a))),A.hidden=!p,m.forEach((E,Q)=>{E.hidden=a!==2,E.setAttribute("aria-expanded",String(a===Q+3))}),p?A.focus({preventScroll:!0}):$>2&&a===2&&m[$-3].focus({preventScroll:!0})}k.forEach((a,p)=>a.addEventListener("click",()=>T(p))),m.forEach((a,p)=>a.addEventListener("click",()=>T(p+3))),A.addEventListener("click",()=>T(2)),t.addEventListener("keydown",a=>{a.key==="Escape"&&V>2&&(a.preventDefault(),T(2))}),T(2)}function K(t,o){const r=(c,v)=>Array.from({length:c},(m,A)=>v(A)).join(""),s=[["Verified",2601,"#195458","Once a volunteer confirms a price, a new search can’t overwrite it."],["Estimated",1329,"#884f12","If we can’t find an exact match, we can estimate the price using the median of verified prices in that category."],["For review",1227,"#b83317","We put the 228 flagged records worth $100 or more first in the review queue."]],e=[["Inventory","A volunteer takes a photo and enters the quantity. The app fills in the product name and manufacturer, and the volunteer checks both on their phone.","A carton of 50 pairs of forceps in a camera viewfinder."],["Pricing","Our test data listed one pair of forceps at <strong>$199</strong>. That was the price for a case of 50. We corrected the reference price to <strong>$3.98 per pair</strong>.","Fifty pairs of forceps cost $199 per case. One pair costs $3.98 in this example."],["The Hub","I helped build the Blueprints Hub, where volunteers check flagged prices against supplier listings.","Pricing status for 5,157 inventory records on December 2, 2026."]];function n(c,v){let m="";for(let A=0;A<Math.ceil(c/51);A++){const V=v+A,T=((V*47+27)%103-V)*5;let a="";for(let p=0;p<Math.min(51,c-51*A);p++)a+="M"+(151+V*5)+" "+(77+p*5)+"h.1";m+='<path style="--slide:'+T+'px" d="'+a+'"/>'}return m}const d=`<defs>
    <linearGradient id="bp-steel" x2="0" y2="1">
      <stop stop-color="#f8f6df"/><stop offset=".1" stop-color="#c2d5cc"/><stop offset=".23" stop-color="#4b7072"/><stop offset=".41" stop-color="#aac0b7"/><stop offset=".57" stop-color="#ffffed"/><stop offset=".7" stop-color="#bfccc2"/><stop offset=".84" stop-color="#486068"/><stop offset="1" stop-color="#f5e9c6"/>
    </linearGradient>
    <linearGradient id="bp-rings" x1=".15" y1=".08" x2=".75" y2=".95">
      <stop stop-color="#17393f"/><stop offset=".08" stop-color="#c4d6ca"/><stop offset=".2" stop-color="#fffce6"/><stop offset=".32" stop-color="#819d9e"/><stop offset=".45" stop-color="#244c50"/><stop offset=".5" stop-color="#4b7376"/><stop offset=".58" stop-color="#becfc2"/><stop offset=".85" stop-color="#f6f4e4"/><stop offset="1" stop-color="#375959"/>
    </linearGradient>
    <linearGradient id="bp-window" x2=".85" y2=".6">
      <stop stop-color="#d4d7c5"/><stop offset=".38" stop-color="#f5f0d9"/><stop offset="1" stop-color="#ece2c9"/>
    </linearGradient>
    <linearGradient id="bp-twill" x2="1" y2="1">
      <stop stop-color="#183c42"/><stop offset=".41" stop-color="#275b5a"/><stop offset="1" stop-color="#11383d"/>
    </linearGradient>
    <pattern id="bp-wove" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(14)">
      <path d="M0 .7H5M0 3.2H5" stroke="#b2d4be" stroke-width=".75"/>
      <path d="M.8 0V5M3.3 0V5" stroke="#18333d" stroke-width="1.2"/>
    </pattern>
    <pattern id="bp-hatch" patternUnits="userSpaceOnUse" width="5" height="6" patternTransform="rotate(33)">
      <path d="M1 0V6" stroke="#243639" stroke-width="1" fill="none" opacity=".43"/>
    </pattern>
    <pattern id="bp-specks" patternUnits="userSpaceOnUse" width="51" height="49">
      ${r(38,c=>`<circle cx="${(c*67+c*c)%51}" cy="${(c*13+c*c*2)%49}" r="${c%3*.32+.27}" fill="${c%2?"#184647":"#fffae0"}"/>`)}
    </pattern>
    <g id="bp-handle" stroke-linecap="round" stroke-linejoin="round" stroke="#1c3537">
      <g transform="rotate(8 53 -44)">
        <ellipse cx="53" cy="-44" rx="46" ry="37" fill="none" stroke-width="16"/>
        <ellipse cx="53" cy="-44" rx="46" ry="37" fill="none" stroke="url(#bp-rings)" stroke-width="12"/>
        <ellipse cx="53" cy="-44" rx="40" ry="31" fill="none" stroke="#698989" stroke-width="2.2"/>
        <path d="M5 -49A48 38 0 0 1 79 -76M39 -17Q76 -9 91 -35" fill="none" stroke="#fafbe9" stroke-width="2.8"/>
        <path d="M16 -49Q23 -84 69 -72M88 -14Q39 12 6 -24" fill="none" stroke-width="1.5"/>
      </g>
      <path d="M94 -52Q102 -45 119 -42L309 -12Q325 -10 340 -10L342 5Q316 1 290 -4L120 -29L115 -13H100L102 -27Q97 -30 90 -29L86 -34Q94 -40 94 -52Z" fill="url(#bp-rings)" stroke-width="2.5"/>
      <path d="M96 -48L308 -12L333 -9L320 -5L119 -35Q105 -39 92 -37Z" fill="url(#bp-steel)" stroke-width="1.6"/>
      <path d="M104 -43L283 -13M107 -37L246 -15" stroke="#f8f8ea" stroke-width="1.65" fill="none"/>
      <path d="M100 -31L114 -29L116 -17L100 -14Z" fill="url(#bp-steel)" stroke-width="1.8"/>
      <path d="M102 -21L116 -19L116 -6L112 -5L112 4H108L108 11H103Z" fill="#99adaa" stroke-width="2"/>
      ${r(4,c=>`<path d="M104 ${-16+c*6}h9" stroke-width="1.4"/>`)}
    </g>
    <g id="bp-forceps" stroke-linecap="round" stroke-linejoin="round" stroke="#183634">
      <use href="#bp-handle"/><use href="#bp-handle" transform="scale(1,-1)"/>
      <path d="M299 -10C317 -8 324 -12 345 -12L403 -12Q478 -10 540 -48Q545 -48 544 -42Q480 3 399 3H344L303 6Z" stroke-width="2.6" fill="url(#bp-rings)"/>
      <path d="M300 8L344 0L404 1Q479 1 544 -39L548 -33Q490 10 405 12L345 13Q325 14 300 8Z" fill="url(#bp-steel)" stroke-width="2.7"/>
      <path d="M347 -7L401 -7Q485 -5 540 -44M356 8L404 7Q473 6 531 -29" fill="none" stroke="#ffffea" stroke-width="2.2"/>
      ${r(42,c=>`<path d="M${387+c*3.4} ${-4-Math.pow(c/41,2.35)*28}l2 7" stroke="#284849" stroke-width="1.2"/>`)}
      <path d="M305 -11Q331 -17 349 -10L352 9Q332 17 304 10Z" fill="url(#bp-rings)" stroke-width="2.5"/>
      <circle cx="329" r="9" fill="url(#bp-steel)" stroke-width="1.9"/>
      <circle cx="329" r="4.4" fill="#9db1b0" stroke-width="1.4"/>
      <path d="M325 4l8 -8M308 -8L318 8" stroke-width="1.8"/>
    </g>
    <g id="bp-icon" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="8" cy="9" rx="6" ry="6.8"/><ellipse cx="8" cy="23.5" rx="6" ry="6.8"/>
      <path d="M14 8L50 15.8Q78 18 88 9L90 12Q77 19 50 18L14 24M18 11V22"/>
    </g>
  </defs>`,i=`
    <path d="M0 0H720V432H0Z" fill="url(#bp-twill)"/>
    <path d="M0 0H720V432H0Z" fill="url(#bp-wove)" opacity=".29"/>
    <path d="M-55 152L721 -2L755 201L49 525Z" fill="#2f6660" opacity=".39"/>
    <path d="M-5 110L542 -5M-5 115L559 -5M248 437L732 338M262 439L735 344" stroke="#173f44" stroke-width="3"/>
    <path d="M-5 118L573 -5M273 439L735 347" stroke="#74917d" stroke-dasharray="7 6" stroke-width="2"/>
    <g class="bp-carton" transform="translate(66 107) rotate(-10)">
      <path d="M4 27H581L588 360H6Z" fill="#0c282c" opacity=".48"/>
      <path d="M-3 1H552L570 32V315H10L-3 287Z" fill="#b7aa8e" stroke="#172c32" stroke-width="2.6"/>
      <path d="M-3 280H552L570 315H10Z" fill="#c2b697" stroke="#5d6758" stroke-width="1.6"/>
      <path d="M-3 280H552L570 315H10Z" fill="url(#bp-hatch)"/>
      <path d="M551 0L571 30V315L551 286Z" fill="#827c65"/>
      <path d="M-3 0H552V286H-3Z" fill="url(#bp-window)" stroke="#193938" stroke-width="2.8"/>
      <path d="M-1 12H551V90H-1Z" fill="#145252"/>
      <path d="M1 90H551V96H1Z" fill="#b73619"/>
      <path d="M370 12H551V90H370Z" fill="#b7371e"/>
      <g fill="#fff4dc">
        <text x="24" y="68" font-family="Georgia,serif" letter-spacing="1" font-size="54">FORCEPS</text>
        <text x="394" y="68" font-family="Georgia,serif" font-size="53">50</text>
        <text x="457" y="60" font-family="monospace" font-size="22">/ CASE</text>
      </g>
      <path d="M26 233H525M26 274H525" stroke="#786e5e" stroke-width="1.2"/>
      <g transform="translate(373 240)" stroke="#324648">${r(38,c=>`<path d="M${c*4} 0v27" stroke-width="${c%5===0?3.6:c%3+1}"/>`)}</g>
      <text x="30" y="261" font-family="monospace" font-size="21" letter-spacing="1.8" fill="#214645">ROCH-PEAN</text>
      <path d="M2 0H551V286H2Z" fill="url(#bp-specks)" opacity=".24"/>
      <g transform="translate(12 165) scale(.67)"><use href="#bp-forceps"/></g>
      <g transform="translate(397 124)" stroke="#195458" fill="none" stroke-width="2.6">
        <rect width="119" height="88" rx="3"/>
        ${r(5,c=>`<path d="M14 ${16+c*14}H105" stroke-dasharray="5.7 3.6" stroke-width="6.8"/>`)}
      </g>
      <path class="bp-scan" d="M-1 9H550" stroke="#ffad65" stroke-width="4" fill="none"/>
      <path d="M-2 2H549" stroke="#fffef1" stroke-width="2" fill="none"/>
    </g>
    <path d="M29 79V29H79M641 29H691V79M29 353V403H79M641 403H691V353" stroke="#ffedc9" stroke-width="3.3" fill="none"/>
    <rect width="720" height="432" fill="url(#bp-specks)" opacity=".14"/>`,f=`
    <path d="M0 0H720V432H0Z" fill="#f0e8d3"/>
    <path d="M0 0H720V432H0Z" fill="url(#bp-specks)" opacity=".18"/>
    <g transform="translate(23 21)">
      <path d="M0 0H674M0 390H674M395 0V390" stroke="#7a7e6b" stroke-width="1.25"/>
      <g font-family="monospace" font-size="20" letter-spacing=".9" fill="#274644">
        <text x="12" y="34">CASE OF 50</text>
        <text x="414" y="34" fill="#ac3216">ONE PAIR</text>
      </g>
      <g font-family="Georgia,serif" font-size="71">
        <text x="6" y="107" fill="#164f50">$199</text>
        <text x="409" y="107" fill="#ae3117">$3.98</text>
      </g>
      <path d="M0 124H674" stroke="#7a7e6b" stroke-width="1.25"/>
      ${r(50,c=>`<g transform="translate(${12+c%5*74} ${137+Math.floor(c/5)*24.5}) scale(.7)">
        <use class="bp-unit" href="#bp-icon" style="--order:${c};color:${c===4?"#b33516":"#195458"}"/>
      </g>`)}
      <g class="bp-pair">
        <g transform="translate(446 331) rotate(-36) scale(.46)">
          <use href="#bp-forceps"/>
        </g>

      </g>
    </g>`,y=`<svg x="0" y="0" width="720" height="346" viewBox="0 0 704 391" overflow="visible">
            <defs>
          <pattern id="rgdKraft" width="17" height="23" patternUnits="userSpaceOnUse">
            <rect width="17" height="23" fill="#eddfbd"/>
            <path stroke="#86663d" opacity=".13" d="M2 4l3 1M9 16h1M14 10l2 -1M0 20l3 -2"/>
          </pattern>
        </defs>
        <g transform="rotate(-2 360 191)">
          <path d="M69 94L126 29H685V370H126L69 308Z" fill="#543f21" opacity=".15"/>
          <path d="M64 87L121 22H680V363H121L64 301Z" fill="url(#rgdKraft)" stroke="#b69d75"/>
          <path d="M134 35V350" stroke-dasharray="4 4" stroke="#856f52"/>
          <circle cx="99" cy="194" r="24" fill="#b99556"/>
          <circle cx="99" cy="194" r="13" fill="var(--bp-bg)" stroke="#836d4d" stroke-width="4"/>
          <path d="M-208 -18C40 103 118 175 100 195C77 220 -50 174 -210 363" fill="none" stroke="#8f3117" stroke-width="8"/>
          <path d="M-208 -18C40 103 118 175 100 195C77 220 -50 174 -210 363" fill="none" stroke="#dc734f" stroke-width="5" stroke-dasharray="3 3"/>
          <g fill="#3e382b" font-family="monospace" font-size="20" letter-spacing="1">
            <text x="151" y="55">5,157 RECORDS</text>
            <text x="659" y="55" text-anchor="end">DEC 2, 2026</text>
          </g>
          <path d="M151 65H661M151 339H661" stroke="#79694c"/>
          ${s.map(([,c,v],m)=>`<g class="bp-mark bp-lit" stroke="${v}" stroke-width="3.7" stroke-linecap="round" fill="none">${n(c,[0,51,78][m])}</g>`).join("")}
          ${[148,403,538].map((c,v)=>`<rect class="bp-hit" x="${c}" y="69" width="${[255,135,125][v]}" height="266" fill="transparent"/>`).join("")}
        </g>

  </svg>`;t.innerHTML=`
    <div class="rgd-stock"><div class="bp-layout">
      <div class="copy">
        <div class="bp-intro"><h4>I used to check inventory by hand.</h4>
        <p>I led the five-person team that built our inventory app and worked with MDST students on a pricing tool. Our 12 chapters redistribute over $1 million in medical supplies each year.</p></div>
        <div class="choices" role="group" aria-label="How volunteers handle donated supplies">${e.map(([c])=>`<button type="button">${c}</button>`).join("")}</div>
        <div class="bp-answers switch-stack response" aria-live="polite" aria-atomic="true">${e.map(([,c],v)=>`<div>${c}${v===2?` <span class="switch-stack bp-extra">${s.map(([,,,m])=>`<span>${m}</span>`).join("")}</span>`:""}</div>`).join("")}</div>
      </div>
      <figure>
        <div class="bp-stage">
          <svg viewBox="0 0 720 432" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
            ${d}
            ${[i,f,y].map((c,v)=>`<g class="bp-layer" aria-hidden="${v!==0}">${c}</g>`).join("")}
          </svg>
          <div class="bp-ink" role="group" aria-label="Pricing status for December 2, 2026" hidden>${s.map(([c,v,m])=>`<button type="button" style="--ink-tone:${m}"><span>${v.toLocaleString("en-US")}</span>${c}</button>`).join("")}</div>
        </div>
        <figcaption><b>Fig. ${o}</b><span class="bp-key"></span></figcaption>
      </figure>
    </div></div>`;const b=t.querySelectorAll(".choices button"),w=t.querySelector(".bp-stage"),x=t.querySelector(".bp-stage svg"),h=t.querySelectorAll(".bp-answers>div"),M=t.querySelectorAll(".bp-layer"),u=t.querySelector(".bp-ink"),g=t.querySelectorAll(".bp-ink button"),L=t.querySelectorAll(".bp-mark"),S=t.querySelectorAll(".bp-extra>span");function k(c){g.forEach((v,m)=>{v.setAttribute("aria-pressed",String(m===c)),L[m].classList.toggle("bp-lit",m===c),S[m].setAttribute("aria-hidden",String(m!==c))})}function H(c){u.hidden=c!==2,b.forEach((v,m)=>{v.setAttribute("aria-pressed",String(m===c)),M[m].setAttribute("aria-hidden",String(m!==c)),h[m].setAttribute("aria-hidden",String(m!==c))}),x.setAttribute("viewBox",c===2?"0 0 720 346":"0 0 720 432"),x.setAttribute("aria-label",e[c][2]),x.setAttribute("role","img"),x.removeAttribute("aria-hidden"),w.dataset.scene=c,t.querySelector(".bp-key").textContent=["Label photo · Illustration","Unit price · Example","Pricing review · Dec 2, 2026"][c]}b.forEach((c,v)=>c.addEventListener("click",()=>H(v))),g.forEach((c,v)=>c.addEventListener("click",()=>k(v))),t.querySelectorAll(".bp-hit").forEach((c,v)=>c.addEventListener("click",()=>k(v))),k(2),H(0)}function q(t){return()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296}function D(t,o,r,s=1){t.strokeStyle=r,t.lineWidth=s,t.stroke(new Path2D(o))}function C(t,o,r,s,e,n="#34352f",d="monospace"){t.fillStyle=n,t.font=e+"px "+d,t.fillText(o,r,s)}function O(t,o,r,s){t.beginPath(),t.arc(o,r,s,0,Math.PI*2),t.fill()}function X(t){let o=7921;const r=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296,s=document.createElement("canvas");s.width=600,s.height=380;const e=s.getContext("2d");e.lineCap=e.lineJoin="round";const n=h=>"rgb("+h+","+h+","+h+")";function d(h,M,u=1,g=0){e.globalAlpha=u,e.fillStyle=e.strokeStyle=n(M),g?(e.lineWidth=g,e.stroke(new Path2D(h))):e.fill(new Path2D(h))}function l(h,M,u,g,L,S,k=0){e.save(),e.translate(h,M),e.rotate(k),e.scale(u,g);const H=e.createRadialGradient(0,0,0,0,0,1);H.addColorStop(0,n(L)),H.addColorStop(1,"rgba("+L+","+L+","+L+",0)"),e.fillStyle=H,e.globalAlpha=S,e.fillRect(-1,-1,2,2),e.restore()}const i=s.cloneNode().getContext("2d");function f(h,M=1,u=!1){i.filter=h?"blur("+h+"px)":"none",i.globalAlpha=M,i.globalCompositeOperation=u?"lighter":"source-over",i.drawImage(s,0,0,600,380),e.clearRect(0,0,600,380)}function y(h){for(const M of[-1,1])e.save(),e.translate(300,0),e.scale(M,1),h(M),e.restore()}t.save(),i.fillStyle="#101010",i.fillRect(0,0,600,380),d("M234 -50 Q244 17 137 24 Q-3 21 26 136 L1 410 H95 L106 159 L94 410 H501 L493 151 L516 410 H609 L574 136 Q600 23 455 24 Q356 14 369 -50Z",128),l(300,280,265,430,197,1),y(()=>{l(183,108,76,125,185,.8),l(211,236,35,195,19,.55,-.08),l(105,265,121,75,228,.51,-.35),l(135,355,124,56,211,.75)}),f(5),y(h=>{e.translate(0,h*3);const M="M23 101 C21 56 42 23 70 28 C128 34 163 99 169 157 C181 210 173 290 181 333 C142 301 84 307 46 322 C2 291 26 190 23 101Z";d(M,74),d(M,115,.56,8),l(104,172,90,184,16,.84,-.24),l(122,260,78,100,22,.74),l(68,85,42,89,32,.78,-.39),l(46,192,54,137,151,.75)}),f(3),d("M274 75 C276 121 249 148 268 181 C274 204 234 245 259 291 Q267 306 267 316 L385 323 Q409 292 391 258 C388 234 353 219 356 176 Q358 159 342 145 C365 102 332 93 325 98 L318 49Z",157),l(326,272,87,145,220,.85),l(333,124,22,27,210,.95),d("M115 344 Q152 276 231 293 Q262 296 287 318 L329 329 C388 306 430 291 485 349 L499 401 H102Z",181),l(208,306,101,67,226,.96),l(417,318,84,69,210,.87),l(400,333,40,17,39,.91,-.1),l(307,379,211,55,113,.7),f(1.76),l(301,154,40,342,213,.37);for(let h=0;h<21;h++){const M=h*14+h*h*.28,u=300+Math.sin(h*.37)*2;e.save(),e.translate(u,M),e.scale(.72+h*.032,.91+h*.029),d("M-16 -7 Q0 -4 16 -7 L15 6 Q0 4 -15 6Z",246,.22),d("M-15 5 Q0 3 15 5",251,.28,2);for(const g of[-1,1])l(12*g,1,6,6,95,.45);l(0,0,5,10,255,.47),e.restore()}d("M298 -10 Q301 59 296 109 Q296 134 263 158 M296 119 Q303 138 349 158",42,.52,15),d("M297 119 Q313 139 346 154 M296 119 L269 153",52,.48,8),f(3.2),y(h=>{e.translate(0,h*3);function M(g,L,S,k,H,c){if(c<=0||g>161||L>297||L<44||g<21)return;const v=S+(r()-.5)*.53,m=g+Math.cos(v)*k,A=L+Math.sin(v)*k,V="M"+g+" "+L+" Q"+(g+Math.cos(S)*k*.55)+" "+(L+Math.sin(S)*k*.55)+" "+m+" "+A;d(V,226,.11,H*1.75),d(V,251,.24,H),H>3.5&&d(V,42,.53,H*.51),M(m,A,v,k*(.7+r()*.29),H*.72,c-1),M(m,A,v+(r()>.5?1:-1)*(.4+r()*.83),k*.66,H*.48,c-1)}const u=h===1?154:170;l(46,u,24,44,213,.74),d("M30 "+(u-8)+" q28 -10 29 25 t31 80",216,.42,8),d("M32 "+(u-8)+" q26 -10 29 25 t27 80",50,.56,4);for(let g=0;g<17;g++)l(37+r()*23,u-11+r()*46,4+r()*8,6+r()*15,237,.57);for(let g=0;g<13;g++)M(35+r()*21,u-5+r()*24,g*.25-1.53,18+r()*18,2+r()*2,6);for(let g=0;g<5;g++)M(49+r()*19,u+28,.95+r()*.72,36,3+r()*2,6)}),f(.79,.5),y(h=>{e.translate(0,h*2);function M(u,g,L){d(u,L,.96,g),d(u,L*.47,1,g-2.8)}for(let u=0;u<11;u++){const g=27+u*23+u*u*.44+r()*2,L=[94,126,147,161,172,177,181,180,175,159,122][u],S=31+u*2,k="M14 "+g+" C"+L*.38+" "+(g-16)+" "+(L-18)+" "+(g-6)+" "+L+" "+(g+S);if(M(k,10+u*.41,73-u*1.7),u<9){const H="M"+L+" "+(g+S)+" C"+(L+11)+" "+(g+S+21)+" "+(L-44)+" "+(g+S+50)+" "+L*.33+" "+(g+S+59);M(H,9+u*.29,40-u*2)}}M("M22 79 C59 92 110 36 146 42 Q161 47 174 45",13,102),M("M163 44 Q194 26 226 52 L204 62",10,55),M("M196 65 Q184 140 174 176 Q149 168 136 95 Q143 72 196 65Z",5,36),d("M196 65 Q184 140 174 176 Q149 168 136 95Z",15,.18),M("M210 148 Q204 123 195 106 C177 55 251 43 251 94 Q243 138 247 222",9,45),l(223,93,38,39,48,.59)}),e.globalCompositeOperation="destination-out",l(300,182,66,485,0,1),l(300,175,46,437,0,1),l(303,344,257,93,0,.93),y(()=>{l(105,338,65,47,0,.95),l(247,221,48,100,0,1)}),e.globalCompositeOperation="source-over",f(.94,.98,!0),l(390,217,15,14,249,.85),l(391,217,10,11,255,.95),l(389,216,10,10,255,.87),d("M384 217 Q385 211 390 211 Q398 211 396 219 Q394 224 387 223Z",247,.87),f(1.05),t.drawImage(i.canvas,0,0),t.restore();const b=t.getImageData(0,0,1200,760),w=b.data,x=new Float32Array(1200*760);for(const h of[7,18,52,118]){const M=Math.ceil(1200/h)+1,u=Float32Array.from({length:M*(Math.ceil(760/h)+1)},()=>11*(r()-.5));for(let g=0;g<760;g++){let L=g*1200;const S=g%h/h;let k=Math.floor(g/h)*M;for(let H=0;H<1200;H+=h,k++){let c=u[k]*(1-S)+u[k+M]*S;const v=(u[k+1]*(1-S)+u[k+M+1]*S-c)/h;for(let m=0;m<h&&H+m<1200;m++,c+=v)x[L++]+=c}}}for(let h=0;h<w.length;h+=4){const M=w[h]+x[h/4]+(r()+r()+r()-1.5)*15;w[h]=M,w[h+1]=M,w[h+2]=M}t.putImageData(b,0,0),t.save(),t.fillStyle="#eee",t.font="bold 22px monospace",t.fillText("R",29,46),t.fillText("L",555,46),t.restore()}function _(t,o){const r=q(713);C(t,Math.round(133-122*o)+" lines",34,86,72,"#20231f","Georgia"),C(t,o>.5?"JSON":"SQL",506,77,22,"#be3515");for(let s=0;s<133;s++){const e=Math.floor(s/34),n=122+s%34*6.7,d=Math.round(r()*3)*7,l=39+e*133+d,i=25+r()*72;t.fillStyle="#d8d3c7",t.fillRect(l,n,i,3.7);const f=s<11?1:Math.max(0,Math.min(1,(133-s-122*o)*.45));t.fillStyle=s<11?"#d63814":"#4b4c45",t.fillRect(l,n,i*f,3.7)}}function Y(t,o){const r=q(119);C(t,"0.89",41,117,103,"#20231e","Georgia"),C(t,"AUC",258,113,26,"#a4341b");const s=46,e=510;t.setLineDash([4,4]),D(t,"M500 135V316","#bfb5a6",1.6),t.setLineDash([]);for(let n=0;n<2;n++){const d=188+97*n,l=n?o:1-o;C(t,n?"MODEL EXTRACTION":"MANUAL EXTRACTION",s,d-14,18,l>.5?"#ad2e15":"#52554b"),t.fillStyle="#dbd6ca",t.fillRect(s,d,e,29),t.fillStyle="rgb("+Math.round(83+129*l)+","+Math.round(87-32*l)+","+Math.round(76-54*l)+")",t.fillRect(s,d,454,29),t.fillStyle="#f8eed5aa";for(let i=0;i<1550;i++)t.fillRect(s+r()*452,d+r()*28,r()*1.65,1.25)}C(t,"0",43,349,17),C(t,"0.89",478,349,17,"#a0361b"),C(t,"1",548,349,17)}function tt(t){const o=q(27);t.fillStyle="#dedbc2";for(let r=0;r<230;r++)O(t,o()*600,o()*340,o()*1.2);for(let r=0;r<62e3;r++){const s=o()*232-116,e=o()*232-116;if(s*s+e*e<13225){const n=(s-47)**2+(e+37)**2<12100;t.fillStyle=n?"#48493d":"#eee7c9",(!n||o()>.65)&&O(t,s+302,e+172,o()*.93+.26)}}for(let r=0;r<3;r++)for(let s=0;s<150;s++){const e=o()*600,n=239+r*42+53*Math.sin(e/143)+22*Math.cos(e/42),d=o()*72+22;t.fillStyle=["#626352","#36392d","#161914"][r],t.fillRect(e,n,1,180);for(let l=0;l<300;l++){const i=o();t.fillRect(e+(o()-.5)*i*d*.45,n+i*d,2,4)}t.fillRect(e-d*.12,n+d*.92,d*.26,148)}}function et(t,[o,r,s]){const e="#34362f",n="#cc3816",d=q(124),l=Math.round(3293*o+18*r+29*s);C(t,l.toLocaleString("en-US"),34,86,72,"#20231f","Georgia"),t.textAlign="right";const i=["ARTICLES","ELIGIBLE STUDIES","FLAGGED PAPERS"];[o,r,s].forEach((b,w)=>{t.globalAlpha=Math.max(0,2*b-1),C(t,i[w],562,78,21,n)}),t.textAlign="left",t.globalAlpha=1;const f=1-o;if(o>0){const b=3262*o,w=q(428);t.fillStyle="#4b4c45",t.globalAlpha=Math.min(1,o*3);for(let x=31;x<3293;x++){const h=Math.floor(x/89),M=x%89,u=(5+w()*7)*Math.min(1,Math.max(0,(b-(x-31))/45+o));u>0&&t.fillRect(37+h*14.35+w()*1.6,119+M*2.55,u,1.45)}}function y(b,w,x,h,M){t.fillStyle=M;for(let u=0;u<b;u++){const g=x+Math.floor(d()*3)*9,L=118+u*11.8,S=114+d()*96,k=o*(119+(w+u)*2.55)+f*L,H=Math.min(1,Math.max(0,h*(b+2)-u));t.globalAlpha=H,t.fillRect(38*o+g*f,k,(o*(6+d()*6)+f*S)*H,1.45*o+6*f)}}y(16,0,38,1,n),y(2,16,324,o+Math.max(0,r-s),e),y(13,18,324,o+Math.max(0,s-r),e),t.globalAlpha=f,C(t,"16 eligible & flagged",38,347,19,"#ac3115"),t.globalAlpha=Math.max(0,r-s),C(t,"2 missed",325,347,19,e),t.globalAlpha=Math.max(0,s-r),C(t,"13 ineligible",325,347,19,e)}function Z(t,o,r,s,e,n){t.fillStyle=n,t.fillRect(o,r,s,e)}function ot(t,o,r,s,e,n){t.save(),t.shadowColor="#372d2135",t.shadowOffsetX=5,t.shadowOffsetY=9,t.shadowBlur=24,Z(t,o,r,s,e,n),t.restore()}function U(t,o,r){t.fillStyle=r,t.fill(new Path2D(o))}function N(t,o,r,s,e,n,d,l){t.fillStyle=l;for(let i=0;i<n;i++)t.fillRect(o+d()*s,r+d()*e,1+d()*.5,1.25)}function at(t,o){const r=q(452),s="#232922",e="#c63315";for(let n=0;n<2;n++){t.save(),t.translate(n?323:44,n?66:51),t.rotate(n?.056:-.063),ot(t,0,0,232,275,n?"#fcf9ef":"#fbfaf4"),Z(t,19,22,13,13,n?e:s),C(t,n?"BILLING":"VISIT NOTE",44,34,18,s),Z(t,19,51,194,1,"#9c9f92");for(let d=0;d<3;d++)Z(t,19,67+d*11,106+r()*81,4,"#d4d2c8");C(t,n?"BILLED AS":"VISIT TYPE",20,133,15,"#64655e"),Z(t,16,145,199,43,n?o>.5?"#ffd4bf":"#e9e8df":"#d7e4ce"),n&&o<.5?C(t,"?",106,177,34,"#75756e","Georgia"):(t.textAlign="center",C(t,n?"In person":"Video visit",116,174,24,n?e:s,"Georgia"),t.textAlign="start");for(let d=0;d<4;d++)Z(t,19,211+d*11,81+r()*105,4,"#ced0c6");N(t,0,0,232,275,3e3,r,"#8a776315"),t.restore()}t.save(),t.translate(170+260*o,207+30*o),t.rotate(o*.4-.43),t.lineCap="round",D(t,"M56 56L94 94","#222722",17),D(t,"M56 56L65 65","#98836b",10),t.strokeStyle=o<.5?"#3e5441":e,t.lineWidth=5,t.beginPath(),t.arc(0,0,76,0,2*Math.PI),t.stroke(),D(t,"M-64 -10 A65 65 0 0 1 -27 -59","#ffffffcf",6),t.restore()}function rt(t,o){const r=q(213);if(o){C(t,"02  /  OUTREACH",34,47,18,"#e8e6d8"),C(t,"1,000+",31,149,97,"#f2e9d8","Georgia"),C(t,"RECORDS",339,145,19,"#ff805d");for(let s=0;s<7;s++){const e=181+s*25;Z(t,34,e,526,1,"#ffffff33"),C(t,String(s+1).padStart(2,"0"),35,e+18,14,"#ddd5c3"),Z(t,78,e+9,65+r()*115,6,"#d6cebd"),Z(t,276,e+9,33+r()*84,6,"#acae9f"),Z(t,444,e+9,32+r()*72,6,["#f16740","#edb48a","#b4c9c1"][s%3])}}else{const s=[1.15,.22,-.76];for(let e=0;e<3;e++){t.save(),t.translate(24+e*188,67),Z(t,0,0,176,214,e===1?"#f1e6cb":"#d6ccb2"),N(t,0,0,176,214,4500,r,"#6c56492c");const n="#ad4222",d="#db421c";t.save(),t.beginPath(),t.rect(0,0,176,214),t.clip(),t.translate(88,109),t.lineCap="round",D(t,"M-11 54L-16 119M11 54L16 119","#28312a",22);for(const l of[-1,1]){const i=s[e],f=l*(20+Math.cos(i)*61),y=-14+Math.sin(i)*61;D(t,"M"+l*18+" -14L"+f+" "+y,n,12),D(t,"M"+l*15+" -14L"+l*(20+Math.cos(i)*19)+" "+(-14+Math.sin(i)*19),d,17)}U(t,"M-21 -22 Q0 -29 21 -22 L25 13 L20 47 Q0 50 -20 47 L-25 13Z",d),Z(t,-8,-39,16,19,n),t.fillStyle="#bc5834",O(t,0,-47,17),U(t,"M-17 -44 Q-22 -70 0 -67 Q17 -68 18 -48 Q8 -53 2 -58 Q-7 -50 -17 -51Z","#302f26"),N(t,-25,-23,50,70,530,r,"#663e281f"),t.restore(),t.restore()}C(t,"01  /  EXERCISE DEMO",24,40,17,"#fff3de"),C(t,"00:00:03",491,40,17,"#fff3de");for(let e=0;e<167;e++){let n=3+10*r()*(1+Math.sin(e*.24));Z(t,24+e*3.3,326-n,2,2*n,"#dfddcd")}Z(t,299,293,2,65,"#ff6c42"),U(t,"M292 293H308L300 304Z","#ff6c42")}}function st(t){const o=q(138);t.save(),t.translate(300,210),t.rotate(-.15);for(let s=0;s<137e3;s++){const e=o()*360-180,n=o()*280-140,d=e/167,l=n/130,i=d*d+l*l;if(i>.99+.04*Math.cos(Math.atan2(n,e)*7)||i>1)continue;let f=.25+.52*i+.2*l+.1*d+.17*Math.cos(Math.atan2(n+116,e)*10)+.55*Math.exp(-(e*e+(n+105)**2)/2100);f-=.54*Math.exp(-((e+95)**2+(n+48)**2)/600),t.fillStyle=o()>.2?"#da3412":"#b02e17",o()<f&&O(t,e,n,.35+o()*1.02)}const r=new Path2D("M-13 -113 Q-40 -155 -84 -132 L-12 -99 Q-80 -120 -119 -79 Q-60 -102 -15 -91 Q-36 -72 -19 -42 Q-7 -83 8 -92 Q40 -79 89 -73 Q55 -100 15 -105 Q68 -123 95 -99 Q64 -141 6 -117 Q18 -149 44 -162 L31 -172 Q1 -154 -13 -113Z");t.clip(r),t.fillStyle="#394931";for(let s=0;s<26e3;s++)O(t,o()*230-120,o()*140-175,o()*1.4);t.restore()}const P=t=>[...document.querySelectorAll(t)],F=(t,o)=>'<a class="follow" href="#'+t+'" data-go="'+t+'">'+o+"</a>",it={radiology:{title:"How we evaluate a draft report",body:"We compared model architectures including UniRG-CXR and MedGemma. I built reinforcement learning environments that reward models for following the report format, describing the image correctly and matching the radiologist’s findings.",labels:["Model draft","Corrected draft"],answers:[z(!1),z(!0)],alt:"Simulated chest X-ray with a small spot on the patient’s left, the side marked L.",caption:"Simulated chest film",draw:X,reference:'<div class="reference"><small>Example radiologist’s report</small><p>“A small opacity in the left lung.”</p></div>',more:F("alexa","How I built evaluation tools at Alexa")},onco:{title:"Would automating chart review change the prediction?",body:"I used supervised fine-tuning to teach a 3-billion-parameter language model to extract clinical details from patient records. We combined those details with imaging to predict five-year survival after bladder cancer surgery.",labels:["By hand","With the model"],answers:["<strong>0.89 AUC</strong> was our benchmark. People read the charts and recorded the clinical details that went into the survival model.","<strong>0.89 AUC again.</strong> The language model extracted the details with 96% accuracy. Using those details left the survival model’s AUC unchanged."],alt:"Two aligned bars end at 0.89 AUC. The survival model achieved the same result with manually extracted data and model-extracted data.",caption:"Five-year survival · AUC",draw:Y,more:'<a class="follow" href="https://doi.org/10.1117/12.3087747">Read the SPIE paper</a>'},reviews:{title:"The top two models reached an AUC of 0.942.",body:"We tested how well 10 language models could identify studies for a systematic review in hand surgery.",labels:["All articles","Eligible studies","Flagged papers"],answers:["Human reviewers and each model independently screened the same <strong>3,293 titles and abstracts</strong>.","The reviewers found <strong>18 eligible studies</strong>. Each of the two top models identified 16 and missed 2.","Each top model flagged <strong>29 papers</strong> for review. Of those, 16 met the criteria and 13 didn’t."],alt:"All 3,293 articles, the 18 eligible studies and the 29 papers flagged by each top model. Each model found 16 eligible studies.",captions:["All articles screened","Human reviewers","Each top model"],draw:et,more:'<div class="publicationNote">Under review · JBJS Open Access</div>'},sleep:{title:"Before the chest X-rays, there was sleep.",body:"From 2023 to 2024, I worked in the Aton Lab at Michigan. I collected and analyzed data from mice to study how sleep helps memories stick.",caption:"Sleep & memory",alt:"A stippled crescent moon above a dark stand of trees.",draw:tt,more:F("kitchen","Elsewhere in Ann Arbor")},alexa:{title:"Adding a metric to Alexa’s benchmark",body:"I built a self-service form with React and FastAPI. An agent used the team’s answers to write the JSON configuration and add the new evaluation metric to Alexa’s benchmark.",labels:["Before","Self-service"],answers:["<strong>3–4 weeks.</strong> Teams went back and forth to clarify what the metric should measure and how to calculate it.","<strong>1–2 days.</strong> The form asked those questions up front, so teams could provide everything the agent needed in one pass."],alt:"The configuration for one metric went from 133 lines of SQL to 11 lines of JSON.",caption:"Configuration for one metric",draw:_,more:F("mdst","Leading a student team at Michigan")},trinity:{title:"Does the bill match the visit?",body:"At Trinity Health, I built models to check whether the CPT codes on a bill matched the care described in the visit note. I tested the models with clinicians and finance staff. The audits covered millions of notes and over $20 million in annual primary care revenue.",labels:["Visit note","Check the bill"],answers:["<strong>In this example, the visit happened by video.</strong> Check the bill to see if the two records agree.","<strong>The bill says “in person.”</strong> That’s a mismatch I’d flag for a reviewer to check."],alt:"An illustrated visit note and a billing record for the same fictional appointment. One says video, the other says in person.",caption:"Illustrative records",draw:at},protera:{title:"Two summers at Protera.",body:"I spent my first summer at a musculoskeletal care startup working with patient education videos. A year later, I came back to build software for the outreach team.",labels:["2023 · Editing","2024 · Automation"],answers:["I edited exercise demonstrations and nutrition videos. I also wrote VBA scripts to keep our reporting spreadsheets up to date.","I built a Python tool that paired Google Search with a language model to summarize and categorize <strong>over 1,000 records</strong> for outreach."],alt:"Illustrations of an exercise video timeline and search results organized into records.",captions:["Exercise video · Illustration","Outreach · Illustration"],draw:rt},kitchen:{title:"A shift in the kitchen.",body:"At the Robert J. Delonis Center in Ann Arbor, I help cook hot meals, serve guests and clean up afterward.",caption:"Community kitchen",alt:"A ripe tomato drawn in vermilion dots with a green stem.",draw:st}};function z(t){return'<div class="draft"><div><strong>Findings</strong> A small spot in the <em>'+(t?"left":"right")+'</em> lung.</div><div><strong>Impression</strong> A single lung opacity.</div></div><div class="check pass"><strong>Structure</strong><span>Includes findings and impression.</span></div><div class="check '+(t?"pass":"miss")+'"><strong>Correctness</strong><span>'+(t?"The side matches the circled spot.":"The spot is on the patient’s left, marked L.")+'</span></div><div class="check '+(t?"pass":"miss")+'"><strong>Concordance</strong><span>'+(t?"Both reports describe the same finding.":"The model says “right.” The radiologist says “left.”")+"</span></div>"}function nt(){B(),document.querySelectorAll("#publications button").forEach(i=>i.onclick=()=>{document.querySelectorAll("#publications button").forEach(f=>f.setAttribute("aria-pressed",f===i)),document.querySelectorAll("#papers article").forEach(f=>f.hidden=i.textContent!=="All"&&f.dataset.type!==i.textContent)});const t=matchMedia("(prefers-reduced-motion: reduce)");let o=t.matches;t.addEventListener("change",()=>{o=t.matches});let r=1;P("details[data-cv]").forEach(i=>{const{id:f}=i,y=it[f];i.dataset.special="",i.dataset.state=0;const b=i.lastElementChild;if(i.querySelector("summary").addEventListener("click",()=>requestAnimationFrame(()=>{if(!i.open)return;const m=i.getBoundingClientRect();m.top>innerHeight*.42&&m.bottom>innerHeight&&i.scrollIntoView({behavior:o?"instant":"smooth",block:"start"})})),f==="b4p"||f==="mdst"){b.className="project-entry";const m=String(++r).padStart(2,"0");f==="b4p"?K(b,m):J(b,m);return}b.className="spread";const w=(m,A,V="")=>'<div class="switch-stack '+A+'" '+V+">"+m.map((T,a)=>'<div aria-hidden="'+(a!==0)+'">'+T+"</div>").join("")+"</div>",x='<canvas role="img" width="1200" height="760" aria-label="'+y.alt+'"></canvas>',h=y.captions?w(y.captions,"legend"):"<span>"+y.caption+"</span>",M=y.labels?'<div class="choices" role="group" aria-label="'+i.querySelector("h3").textContent+'">'+y.labels.map((m,A)=>'<button type="button" aria-pressed="'+(A===0)+'">'+m+"</button>").join("")+"</div>"+w(y.answers,"response",'aria-live="polite" aria-atomic="true"'):"";b.innerHTML='<figure><div class="plate">'+x+(f==="radiology"?'<span class="pin"></span>':"")+"</div><figcaption><b>Fig. "+String(++r).padStart(2,"0")+"</b>"+h+"</figcaption>"+(y.reference||"")+'</figure><div class="copy"><h4>'+y.title+"</h4><p>"+y.body+"</p>"+M+(y.more||"")+"</div>";const u=b.querySelector("canvas"),g=[...b.querySelectorAll(".choices button")],L=[...b.querySelectorAll(".switch-stack")];let S=!1,k=f==="reviews"?[1,0,0]:0,H;function c(m){if(!u)return;const A=u.getContext("2d");A.setTransform(2,0,0,2,0,0),A.clearRect(0,0,600,380),A.save(),y.draw(A,m),A.restore(),S=!0}function v(m){if(i.dataset.state=m,g.forEach((p,$)=>p.setAttribute("aria-pressed",m===$)),L.forEach(p=>[...p.children].forEach(($,E)=>$.setAttribute("aria-hidden",String(E!==m)))),cancelAnimationFrame(H),f==="radiology")return;const A=f==="reviews"?[0,1,2].map(p=>+(p===m)):m;if(o||f==="protera"){k=A,c(k);return}const V=performance.now(),T=k;function a(p){const $=Math.max(0,Math.min(1,(p-V)/620)),E=$*$*(3-2*$),Q=(I,j)=>I+(j-I)*E;k=Array.isArray(T)?T.map((I,j)=>Q(I,A[j])):Q(T,A),c(k),$<1&&(H=requestAnimationFrame(a))}H=requestAnimationFrame(a)}g.forEach((m,A)=>m.addEventListener("click",()=>v(A))),i.open&&c(k),i.addEventListener("toggle",()=>{i.open&&!S&&c(k)})});const e=P(".jobs button");function n(i){e.forEach((f,y)=>f.setAttribute("aria-pressed",y===i)),P("#roles details").forEach(f=>f.hidden=i!==0&&f.dataset.group!==e[i].textContent)}e.forEach((i,f)=>i.onclick=()=>n(f));function d(i,f){const y=Object.hasOwn(l,i)?l[i]:i,b=document.getElementById(y);if(b&&y!==i&&!b.matches("details")){b.scrollIntoView();return}!b||!b.matches("details")||(b.hidden&&n(0),b.open=!0,b.querySelector("summary").focus({preventScroll:!0}),requestAnimationFrame(()=>b.scrollIntoView({behavior:f&&!o?"smooth":"instant",block:"start"})))}P("a[data-go]").forEach(i=>i.onclick=f=>{f.ctrlKey||f.metaKey||f.shiftKey||(f.preventDefault(),d(i.dataset.go,!0))});const l={"project-fine-tuning-a-3b-clinical-llm":"onco","project-screening-papers-for-systematic-reviews":"reviews","project-subtype-first-breast-cancer-classification":"mdst","project-automated-item-pricing":"b4p","project-medical-supply-cataloging-from-photos":"b4p","project-medical-supply-inventory-automation":"b4p",projects:"research",work:"research",honours:"about"};window.addEventListener("hashchange",()=>d(location.hash.slice(1),!1)),location.hash&&d(location.hash.slice(1),!1)}async function lt(){nt()}lt();
