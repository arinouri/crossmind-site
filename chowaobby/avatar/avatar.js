/* chowaobby chat avatars — shared renderer + code format.
   A look is a list of option indexes, packed into a short base-36 code with a check character.
   New slots must only ever be ADDED to the END of SLOTS (old codes then still decode). */
(function (g) {
  const K = '#121212';
  const SKIN = ['#ffe3cc', '#f8c9a0', '#e6ad80', '#c98c5e', '#a3683f', '#7a4a2c', '#553220', '#b9e4ff', '#b2f0a6', '#dccbff'];
  const HAIRC = ['#1b1b1b', '#5b3a22', '#a4672e', '#ecc65e', '#e8603c', '#f3f3f3', '#ff6fb5', '#5ec8ff', '#8f6bff', '#3fd17a'];
  const COL = ['#1a1a1a', '#f4f4f4', '#e5484d', '#ff8c2b', '#ffd84a', '#3fd17a', '#3b82f6', '#8f6bff', '#ff6fb5', '#7a5a3a'];

  const SLOTS = [
    { id: 'skin', label: 'Skin', n: SKIN.length, colors: SKIN },
    { id: 'head', label: 'Face shape', n: 3, names: ['Round', 'Oval', 'Square'] },
    { id: 'eyes', label: 'Eyes', n: 8, names: ['Dots', 'Big', 'Sleepy', 'Happy', 'Angry', 'Wink', 'X X', 'Hearts'] },
    { id: 'mouth', label: 'Mouth', n: 8, names: ['Smile', 'Grin', 'Shocked', 'Flat', 'Tongue', 'Smirk', 'Fangs', 'Frown'] },
    { id: 'fhair', label: 'Mustache', n: 6, names: ['None', 'Mustache', 'Handlebar', 'Beard', 'Goatee', 'Stubble'] },
    { id: 'hair', label: 'Hair', n: 8, names: ['Bald', 'Short', 'Spiky', 'Long', 'Bun', 'Mohawk', 'Curly', 'Pigtails'] },
    { id: 'hairc', label: 'Hair colour', n: HAIRC.length, colors: HAIRC },
    { id: 'hat', label: 'Hat', n: 11, names: ['None', 'Beanie', 'Cap', 'Top hat', 'Crown', 'Halo', 'Horns', 'Cowboy', 'Party', 'Headphones', 'Cat ears'] },
    { id: 'hatc', label: 'Hat colour', n: COL.length, colors: COL },
    { id: 'outfit', label: 'Outfit', n: 5, names: ['Tee', 'Hoodie', 'Overalls', 'Suit', 'Angel robe'] },
    { id: 'outc', label: 'Outfit colour', n: COL.length, colors: COL },
    { id: 'extra', label: 'Extras', n: 8, names: ['None', 'Blush', 'Glasses', 'Shades', 'Eyepatch', 'Freckles', 'Band-aid', 'Star'] },
  ];
  const DIG = '0123456789abcdefghijklmnopqrstuvwxyz';

  function check(body) {
    let s = 7;
    for (let i = 0; i < body.length; i++) s += (i + 3) * DIG.indexOf(body[i]);
    return DIG[s % 36];
  }
  function encode(look) {
    let n = 0;
    for (let i = SLOTS.length - 1; i >= 0; i--) n = n * SLOTS[i].n + (look[SLOTS[i].id] | 0);
    const body = n.toString(36);
    return body + check(body);
  }
  function decode(code) {
    code = String(code || '').toLowerCase().trim();
    if (!/^[0-9a-z]{2,12}$/.test(code)) return null;
    const body = code.slice(0, -1);
    if (check(body) !== code.slice(-1)) return null;
    let n = parseInt(body, 36);
    if (!Number.isFinite(n) || n >= SLOTS.reduce((m, s) => m * s.n, 1)) return null;
    const look = {};
    for (const s of SLOTS) { look[s.id] = n % s.n; n = Math.floor(n / s.n); }
    return look;
  }
  function hash(str) {
    let h = 2166136261;
    for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  // Random look; with a seed it's always the same look for the same name.
  function random(seed) {
    let x = seed == null ? (Math.random() * 4294967296) >>> 0 : hash(seed);
    const r = m => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % m; };
    const look = {};
    for (const s of SLOTS) look[s.id] = r(s.n);
    if (r(3)) look.fhair = 0;          // keep it a bit tidier: most randoms have no facial hair
    if (r(2)) look.extra = 0;
    if (r(3) === 0) look.hat = 0;
    if (look.skin >= 7 && r(2)) look.skin = r(7); // fun colours are rarer
    return look;
  }

  // ---------- drawing ----------
  const S = `stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f) => `<path d="${d}" fill="${f || 'none'}" ${S}/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S}/>`;
  function shade(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, Math.round(v + a * 255)));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  // union outline for blobs: stroke all, then fill all on top
  const blob = (circles, f) => circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="5.2"/>`).join('')
    + circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');

  const SHORT = 'M20 54 Q17 20 50 19 Q83 20 80 54 Q76 38 64 34 Q52 40 36 34 Q24 38 20 54Z';
  function hairBack(i, c) {
    if (i === 3) return P('M18 54 Q14 18 50 17 Q86 18 82 54 L84 100 Q72 104 68 92 L32 92 Q28 104 16 100Z', c);
    if (i === 4) return C(50, 15, 11, c);
    if (i === 6) return blob([[24, 42, 13], [30, 27, 13], [42, 19, 13], [58, 19, 13], [70, 27, 13], [76, 42, 13], [19, 56, 11], [81, 56, 11]], c);
    if (i === 7) return C(15, 60, 10, c) + C(85, 60, 10, c) + P('M22 56 L25 62', '') + P('M78 56 L75 62', '');
    return '';
  }
  function hairFront(i, c) {
    switch (i) {
      case 1: case 4: case 7: return P(SHORT, c);
      case 2: return P('M20 54 Q16 30 26 24 L24 11 L36 20 L40 5 L50 18 L60 5 L64 20 L76 11 L74 24 Q84 30 80 54 Q74 36 50 34 Q26 36 20 54Z', c);
      case 3: return P('M20 54 Q18 20 50 19 Q82 20 80 54 Q72 30 44 38 Q30 40 20 54Z', c);
      case 5: return P('M42 31 Q39 14 44 1 L48 10 L50 -3 L53 10 L57 1 Q61 14 58 31 Q50 34 42 31Z', c);
      case 6: return blob([[30, 33, 7], [40, 28, 7], [50, 26, 7], [60, 28, 7], [70, 33, 7]], c);
    }
    return '';
  }
  function outfit(i, c) {
    const B = 'M22 124 C22 96 33 84 50 84 C67 84 78 96 78 124 Z';
    switch (i) {
      case 0: return P(B, c) + P('M42 85 Q50 94 58 85');
      case 1: return P(B, c) + P('M29 91 Q50 106 71 91 Q66 83 50 83 Q34 83 29 91Z', shade(c, -0.08))
        + P('M45 96 L44 106') + P('M55 96 L56 106') + P('M35 124 L37 111 Q50 107 63 111 L65 124', shade(c, -0.05));
      case 2: { const sh = c === '#f4f4f4' ? '#3b82f6' : '#f4f4f4';
        return P(B, sh) + P('M33 124 L35 99 L65 99 L67 124Z', c) + P('M35 100 L33 87 L38 86 L40 100Z', c) + P('M65 100 L67 87 L62 86 L60 100Z', c)
          + C(39, 104, 1.8, '#ffd84a') + C(61, 104, 1.8, '#ffd84a'); }
      case 3: { const tie = c === '#e5484d' ? '#1a1a1a' : '#e5484d';
        return P(B, c) + P('M41 85 L50 106 L59 85Z', '#fafafa') + P('M50 89 L46.5 93 L50 109 L53.5 93Z', tie) + P('M41 85 L46 103') + P('M59 85 L54 103'); }
      case 4: return P(B, c) + P('M35 89 Q39 96 43 89 Q47 96 50 89 Q53 96 57 89 Q61 96 65 89', '')
        + `<path d="M50 97 V111 M45 101.5 H55" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M50 97 V111 M45 101.5 H55" stroke="#ffd84a" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return '';
  }
  function head(i, skin) {
    const ears = i === 1 ? C(24.5, 56, 6, skin) + C(75.5, 56, 6, skin) : C(21, 56, 6, skin) + C(79, 56, 6, skin);
    if (i === 1) return ears + `<ellipse cx="50" cy="53" rx="26" ry="31" fill="${skin}" ${S}/>`;
    if (i === 2) return ears + `<rect x="21" y="24" width="58" height="57" rx="17" fill="${skin}" ${S}/>`;
    return ears + C(50, 52, 30, skin);
  }
  function eye(t, x, y) {
    switch (t) {
      case 0: return `<circle cx="${x}" cy="${y}" r="3.7" fill="${K}"/>`;
      case 1: return C(x, y, 6.5, '#fff') + `<circle cx="${x + 0.8}" cy="${y + 0.8}" r="3.8" fill="${K}"/><circle cx="${x - 0.9}" cy="${y - 1.4}" r="1.4" fill="#fff"/>`;
      case 2: return P(`M${x - 6} ${y} Q${x} ${y + 4} ${x + 6} ${y}`) + P(`M${x - 6} ${y - 1} L${x + 6} ${y - 1}`);
      case 3: return P(`M${x - 6} ${y + 2} Q${x} ${y - 6} ${x + 6} ${y + 2}`);
      case 6: return P(`M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}`);
      case 7: return P(`M${x} ${y + 5} C${x - 9} ${y - 1} ${x - 5} ${y - 8} ${x} ${y - 3} C${x + 5} ${y - 8} ${x + 9} ${y - 1} ${x} ${y + 5}Z`, '#ff3d6e');
    }
    return '';
  }
  function eyes(i) {
    if (i === 4) return eye(0, 39, 53) + eye(0, 61, 53) + P('M32 43 L44 47') + P('M68 43 L56 47');
    if (i === 5) return eye(1, 39, 52) + eye(3, 61, 52);
    return eye(i, 39, 52) + eye(i, 61, 52);
  }
  function mouth(i) {
    switch (i) {
      case 0: return P('M43 65 Q50 72 57 65');
      case 1: return P('M41 64 Q50 77 59 64Z', '#fff');
      case 2: return `<ellipse cx="50" cy="68" rx="4" ry="5" fill="#6b1d2a" ${S}/>`;
      case 3: return P('M44 67 L56 67');
      case 4: return P('M47 68.5 Q50 77 53 68.5', '#ff7a9a') + P('M42 64 Q50 73 58 64');
      case 5: return P('M43 67 Q52 70 58 63');
      case 6: return P('M45 66.6 L46.6 70.5 L48.2 67.6Z', '#fff') + P('M51.8 67.6 L53.4 70.5 L55 66.6Z', '#fff') + P('M42 64 Q50 72 58 64');
      case 7: return P('M43 70 Q50 63 57 70');
    }
    return '';
  }
  const MUST = 'M39 63 Q44 57 50 61 Q56 57 61 63 Q56 65 50 63 Q44 65 39 63Z';
  function fhairUnder(i, c) {
    if (i === 3) return P('M23 56 Q24 89 50 92 Q76 89 77 56 Q72 72 60 72 Q50 77 40 72 Q28 72 23 56Z', c);
    if (i === 4) return P('M44 72 Q50 85 56 72 Q50 75.5 44 72Z', c);
    if (i === 5) return [[34, 70], [38, 74], [43, 76], [57, 76], [62, 74], [66, 70], [46, 79], [50, 80], [54, 79], [40, 79], [60, 79]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${c === '#f3f3f3' ? '#999' : c}" opacity=".75"/>`).join('');
    return '';
  }
  function fhairOver(i, c) {
    if (i === 1 || i === 3) return P(MUST, c);
    if (i === 2) return P('M50 61 Q44 57 38 61 Q34 64 33 59 Q30 67 38 65.5 Q45 64.5 50 63 Q55 64.5 62 65.5 Q70 67 67 59 Q66 64 62 61 Q56 57 50 61Z', c);
    return '';
  }
  function extraFace(i) {
    if (i === 1) return '<ellipse cx="31" cy="63" rx="5" ry="3" fill="#ff7a9a" opacity=".55"/><ellipse cx="69" cy="63" rx="5" ry="3" fill="#ff7a9a" opacity=".55"/>';
    if (i === 5) return [[30, 61], [34, 64], [29, 65], [70, 61], [66, 64], [71, 65]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#8a4b2a"/>`).join('');
    if (i === 6) return P('M61 59 L74 63 L72.4 67.8 L59.4 63.8Z', '#f2c38e') + '<path d="M65 62 L68 63 M64.5 64 L67.5 65" stroke="#b98b5a" stroke-width="1"/>';
    if (i === 7) return P('M31 56 L33 60.5 L38 61 L34.2 64 L35.4 69 L31 66.3 L26.6 69 L27.8 64 L24 61 L29 60.5Z', '#ffd84a');
    return '';
  }
  function extraTop(i) {
    if (i === 2) return `<circle cx="39" cy="52" r="8.5" fill="#fff" fill-opacity=".18" ${S}/><circle cx="61" cy="52" r="8.5" fill="#fff" fill-opacity=".18" ${S}/>` + P('M47.5 51 Q50 48.5 52.5 51') + P('M30.5 51 L21 49') + P('M69.5 51 L79 49');
    if (i === 3) return P('M28 46 L48 46 L46 57 Q38 61 30 56Z', K) + P('M52 46 L72 46 L70 56 Q62 61 54 57Z', K) + P('M48 47 L52 47') + P('M21 47 L28 46') + P('M72 46 L79 47')
      + '<path d="M33 49 L37 49 M57 49 L61 49" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
    if (i === 4) return P('M21 42 Q38 44 54 49') + P('M69 49 Q75 46 80 44') + `<ellipse cx="61" cy="52" rx="8.5" ry="7.5" fill="${K}"/>`;
    return '';
  }
  function hat(i, c) {
    switch (i) {
      case 1: return P('M19 48 Q18 11 50 11 Q82 11 81 48Z', c) + P('M17 40 Q50 33 83 40 L83 50 Q50 43 17 50Z', shade(c, -0.12)) + C(50, 8, 6, shade(c, 0.1));
      case 2: return P('M20 45 Q20 13 50 13 Q80 13 80 45Z', c) + P('M52 43 Q80 35 97 43 Q82 51 52 47Z', shade(c, -0.12)) + C(50, 13, 2.6, shade(c, -0.12));
      case 3: { const band = c === '#1a1a1a' ? '#e5484d' : '#1a1a1a';
        return P('M33 31 L35 -14 L65 -14 L67 31Z', c) + P('M34 21 L66 21 L66.6 29 L33.4 29Z', band) + `<ellipse cx="50" cy="31" rx="31" ry="6" fill="${c}" ${S}/>`; }
      case 4: return P('M25 35 L23 8 L37 20 L50 1 L63 20 L77 8 L75 35Z', c) + C(50, 27, 3, '#e5484d') + C(36, 29, 2.4, '#3b82f6') + C(64, 29, 2.4, '#3fd17a');
      case 5: return `<ellipse cx="50" cy="3" rx="22" ry="6" fill="none" stroke="${K}" stroke-width="8"/><ellipse cx="50" cy="3" rx="22" ry="6" fill="none" stroke="#ffd84a" stroke-width="4"/>`;
      case 6: return P('M29 31 Q19 18 24 2 Q32 18 40 24Z', c) + P('M71 31 Q81 18 76 2 Q68 18 60 24Z', c);
      case 7: return P('M30 30 Q29 3 42 5 Q50 11 58 5 Q71 3 70 30Z', c) + P('M31 25 Q50 21 69 25 L69.6 30 Q50 26 30.4 30Z', shade(c, -0.18))
        + P('M6 29 Q9 41 50 39 Q91 41 94 29 Q97 21 87 25 Q50 33 13 25 Q3 21 6 29Z', c);
      case 8: return P('M50 -16 L33 31 L67 31Z', c) + `<circle cx="47" cy="5" r="2" fill="#fff"/><circle cx="54" cy="15" r="2" fill="#fff"/><circle cx="44" cy="22" r="2" fill="#fff"/>` + C(50, -16, 4.5, '#fff');
      case 9: return `<path d="M17 55 Q14 11 50 11 Q86 11 83 55" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="M17 55 Q14 11 50 11 Q86 11 83 55" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>`
        + `<rect x="10" y="45" width="13" height="21" rx="5" fill="${c}" ${S}/><rect x="77" y="45" width="13" height="21" rx="5" fill="${c}" ${S}/>`;
      case 10: return P('M21 40 L23 9 L43 25Z', c) + P('M79 40 L77 9 L57 25Z', c) + '<path d="M26 32 L27 17 L37 25Z M74 32 L73 17 L63 25Z" fill="#ff9dbb"/>';
    }
    return '';
  }

  function svg(look, opt) {
    opt = opt || {};
    const L = Object.assign({}, look);
    const skin = SKIN[L.skin] || SKIN[0], hc = HAIRC[L.hairc] || HAIRC[0], hatc = COL[L.hatc] || COL[0], oc = COL[L.outc] || COL[0];
    const vb = opt.viewBox || '0 -20 100 142';
    const hideHairFront = L.hair === 5 && [1, 2, 3, 7].includes(L.hat); // mohawk can't poke through a hat
    const parts = [
      hairBack(L.hair, hc),
      `<rect x="43" y="74" width="14" height="14" fill="${skin}" ${S}/>`,
      outfit(L.outfit, oc),
      head(L.head, skin),
      fhairUnder(L.fhair, hc),
      eyes(L.eyes),
      extraFace(L.extra),
      mouth(L.mouth),
      fhairOver(L.fhair, hc),
      hideHairFront ? '' : hairFront(L.hair, hc),
      extraTop(L.extra),
      hat(L.hat, hatc),
    ];
    const size = opt.height ? ` height="${opt.height}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size} overflow="${opt.viewBox ? 'hidden' : 'visible'}">${parts.join('')}</svg>`;
  }

  g.ChowaAvatar = { SLOTS, encode, decode, random, svg, hash };
})(typeof window !== 'undefined' ? window : globalThis);
