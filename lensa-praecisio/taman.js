'use strict';

// All views reuse these drawings. Coordinates in the park span 800 × 480.
(() => {
  const row = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  function rider(hair, shirt, dark, ponytail) {
    return `
      <path fill="#945334" d="M-12-23h34q14 0 12 13l-6 36h-14l-1-30h-26Z"/>
      <path d="M-21-27H8l23 10q9 4 5 18l-4 9-19-6-3-8h-27Z" fill="#283e63"/>
      <path d="M23 5l15 4-9 31-14-3Z" fill="#c4794b"/>
      <path d="M15 32l16 4 13 9q5 9-6 8l-28-6Z" fill="#fff7de"/>
      <path d="M13 36l15 3 15 10-32-6Z" fill="${dark}"/>
      <path fill="#c4794b" d="M-10-100h18v26h-18Z"/>
      <path fill="${shirt}" d="M-11-86Q-28-79-25-22L14-18Q25-48 9-82Q-1-73-11-86Z"/>
      <path d="M-23-61q4 26 37 37v7l-39-4Z" fill="${dark}"/>
      <path d="M9-65 23-42 49-49" fill="none" stroke="#d88c53" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <path fill="${dark}" d="M-3-60Q-2-87 12-75l13 20-19 9Z"/>
      <path stroke="#3d5963" d="M51 0v-49" stroke-width="6" stroke-linecap="round"/>
      <path d="M40-50h20" stroke="#32495c" stroke-width="9" stroke-linecap="round"/>
      <circle cx="49" cy="-50" r="7.5" fill="#f5af74"/>
      ${ponytail ? '<path fill="#512c26" d="M-21-132q-27-8-33 12t-15 21q30 11 41-11l11-10Z"/><circle fill="#f6ad24" cx="-25" cy="-123" r="8"/>' : ''}
      <path fill="#f0aa6e" d="M-25-115q5-32 39-21 15 6 12 26l5 8-6 3q-2 16-18 14-25-2-32-30Z"/>
      <path fill="${hair}" d="M-12-88q-26-12-19-37 5-18 21-18 23-11 40 10 7 9-2 15-16-1-24-9l-14 23Z"/>
      <circle cx="-9" cy="-104" r="7" fill="#f2a56a"/>
      <ellipse cx="17" cy="-112" rx="2.5" ry="3.6" fill="#321f21"/>
      <path d="M12-99q5 5 10 0" fill="none" stroke="#90462e" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="9" cy="-104" rx="5" ry="3" fill="#e38458"/>`;
  }

  const crate = (x, y, color) => `
    <g transform="translate(${x} ${y})">
      ${row(9, i => `<use href="#produce" x="${(i % 5) * 13 + (i > 4 ? 7 : 0)}" y="${i > 4 ? -10 : 0}" fill="${color}"/>`)}
      <rect x="-8" y="1" width="70" height="15" rx="2" fill="#b66c37"/>
      <path d="M-7 4H61M-7 12H61" stroke="#edaa58" stroke-width="4"/>
    </g>`;

  document.getElementById('m2Canvas').innerHTML = `
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#8dd3e9"/><stop offset=".58" stop-color="#fff7d3"/></linearGradient>
      <linearGradient id="meadow" x2="0" y2="1"><stop stop-color="#e2ed8d"/><stop offset="1" stop-color="#73bb67"/></linearGradient>
      <linearGradient id="bark" x2=".95" y2=".1"><stop stop-color="#452f32"/><stop offset=".55" stop-color="#865039"/><stop offset="1" stop-color="#bd7e47"/></linearGradient>
      <linearGradient id="crown" x2=".35" y2="1"><stop stop-color="#99ca59"/><stop offset="1" stop-color="#167458"/></linearGradient>
      <linearGradient id="blueBird" x2=".25" y2="1"><stop stop-color="#3995bd"/><stop offset=".9" stop-color="#143958"/></linearGradient>
      <linearGradient id="plumage" x2=".1" y2="1"><stop stop-color="#ed752b"/><stop offset=".65" stop-color="#ffb946"/><stop offset="1" stop-color="#fff5be"/></linearGradient>
      <linearGradient id="metalHook"><stop stop-color="#354b53"/><stop offset=".49" stop-color="#94b5b9"/><stop offset="1" stop-color="#203e4c"/></linearGradient>
      <pattern id="graphPaper" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0V32" fill="none" stroke="#d5e5db" stroke-width="1.2"/>
      </pattern>
      <g id="leafPair">
        <path d="M0 0Q-8-25-32-19Q-24 0 0 0M-2 0Q7-26 26-24Q25-6-2 0" fill="currentColor"/>
        <path d="M-22-15-1-1 17-18" fill="none" stroke="#dded8b" stroke-opacity=".55" stroke-width="1.8"/>
      </g>
      <g id="tree">
        <path fill="#76503f" d="M-6 0-3-118 4-118 6 0Z"/>
        <ellipse cy="-111" rx="41" ry="64" fill="#478c55"/>
        <ellipse cx="10" cy="-120" rx="32" ry="51" fill="#75b858"/>
        <path d="M0-45-18-74M1-30 23-69" fill="none" stroke="#76503f" stroke-width="4"/>
      </g>
      <g id="cloud" fill="#fffdf0">
        <path d="M0 0Q-3-20 28-21C30-59 80-64 93-27Q124-31 132-13Q156-16 162 0Z"/>
        <rect x="27" y="9" width="113" height="4" rx="2" opacity=".65"/>
      </g>
      <g id="produce">
        <circle r="7.6"/><path d="M1-6q2-8 9-6Q9-5 1-6" fill="#398343"/>
        <ellipse cx="-3" cy="-3" rx="2.5" ry="1.4" transform="rotate(-26)" fill="#fff" opacity=".54"/>
      </g>
      <g id="perched">
        <path d="M-5-24-9-2l11 2M14-20 10-3l10 2" fill="none" stroke="#663820" stroke-width="4" stroke-linecap="round"/>
        <path d="M-28-36-74-9l11 4 35-13-29 17 18-3 30-19Z" fill="#153355"/>
        <path fill="url(#blueBird)" d="M-51-22C-38-44-29-49-12-58Q-2-63 1-73C16-96 53-81 48-57 42-29 23-9-2-12Q-27-14-51-22Z"/>
        <path fill="url(#plumage)" d="M43-56C49-40 30-8-1-11Q-18-11-29-22L5-51Q24-40 43-56Z"/>
        <path d="M46-66 67-61 46-56Z" fill="#d37526"/><path d="M45-61 67-61 46-56Z" fill="#804429"/>
        <path d="M3-62q22-16 42-6-5 21-28 18Z" fill="#f7fbef"/>
        <path d="M9-65q18-9 37-2l1 6-38 3Z" fill="#1e384b"/>
        <circle cx="31" cy="-64" r="6.1" fill="#102437"/><circle cx="33" cy="-66" r="2" fill="white"/>
        <path d="M-56-19Q-28-64 7-52C25-42 6-17-56-19Z" fill="#23557b"/>
        <path d="M-43-23Q-19-56 7-49C-4-30-25-27-43-23Z" fill="#52b1cb"/>
        <path d="M-39-26Q-15-31-5-43M-28-21Q-10-25 3-37" fill="none" stroke="#c7eae7" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <g id="twig">
        <path d="M-127-2Q-58 2-4-2 57-5 111-23L117-17Q53 6-4 11T-128 26Z" fill="url(#bark)"/>
        <path d="M-125 16Q-75 14-41 7M32 1Q83-8 104-17" stroke="#512d29" stroke-width="2.5" fill="none"/>
        <path d="M67-8q10 11 32 10M97-15l6-18" stroke="#77442d" stroke-width="4" fill="none"/>
        <use href="#leafPair" transform="translate(102 -29) rotate(12) scale(.7)" color="#448942"/>
        <use href="#leafPair" transform="translate(93 2) rotate(96) scale(.72)" color="#72ac34"/>
      </g>
      <g id="fruitBag">
        <path d="M0 0Q-42 33-46 68M0 0Q42 33 46 68" stroke="#784524" fill="none" stroke-width="7"/>
        <use href="#produce" transform="translate(1 62) scale(3.9)" fill="#f7ae23"/>
        <use href="#produce" transform="translate(-28 76) scale(3.2)" fill="#e85830"/>
        <use href="#produce" transform="translate(28 76) scale(3.2)" fill="#87b839"/>
        <use href="#produce" transform="translate(0 90) scale(3.2)" fill="#ffa223"/>
        <path d="M-59 70Q0 82 59 70L49 124Q0 136-49 124Z" fill="#e5933b"/>
        <path d="M-59 70Q0 82 59 70M-55 95Q0 109 55 95M-50 120Q0 134 50 120" stroke="#a85831" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M-37 80l5 38M-14 84l1 37M12 84l-1 37M37 80l-5 38" stroke="#ffc362" stroke-width="7" fill="none"/>
      </g>
      <g id="fulcrum">
        <ellipse cy="101" rx="91" ry="12" fill="#164936" opacity=".16"/>
        <path d="M-9 0-60 96H60L9 0Z" fill="#25645f"/>
        <path d="M-6 0-43 94H29L7 0Z" fill="#3b9588"/>
        <rect x="-73" y="89" width="146" height="14" rx="6" fill="#225550"/>
      </g>
      <g id="leftRider">${rider('#29313b', '#19a69b', '#0b756d', false)}</g>
      <g id="rightRider">${rider('#512c26', '#feaf36', '#ec6f32', true)}</g>
    </defs>

    <rect width="800" height="480" fill="#f7fbf7"/>
    <rect width="800" height="480" fill="url(#graphPaper)"/>
    <g id="park">
      <rect width="800" height="480" fill="url(#sky)"/>
      <circle cx="570" cy="94" r="60" fill="#fff4c5" opacity=".36"/><circle cx="570" cy="94" r="44" fill="#fff7cb"/>
      <use href="#cloud" transform="translate(290 96) scale(.89)"/>
      <use href="#cloud" transform="translate(501 125) scale(.53)"/>
      <use href="#cloud" transform="translate(695 65) scale(.83)"/>
      <path d="M0 286V167Q134 246 312 167T609 184Q767 90 800 143V300Z" fill="#94c9b2"/>
      <path d="M0 298V235Q81 133 242 227T503 210Q620 137 800 219V312Z" fill="#64af93"/>
      <path d="M0 289Q220 238 381 269T800 238V361H0Z" fill="#9bc965"/>
      <path d="M0 285Q291 256 543 289T800 270V480H0Z" fill="url(#meadow)"/>
      <path d="M-75 480Q148 387 414 385T800 298Q802 408 550 421T232 480Z" fill="#ebbf7d"/>
      <path d="M-45 480Q148 391 414 389T800 304Q802 396 550 413T209 480Z" fill="#ffe1a2"/>
      <g opacity=".84">
        ${[[87,309,.73],[141,298,.47],[204,291,.67],[226,294,.44],[491,293,.54],[546,288,.61],[582,283,.45],[707,289,.76],[768,300,1.04],[812,292,.69]]
          .map(([x,y,s]) => `<use href="#tree" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
      </g>
      <g fill="#468e50">
        <path d="M0 322v-62q24-15 46 7 12-32 49-25 31 2 39 33 29-22 48 9 38-8 44 29Zm800 1q-54-3-76-35 21-24 33-14 7-28 43-30Z"/>
        <path d="M603 297q7-32 48-22 7-22 29-10 27-4 34 30" fill="#6dae51"/>
      </g>
      <g stroke-linecap="round" fill="none">
        ${row(104,i=>`<path d="M${(i*149)%800} ${310+(i*71)%166}h${4+(i%9)}" stroke="${i%3 ? '#fff4ba':'#46894e'}" stroke-width="${2+i%3}" opacity=".39"/>`)}
        <path d="M485 65q8-7 15 0 2-10 11-11M458 45q8-4 13 2 4-6 11-5" stroke="#39738a" stroke-width="3.2"/>
      </g>
      <ellipse cx="91" cy="399" rx="157" ry="23" fill="#2a7847" opacity=".3"/>
      <path d="M-17 394Q48 277 6 32L85 24Q37 178 134 69L157 73Q65 170 82 287T135 393Q48 375 35 418L28 392Z" fill="url(#bark)"/>
      <path d="M7 391Q54 326 32 153M84 377Q39 304 59 212M66 138 109 85" fill="none" stroke="#532e2d" stroke-width="7" opacity=".46"/>
      <path d="M-3 28Q69 9 122 31T239 13Q267 84 215 94 182 128 149 97 119 149 85 121 32 185-3 155Z" fill="#1a704f"/>
      <path d="M-15-30H302Q325 25 266 40 219 113 173 75 128 123 88 99 45 146-15 128Z" fill="url(#crown)"/>
      <path d="M72-10H310Q300 25 264 22 238 75 183 44 133 69 119 28Z" fill="#91c94f"/>
      ${[[46,75,25],[130,90,-30],[204,69,-18],[268,22,12],[49,123,29],[95,51,16],[25,26,-8],[178,33,25],[108,311,-21],[45,375,52],[155,390,-21],[154,415,20],[743,456,-20],[776,424,48]]
        .map(([x,y,a],i)=>`<use href="#leafPair" transform="translate(${x} ${y}) rotate(${a})" color="${i%2?'#badc5d':'#56a43b'}"/>`).join('')}
      <path d="M-6 426V331Q41 297 62 338 78 317 108 337T127 379Q174 368 184 410Z" fill="#307b44"/>
      <path d="M0 480V390Q26 337 79 392 117 371 144 421 186 410 214 480ZM800 480H587Q611 445 658 450 681 400 737 432 770 364 800 392Z" fill="url(#crown)"/>
      ${row(15,i=>`<g transform="translate(${i<8?14+21*i:650+20*(i-8)} ${427+24*Math.sin(i*4)})"><use href="#leafPair" color="#81bf48" transform="scale(.67)"/><circle cy="-8" r="6" fill="${i%2?'#ffe785':'#fff8ce'}"/><circle cy="-8" r="2.6" fill="#ee943d"/></g>`)}

      <!-- Fruit stall and vendor -->
      <ellipse cx="379" cy="379" rx="147" ry="14" fill="#396a45" opacity=".23"/>
      <path d="M277 379V195H476V379" stroke="#88432d" stroke-width="14" fill="none"/>
      <path d="M280 373V206H479V373" stroke="#ce8849" stroke-width="5" fill="none"/>
      <rect x="272" y="191" width="210" height="21" fill="#753c2d"/>
      <path d="M249 189l35-54h186l36 54Z" fill="#fff1c5"/>
      ${row(9,i=>`<path fill="${i%2?'#fff6df':'#e45b3e'}" d="M${284+20.65*i} 135h20.7L${249+28.55*(i+1)} 189h-28.65ZM${249+28.55*i} 188h28.6v9q-14.3 22-28.6 0Z"/>`)}
      <path d="M249 188h257" stroke="#8c3727" stroke-opacity=".23" stroke-width="3"/>
      <rect x="281" y="130" width="192" height="8" rx="4" fill="#b83e2e"/>
      <path d="M293 318Q283 261 326 259T365 320Z" fill="#edf4ef"/>
      <path d="M312 261v12h28v-12l7 2v51h-42v-51Z" fill="#1b807c"/>
      <circle cx="326" cy="241" r="23" fill="#80412b"/><rect x="320" y="248" width="13" height="20" rx="6" fill="#cf7d48"/>
      <path d="M307 233Q308 267 328 264T344 231Z" fill="#efab6d"/>
      <path d="M299 233q4-24 24-23t21 16l21 4q-28 11-66 3Z" fill="#ffc858"/>
      <path d="M302 226q22 4 41 0" fill="none" stroke="#d97929" stroke-width="5"/>
      <g fill="#4c2824"><circle cx="321" cy="243" r="2"/><circle cx="337" cy="243" r="2"/></g>
      <path d="M323 251q6 5 12-1" stroke="#84402b" stroke-width="2.3" fill="none" stroke-linecap="round"/>
      <rect x="265" y="321" width="225" height="56" rx="2" fill="#ba6c3d"/>
      ${row(8,i=>`<rect x="${266+i*28}" y="324" width="25" height="48" rx="2" fill="#e69953"/>`)}
      <rect x="256" y="317" width="243" height="13" rx="4" fill="#8e462e"/>
      ${crate(269,301,'#df5028')}${crate(340,301,'#f7b11b')}
      <rect x="349" y="338" width="57" height="27" rx="6" fill="#175c50"/>
      <use href="#leafPair" transform="translate(377 359) scale(.58)" color="#d7ee83"/>
    </g>
    <g id="birdArt"><use href="#twig"/><use href="#perched"/></g>
    <g id="scaleArt"></g>
    <g id="seesawArt"></g>
    <g id="diagram" font-family="Segoe UI, system-ui, sans-serif" font-weight="650"></g>`;
})();
