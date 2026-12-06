/* chowaobby chat characters — cow edition. Layers image parts from ./parts into one SVG.
   A look is a list of option indexes, packed into a base-36 code with a check character.
   New slots must only ever be ADDED to the END of SLOTS (old codes then still decode). */
(function (g) {
  const M = {"parts":{"body":[{"s":[171,170]},{"s":[168,171]},{"s":[167,174]},{"s":[164,170]},{"s":[165,173]},{"s":[166,172]},{"s":[158,171]},{"s":[161,174]},{"s":[163,173]}],"eyes":[{"a":[23,31],"b":[24,30]},{"a":[27,33],"b":[26,33]},{"a":[27,34],"b":[30,34]},{"a":[27,26],"b":[25,25]},{"a":[36,22],"b":[36,22]},{"a":[31,32],"b":[31,32]},{"a":[32,17],"b":[32,17]},{"a":[35,31],"b":[35,31]},{"a":[31,18],"b":[31,17]},{"a":[30,18],"b":[28,17]},{"a":[35,18],"b":[33,17]},{"a":[32,17],"b":[33,17]},{"a":[33,18],"b":[32,19]},{"a":[30,13],"b":[29,13]}],"nose":[{"s":[55,36]},{"s":[63,37]},{"s":[59,38]}],"mouth":[{"s":[26,14]},{"s":[27,14]},{"s":[32,26]},{"s":[35,39]},{"s":[30,12]},{"s":[23,26]},{"s":[34,27]}],"blush":[{"s":[29,18]},{"s":[24,17]},{"s":[26,21]},{"s":[24,22]},{"s":[24,21]},{"s":[19,16]},{"s":[22,17]},{"s":[20,16]},{"s":[21,17]},{"s":[21,17]},{"s":[25,19]}],"prop":[{"s":[39,42]},{"s":[20,37]},{"s":[38,40]},{"s":[40,44]},{"s":[71,71]},{"s":[63,55]},{"s":[79,68]},{"s":[59,58]},{"s":[54,56]},{"s":[68,53]},{"s":[36,54]},{"s":[52,55]},{"s":[69,51]},{"s":[67,64]},{"s":[80,61]},{"s":[60,60]},{"s":[49,46]},{"s":[61,51]},{"s":[62,59]},{"s":[56,58]},{"s":[41,30]},{"s":[40,49]},{"s":[44,47]},{"s":[57,53]},{"s":[43,69]},{"s":[58,60]},{"s":[46,45]},{"s":[44,53]},{"s":[49,47]},{"s":[60,44]},{"s":[87,43]},{"s":[97,42]},{"s":[58,47]},{"s":[64,46]},{"s":[59,36]},{"s":[47,39]},{"s":[53,46]},{"s":[61,58]},{"s":[36,33]},{"s":[34,35]},{"s":[50,45]},{"s":[57,47]},{"s":[58,49]}],"hair":[{"s":[104,74]},{"s":[107,68]},{"s":[104,67]},{"s":[109,74]},{"s":[116,74]},{"s":[109,68]},{"s":[90,75]},{"s":[95,79]},{"s":[86,74]},{"s":[92,73]},{"s":[85,72]},{"s":[106,79]},{"s":[89,74]},{"s":[96,74]}],"horns":[{"a":[32,47],"b":[30,47]},{"a":[31,44],"b":[32,44]},{"a":[33,48],"b":[32,48]},{"a":[39,45],"b":[38,44]},{"a":[36,48],"b":[36,48]},{"a":[42,45],"b":[47,45]},{"a":[52,39],"b":[51,39]},{"a":[54,38],"b":[55,39]},{"a":[37,37],"b":[38,37]},{"a":[77,35],"single":1}],"hat":[{"s":[72,36]},{"s":[106,60]},{"s":[91,60]},{"s":[64,61]},{"s":[80,48]},{"s":[102,65]},{"s":[97,69]},{"s":[95,69]},{"s":[96,72]},{"s":[93,72]},{"s":[76,54]},{"s":[99,82]},{"s":[102,82]},{"s":[107,75]},{"s":[104,70]},{"s":[103,68]},{"s":[98,67]},{"s":[93,67]},{"s":[81,67]},{"s":[80,65]}],"glasses":[{"s":[93,41]},{"s":[85,33]},{"s":[84,34]},{"s":[87,30]},{"s":[99,24]}],"neck":[{"s":[85,59]},{"s":[78,62]},{"s":[58,55]},{"s":[70,57]},{"s":[72,54]},{"s":[75,51]},{"s":[76,54]},{"s":[74,66]},{"s":[80,49]},{"s":[84,65]}],"tail":[{"s":[67,98]},{"s":[71,89]},{"s":[71,92]},{"s":[71,95]},{"s":[69,94]},{"s":[70,99]},{"s":[80,101]},{"s":[89,88]},{"s":[82,98]},{"s":[74,104]},{"s":[63,91]},{"s":[71,107]},{"s":[65,105]},{"s":[74,95]},{"s":[71,97]},{"s":[68,96]},{"s":[76,124]},{"s":[78,85]},{"s":[93,101]}]},"place":{"eyes":{"x":85,"y":64,"dx":23,"a":"cc"},"nose":{"x":85,"y":91,"a":"cc","s":0.8},"mouth":{"x":85,"y":107,"a":"cc","s":0.8},"blush":{"x":85,"y":88,"dx":40,"a":"cc","s":0.8},"hair":{"x":85,"y":52,"a":"cb","s":0.85},"horns":{"x":85,"y":32,"dx":40,"a":"cb"},"hat":{"x":85,"y":38,"a":"cb","s":0.95},"glasses":{"x":85,"y":64,"a":"cc"},"neck":{"x":85,"y":122,"a":"cc","s":0.8},"tail":{"x":128,"y":168,"a":"lb","s":0.75},"prop":{"x":168,"y":18,"a":"cc","s":0.7}}};
  const BASE = (function () {
    try { const s = document.currentScript && document.currentScript.src; if (s) return s.replace(/[^/]*$/, '') + 'parts/'; } catch (e) {}
    return 'parts/';
  })();
  const n = k => M.parts[k].length;
  // [id, label, number of choices, has a "none" choice]
  const SLOTS = [
    { id: 'body', label: 'Colour', none: false },
    { id: 'eyes', label: 'Eyes', none: false },
    { id: 'nose', label: 'Snout', none: true },
    { id: 'mouth', label: 'Mouth', none: true },
    { id: 'blush', label: 'Cheeks', none: true },
    { id: 'hair', label: 'Hair', none: true },
    { id: 'horns', label: 'Horns & wings', none: true },
    { id: 'hat', label: 'Hat', none: true },
    { id: 'glasses', label: 'Glasses', none: true },
    { id: 'neck', label: 'Neck', none: true },
    { id: 'tail', label: 'Tail', none: true },
    { id: 'prop', label: 'Floating thing', none: true },
  ].map(s => Object.assign(s, { n: n(s.id) + (s.none ? 1 : 0) }));
  const DARK = new Set([6]);                 // black cow: give face parts a white outline
  const DIG = '0123456789abcdefghijklmnopqrstuvwxyz';

  function check(body) {
    let s = 11;
    for (let i = 0; i < body.length; i++) s += (i + 5) * DIG.indexOf(body[i]);
    return DIG[s % 36];
  }
  const TOTAL = SLOTS.reduce((m, s) => m * s.n, 1);
  function encode(look) {
    let v = 0;
    for (let i = SLOTS.length - 1; i >= 0; i--) v = v * SLOTS[i].n + ((look[SLOTS[i].id] | 0) % SLOTS[i].n);
    const body = v.toString(36);
    return body + check(body);
  }
  function decode(code) {
    code = String(code || '').toLowerCase().trim();
    if (!/^[0-9a-z]{2,14}$/.test(code)) return null;
    const body = code.slice(0, -1);
    if (check(body) !== code.slice(-1)) return null;
    let v = parseInt(body, 36);
    if (!Number.isFinite(v) || v >= TOTAL) return null;
    const look = {};
    for (const s of SLOTS) { look[s.id] = v % s.n; v = Math.floor(v / s.n); }
    return look;
  }
  function hash(str) {
    let h = 2166136261;
    for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  // Random look; with a seed, the same name always gets the same look.
  function random(seed) {
    let x = seed == null ? (Math.random() * 4294967296) >>> 0 : (hash(seed) || 1);
    const r = m => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % m; };
    const look = {};
    for (const s of SLOTS) look[s.id] = r(s.n);
    const keep = { nose: 7, mouth: 6, blush: 5, hair: 4, horns: 3, hat: 4, glasses: 2, neck: 3, tail: 3, prop: 3 }; // out of 10
    for (const k in keep) if (r(10) >= keep[k]) look[k] = 0;            // keep randoms from being overloaded
    if (!look.nose && !look.mouth) look.mouth = 1 + r(n('mouth'));
    return look;
  }

  // ---------- drawing ----------
  let uid = 0;
  function img(file, w, h, x, y, flip) {
    const href = BASE + file + '.webp';
    const t = flip ? ` transform="translate(${(2 * x + w).toFixed(1)} 0) scale(-1 1)"` : '';
    return `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${t}/>`;
  }
  function at(p, w, h, x, y) {
    const s = p.s || 1; w *= s; h *= s;
    const ax = p.a[0] === 'l' ? 0 : p.a[0] === 'r' ? w : w / 2;
    const ay = p.a[1] === 't' ? 0 : p.a[1] === 'b' ? h : h / 2;
    return [w, h, x - ax, y - ay];
  }
  function layer(slot, look) {
    const k = look[slot] | 0;
    const S = SLOTS.find(s => s.id === slot);
    const idx = S.none ? k - 1 : k;
    if (idx < 0) return '';
    const e = M.parts[slot][idx], p = M.place[slot];
    if (!e || !p) return '';
    const f = slot + idx;
    if (e.s && p.dx == null) { const [w, h, x, y] = at(p, e.s[0], e.s[1], p.x, p.y); return img(f, w, h, x, y); }
    if (e.s) {                                // one piece used on both sides (cheeks)
      const L = at(p, e.s[0], e.s[1], p.x - p.dx, p.y), R = at(p, e.s[0], e.s[1], p.x + p.dx, p.y);
      return img(f, ...L) + img(f, ...R, true);
    }
    if (e.single) { const [w, h, x, y] = at(p, e.a[0], e.a[1], p.x, p.y); return img(f + 'a', w, h, x, y); }
    const L = at(p, e.a[0], e.a[1], p.x - p.dx, p.y);
    if (e.mirror) { const R = at(p, e.a[0], e.a[1], p.x + p.dx, p.y); return img(f + 'a', ...L) + img(f + 'a', ...R, true); }
    const R = at(p, e.b[0], e.b[1], p.x + p.dx, p.y);
    return img(f + 'a', ...L) + img(f + 'b', ...R);
  }

  const VIEW = '-28 -52 246 236';
  function svg(look, opt) {
    opt = opt || {};
    const L = Object.assign({}, look);
    const b = M.parts.body[L.body | 0] || M.parts.body[0];
    const id = 'cw' + (++uid);
    const dark = DARK.has(L.body | 0);
    const face = ['blush', 'eyes', 'nose', 'mouth'].map(s => layer(s, L)).join('');
    const parts = [
      layer('tail', L),
      img('body' + (L.body | 0), b.s[0], b.s[1], 85 - b.s[0] / 2, 172 - b.s[1]),
      dark ? `<g filter="url(#${id})">${face}</g>` : face,
      layer('hair', L), dark ? `<g filter="url(#${id})">${layer('glasses', L)}</g>` : layer('glasses', L),
      layer('neck', L), layer('horns', L), layer('hat', L), layer('prop', L),
    ];
    const defs = dark ? `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` : '';
    const size = opt.height ? ` height="${opt.height}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${opt.viewBox || VIEW}"${size} overflow="${opt.viewBox ? 'hidden' : 'visible'}">${defs}${parts.join('')}</svg>`;
  }
  // every part file, for preloading
  function files() {
    const out = [];
    for (const [slot, list] of Object.entries(M.parts)) list.forEach((e, i) => {
      if (e.s) out.push(BASE + slot + i + '.webp');
      else { out.push(BASE + slot + i + 'a.webp'); if (e.b) out.push(BASE + slot + i + 'b.webp'); }
    });
    return out;
  }

  g.ChowaAvatar = { SLOTS, encode, decode, random, svg, hash, files, VIEW };
})(typeof window !== 'undefined' ? window : globalThis);
