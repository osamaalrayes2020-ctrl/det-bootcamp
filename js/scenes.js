/* Flat illustration scenes for the photo tasks. Pure SVG, no external assets. */
(function(){
  function person(x,y,s,c,legc){
    legc = legc || c;
    return `<g transform="translate(${x},${y}) scale(${s})">
      <circle cx="0" cy="-30" r="8.5" fill="${c}"/>
      <path d="M-11,-20 q11,-7 22,0 l3,24 q-14,5 -28,0 z" fill="${c}"/>
      <rect x="-7.5" y="4" width="6" height="17" rx="3" fill="${legc}"/>
      <rect x="1.5" y="4" width="6" height="17" rx="3" fill="${legc}"/>
    </g>`;
  }
  function kid(x,y,s,c){
    return `<g transform="translate(${x},${y}) scale(${s})">
      <circle cx="0" cy="-18" r="7" fill="${c}"/>
      <path d="M-8,-11 q8,-5 16,0 l2,15 q-10,4 -20,0 z" fill="${c}"/>
      <rect x="-6" y="4" width="5" height="11" rx="2.5" fill="${c}"/>
      <rect x="1" y="4" width="5" height="11" rx="2.5" fill="${c}"/>
    </g>`;
  }
  function sitter(x,y,s,c){
    return `<g transform="translate(${x},${y}) scale(${s})">
      <circle cx="0" cy="-26" r="8" fill="${c}"/>
      <path d="M-9,-18 q9,-6 18,0 l2,18 q-11,4 -22,0 z" fill="${c}"/>
      <path d="M-8,0 h20 v6 h-20 z" fill="${c}"/>
      <rect x="-8" y="5" width="7" height="14" rx="3" fill="${c}"/>
      <rect x="6" y="5" width="7" height="14" rx="3" fill="${c}"/>
    </g>`;
  }
  function windows(x,y,cols,rows,w,h,gap,fill,lit){
    let o='';
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const l = lit && ((i*3+j*7)%5<2);
      o+=`<rect x="${x+i*(w+gap)}" y="${y+j*(h+gap)}" width="${w}" height="${h}" rx="1.5" fill="${l?'#f6d98a':fill}" opacity="${l?0.95:0.55}"/>`;
    }
    return o;
  }
  const SCENES = {
    market: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132a4a"/><stop offset=".55" stop-color="#4a3358"/><stop offset="1" stop-color="#c9703f"/></linearGradient>
      <linearGradient id="mglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#msky)"/>
      <rect x="0" y="120" width="400" height="180" fill="url(#mglow)"/>
      <g fill="#1b2033" opacity=".92">
        <rect x="8" y="70" width="58" height="120" rx="3"/><rect x="74" y="52" width="46" height="138" rx="3"/>
        <rect x="292" y="60" width="52" height="130" rx="3"/><rect x="350" y="80" width="46" height="110" rx="3"/>
      </g>
      ${windows(16,80,3,4,10,14,8,'#2b3350',true)}${windows(82,64,2,4,10,14,8,'#2b3350',true)}
      ${windows(300,72,2,3,10,14,8,'#2b3350',true)}${windows(358,92,2,3,9,12,7,'#2b3350',true)}
      <g stroke="#f6d98a" stroke-width="1.2" opacity=".75"><path d="M0,96 Q200,120 400,96" fill="none"/></g>
      <g fill="#ffd98a"><circle cx="40" cy="100" r="2.4"/><circle cx="90" cy="106" r="2.4"/><circle cx="140" cy="110" r="2.4"/><circle cx="190" cy="112" r="2.4"/><circle cx="240" cy="111" r="2.4"/><circle cx="290" cy="107" r="2.4"/><circle cx="340" cy="101" r="2.4"/></g>
      <rect x="0" y="188" width="400" height="112" fill="#2b2530"/>
      <rect x="0" y="188" width="400" height="6" fill="#3d3440"/>
      <g>
        <rect x="20" y="196" width="110" height="8" rx="3" fill="#7a4a3a"/>
        <path d="M16,196 h118 l-8,-16 h-102 z" fill="#c0503f"/>
        <path d="M40,180 h16 v16 h-16 z M76,180 h16 v16 h-16 z M112,180 h16 v16 h-16 z" fill="#f0e3d0" opacity=".85"/>
        <rect x="34" y="176" width="82" height="4" fill="#e8d5c0"/>
      </g>
      <g>
        <rect x="250" y="200" width="120" height="8" rx="3" fill="#6f4536"/>
        <path d="M246,200 h128 l-9,-18 h-110 z" fill="#2f7d63"/>
        <rect x="262" y="176" width="96" height="4" fill="#d9c9a8"/>
      </g>
      <g fill="#e0a13c"><circle cx="52" cy="192" r="4"/><circle cx="66" cy="192" r="4"/><circle cx="80" cy="192" r="4"/><circle cx="94" cy="192" r="4"/><circle cx="108" cy="192" r="4"/></g>
      <g fill="#d0564a"><circle cx="272" cy="196" r="4.5"/><circle cx="288" cy="196" r="4.5"/><circle cx="304" cy="196" r="4.5"/></g>
      ${person(150,262,1.15,'#2b3a55')}
      ${person(178,262,1.15,'#8c3b4a')}
      ${kid(120,272,1,'#3f6b52')}
      ${kid(96,272,1,'#a8632f')}
      ${person(320,264,1.1,'#33465e')}
      ${person(352,266,1.05,'#5a3f5e')}
      <rect x="0" y="288" width="400" height="12" fill="#1d1a22"/>
    </svg>`,
    cafe: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="cwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2d24"/><stop offset="1" stop-color="#241c17"/></linearGradient>
      <linearGradient id="cwin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfd6d8"/><stop offset="1" stop-color="#7f9d9c"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#cwall)"/>
      <rect x="0" y="196" width="400" height="104" fill="#3d2e23"/>
      <rect x="0" y="190" width="400" height="8" fill="#543f2f"/>
      <rect x="196" y="30" width="180" height="140" rx="6" fill="#6b533f"/>
      <rect x="204" y="38" width="164" height="124" rx="3" fill="url(#cwin)"/>
      <rect x="284" y="38" width="4" height="124" fill="#6b533f"/>
      <rect x="204" y="96" width="164" height="4" fill="#6b533f"/>
      <g fill="#5d7a72" opacity=".85"><rect x="212" y="70" width="30" height="22" rx="2"/><rect x="330" y="60" width="30" height="30" rx="2"/></g>
      <g fill="#8fa8a2"><rect x="210" y="120" width="60" height="38" rx="2" opacity=".7"/></g>
      <g stroke="#2a201a" stroke-width="2" fill="none"><path d="M60,0 v34"/><path d="M150,0 v26"/></g>
      <g fill="#f6d98a"><circle cx="60" cy="42" r="11" opacity=".9"/><circle cx="150" cy="34" r="9" opacity=".9"/></g>
      <g><rect x="30" y="206" width="130" height="9" rx="4" fill="#8a6849"/><rect x="44" y="215" width="7" height="46" fill="#6b4f37"/><rect x="140" y="215" width="7" height="46" fill="#6b4f37"/></g>
      <g><rect x="212" y="212" width="120" height="9" rx="4" fill="#8a6849"/><rect x="226" y="221" width="7" height="42" fill="#6b4f37"/><rect x="312" y="221" width="7" height="42" fill="#6b4f37"/></g>
      <g><rect x="52" y="186" width="40" height="22" rx="2" fill="#2f3a44"/><rect x="55" y="182" width="34" height="5" rx="2" fill="#3d4c58"/></g>
      <g><rect x="236" y="192" width="40" height="22" rx="2" fill="#2f3a44"/><rect x="239" y="188" width="34" height="5" rx="2" fill="#3d4c58"/></g>
      <g fill="#efe6d8"><rect x="108" y="192" width="9" height="14" rx="2"/><rect x="286" y="198" width="9" height="14" rx="2"/></g>
      ${sitter(74,246,1.05,'#c9713f')}
      ${sitter(258,250,1.05,'#3f6b8c')}
      <g fill="#2f5d3e"><path d="M356,150 q-14,-30 6,-52 q16,22 -6,52z"/><path d="M356,150 q16,-24 34,-30 q-6,26 -34,30z"/></g>
      <rect x="344" y="150" width="26" height="30" rx="3" fill="#7a5b3e"/>
    </svg>`,
    classroom: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="300" fill="#e8e2d4"/>
      <rect x="0" y="0" width="400" height="150" fill="#ded6c4"/>
      <rect x="0" y="150" width="400" height="150" fill="#cbbfa8"/>
      <rect x="60" y="26" width="220" height="104" rx="4" fill="#2f5d4a"/>
      <rect x="66" y="32" width="208" height="92" rx="2" fill="#376b55"/>
      <g stroke="#e7f0e8" stroke-width="2.5" opacity=".85" stroke-linecap="round">
        <path d="M82,54 h120"/><path d="M82,72 h150"/><path d="M82,90 h90"/><path d="M82,108 h130"/>
      </g>
      <rect x="292" y="34" width="86" height="96" rx="3" fill="#b9cdd2"/>
      <rect x="333" y="34" width="4" height="96" fill="#9fb5ba"/>
      <rect x="292" y="80" width="86" height="4" fill="#9fb5ba"/>
      ${person(300,150,1.25,'#8c3b4a')}
      <g><rect x="316" y="120" width="34" height="5" rx="2" fill="#5b4a3a"/></g>
      <g>
        <rect x="40" y="196" width="76" height="10" rx="3" fill="#a98a63"/><rect x="46" y="206" width="6" height="34" fill="#8a6f4d"/><rect x="104" y="206" width="6" height="34" fill="#8a6f4d"/>
        ${sitter(64,196,0.95,'#3f5f8c')}${sitter(96,196,0.95,'#4d7a52')}
      </g>
      <g>
        <rect x="150" y="206" width="76" height="10" rx="3" fill="#a98a63"/><rect x="156" y="216" width="6" height="34" fill="#8a6f4d"/><rect x="214" y="216" width="6" height="34" fill="#8a6f4d"/>
        ${sitter(174,206,0.95,'#a8632f')}${sitter(206,206,0.95,'#5f4b7a')}
      </g>
      <g>
        <rect x="258" y="214" width="76" height="10" rx="3" fill="#a98a63"/><rect x="264" y="224" width="6" height="34" fill="#8a6f4d"/><rect x="322" y="224" width="6" height="34" fill="#8a6f4d"/>
        ${sitter(282,214,0.95,'#2f6b6b')}${sitter(314,214,0.95,'#7a3f4a')}
      </g>
      <g fill="#c9713f" opacity=".8"><rect x="20" y="30" width="26" height="20" rx="2"/><rect x="20" y="60" width="26" height="20" rx="2"/></g>
    </svg>`,
    beach: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3a15f"/><stop offset=".5" stop-color="#f6c98a"/><stop offset="1" stop-color="#fbe3b6"/></linearGradient>
      <linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8fa8"/><stop offset="1" stop-color="#2b6d86"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#bsky)"/>
      <circle cx="300" cy="96" r="30" fill="#ffe6a8" opacity=".95"/>
      <circle cx="300" cy="96" r="46" fill="#ffe6a8" opacity=".22"/>
      <rect x="0" y="120" width="400" height="80" fill="url(#bsea)"/>
      <g stroke="#bfe0e8" stroke-width="1.6" opacity=".6" fill="none">
        <path d="M0,140 q30,-6 60,0 t60,0 t60,0 t60,0 t60,0 t60,0"/>
        <path d="M0,162 q30,-6 60,0 t60,0 t60,0 t60,0 t60,0 t60,0"/>
      </g>
      <path d="M0,196 q100,-14 200,-4 q120,12 200,-2 v110 H0z" fill="#f2dcae"/>
      <path d="M0,208 q120,-10 220,0 q100,10 180,2" stroke="#e2c894" stroke-width="2" fill="none" opacity=".8"/>
      <g><rect x="286" y="196" width="4" height="52" fill="#8a6f4d"/><path d="M288,196 q-40,-6 -58,16 q34,8 58,-4z" fill="#d9604f"/><path d="M288,196 q40,-6 58,16 q-34,8 -58,-4z" fill="#e07a63"/></g>
      <rect x="232" y="246" width="112" height="12" rx="4" fill="#e8cf9f"/>
      ${sitter(258,244,1.05,'#3f5f8c')}
      ${sitter(320,246,1.05,'#a8632f')}
      ${kid(120,252,1.15,'#c9713f')}
      ${kid(158,254,1.15,'#3f6b8c')}
      <circle cx="140" cy="238" r="6" fill="#f2e8d0"/>
      <g fill="#2f6b4a"><path d="M40,206 q-16,-34 6,-58 q18,26 -6,58z"/><path d="M40,206 q20,-26 40,-30 q-8,28 -40,30z"/></g>
      <rect x="30" y="206" width="20" height="26" rx="3" fill="#8a6f4d"/>
    </svg>`,
    kitchen: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="300" fill="#e6e0d2"/>
      <rect x="0" y="0" width="400" height="170" fill="#dcd4c2"/>
      <rect x="0" y="170" width="400" height="130" fill="#c9bda4"/>
      <rect x="240" y="24" width="120" height="86" rx="3" fill="#b9cdd2"/>
      <rect x="300" y="24" width="4" height="86" fill="#9fb5ba"/>
      <rect x="240" y="64" width="120" height="4" fill="#9fb5ba"/>
      <g fill="#8fa8a2" opacity=".7"><rect x="250" y="70" width="26" height="30" rx="2"/></g>
      <rect x="20" y="176" width="360" height="16" rx="3" fill="#b09270"/>
      <rect x="20" y="192" width="360" height="70" fill="#9a7f5f"/>
      <g stroke="#8a7154" stroke-width="1.5"><path d="M120,192 v70"/><path d="M220,192 v70"/><path d="M320,192 v70"/></g>
      <rect x="34" y="200" width="70" height="8" rx="3" fill="#c9ab86"/>
      <g><rect x="286" y="140" width="70" height="36" rx="4" fill="#5a5f63"/><rect x="292" y="132" width="58" height="10" rx="3" fill="#767b7f"/>
        <rect x="300" y="118" width="42" height="16" rx="3" fill="#8b9094"/><path d="M306,118 q6,-8 12,0 q6,-8 12,0" stroke="#c9cdd0" stroke-width="2" fill="none"/></g>
      <g fill="#d9604f"><circle cx="70" cy="168" r="9"/><circle cx="88" cy="170" r="8"/></g>
      <g fill="#6f8f4a"><circle cx="112" cy="168" r="8"/><circle cx="126" cy="171" r="7"/></g>
      <g fill="#efe6d0"><ellipse cx="150" cy="172" rx="16" ry="6"/></g>
      <g fill="#e8d9b8"><rect x="176" y="160" width="34" height="18" rx="4"/><rect x="180" y="154" width="26" height="8" rx="3" fill="#d9c8a2"/></g>
      ${person(216,232,1.3,'#3f6b8c')}
      <g><rect x="196" y="196" width="42" height="10" rx="4" fill="#c9ab86"/><rect x="204" y="182" width="26" height="12" rx="2" fill="#e8dcc4"/></g>
      <g stroke="#2a201a" stroke-width="2" fill="none"><path d="M100,0 v22"/></g>
      <g fill="#f6d98a"><circle cx="100" cy="30" r="9" opacity=".9"/></g>
    </svg>`,
    street: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc6d8"/><stop offset="1" stop-color="#d7e6ea"/></linearGradient></defs>
      <rect width="400" height="300" fill="url(#ssky)"/>
      <g fill="#b9b2a4"><rect x="0" y="60" width="70" height="150"/><rect x="78" y="36" width="54" height="174"/></g>
      <g fill="#a8a193"><rect x="300" y="48" width="60" height="162"/><rect x="366" y="76" width="34" height="134"/></g>
      ${windows(8,72,3,5,12,16,8,'#8e9aa0',true)}
      ${windows(86,50,2,6,12,16,8,'#8e9aa0',true)}
      ${windows(308,60,2,5,12,16,8,'#8e9aa0',true)}
      <rect x="0" y="210" width="400" height="90" fill="#6f6d6a"/>
      <rect x="0" y="210" width="400" height="8" fill="#8a8884"/>
      <g stroke="#e8e4d8" stroke-width="3" stroke-dasharray="18 16"><path d="M0,262 h400"/></g>
      <g><rect x="120" y="150" width="130" height="62" rx="8" fill="#2f6b8c"/><rect x="128" y="158" width="114" height="26" rx="3" fill="#bfd6e0"/>
        <rect x="128" y="190" width="114" height="14" rx="3" fill="#245670"/>
        <circle cx="146" cy="214" r="9" fill="#2a2a2a"/><circle cx="226" cy="214" r="9" fill="#2a2a2a"/>
        <rect x="250" y="160" width="4" height="30" fill="#245670"/></g>
      <g><rect x="262" y="150" width="4" height="70" fill="#4a4a4a"/><rect x="256" y="128" width="16" height="26" rx="4" fill="#2a2a2a"/>
        <circle cx="264" cy="134" r="4" fill="#e35b5b"/><circle cx="264" cy="145" r="4" fill="#e8c163"/></g>
      ${person(46,252,1.15,'#8c3b4a')}
      ${person(74,254,1.1,'#3f5f8c')}
      ${person(330,250,1.15,'#3f6b52')}
      <g stroke="#4a4a4a" stroke-width="2" fill="none"><circle cx="196" cy="238" r="8"/><circle cx="212" cy="238" r="8"/><path d="M196,238 h16 l6,-10"/></g>
      <g fill="#2f6b4a"><path d="M286,150 q-12,-26 4,-44 q14,20 -4,44z"/></g>
    </svg>`
  };
  window.SCENES = SCENES;
  window.sceneSVG = function(key){ return SCENES[key] || SCENES.market; };
})();
