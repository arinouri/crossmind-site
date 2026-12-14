(function () {
  'use strict';
  const CFG = window.RECALL_CONFIG || {};
  const API = CFG.API_BASE ? window.RecallRemote(CFG.API_BASE) : window.RecallLocal;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = $('#app');
  let ME = null;

  // ---------------- icons (simple line icons) ----------------
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    reels: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="m10 11.5 5 3-5 3z"/>',
    heart: '<path d="M12 20.5s-8-4.6-8-10.6A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.9c0 6-8 10.6-8 10.6z"/>',
    comment: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.3A8.5 8.5 0 1 1 20.5 11.5z"/>',
    send: '<path d="M21.5 3 10 14.5M21.5 3l-7 18-4.5-6.5L3 10z"/>',
    save: '<path d="M6 3h12v18l-6-5-6 5z"/>',
    dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    back: '<path d="M15 5 8 12l7 7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    mute: '<path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    zip: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M10 3v2M10 7v2M10 11v2M8 15h4v3H8z"/>',
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24">${P[n]}</svg>`;

  // ---------------- helpers ----------------
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2300); }
  function ago(ts) {
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm';
    if (s < 86400) return Math.floor(s / 3600) + 'h';
    if (s < 604800) return Math.floor(s / 86400) + 'd';
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  const agoLong = ts => { const a = ago(ts); return /^\d+[mhd]$/.test(a) ? a.replace('m', ' minutes ago').replace('h', ' hours ago').replace('d', ' days ago').replace(/^1 (\w+)s/, '1 $1') : a; };
  function avatar(u, size = 32) {
    if (!u) return `<span class="av" style="width:${size}px;height:${size}px"></span>`;
    const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * .42)}px;background:${esc(u.color || '#888')}`;
    if (u.avatar) return `<span class="av" style="${st}"><img data-media="${esc(u.avatar)}" alt=""></span>`;
    return `<span class="av" style="${st}">${esc((u.name || u.username || '?')[0].toUpperCase())}</span>`;
  }
  async function hydrate(root = document) {
    for (const el of $$('[data-media]', root)) {
      const ref = el.getAttribute('data-media'); el.removeAttribute('data-media');
      const url = await API.mediaUrl(ref);
      if (url) { el.src = url + (el.tagName === 'VIDEO' && el.dataset.thumb ? '#t=0.4' : ''); }
    }
    for (const n of $$('.note:not(.full)', root)) if (n.scrollHeight <= n.clientHeight + 4) n.classList.add('full');
    for (const el of $$('[data-poster]', root)) {
      const ref = el.getAttribute('data-poster'); el.removeAttribute('data-poster');
      const url = await API.mediaUrl(ref); if (url) el.poster = url;
    }
  }
  const prefs = {
    get() { try { return Object.assign({ limit: 30, hideLikes: false, breaks: true }, JSON.parse(localStorage.getItem('recall.prefs') || '{}')); } catch (e) { return { limit: 30, hideLikes: false, breaks: true }; } },
    set(p) { localStorage.setItem('recall.prefs', JSON.stringify(Object.assign(this.get(), p))); },
  };
  const fileKind = f => {
    const t = (f.type || '').toLowerCase(), n = (f.name || '').toLowerCase();
    if (t.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/.test(n)) return 'video';
    if (t.startsWith('image/') || /\.(png|jpe?g|gif|webp|heic)$/.test(n)) return 'image';
    if (/\.(md|txt)$/.test(n) || t === 'text/plain' || t === 'text/markdown') return 'text';
    if (/\.zip$/.test(n) || t.includes('zip')) return 'zip';
    return 'file';
  };
  const ext = n => ((n || '').split('.').pop() || 'file').slice(0, 4).toUpperCase();

  // ---------------- wellbeing timer ----------------
  // Counts time spent scrolling (feed, reels, explore). Nudges a break when the daily limit hits.
  const Well = {
    key() { return 'recall.time.' + new Date().toISOString().slice(0, 10); },
    get() { try { return JSON.parse(localStorage.getItem(this.key())) || { s: 0, videos: 0, notes: 0, snoozeUntil: 0, done: false }; } catch (e) { return { s: 0, videos: 0, notes: 0, snoozeUntil: 0, done: false }; } },
    put(d) { localStorage.setItem(this.key(), JSON.stringify(d)); },
    seen: new Set(),
    mark(post) {
      if (this.seen.has(post.id)) return; this.seen.add(post.id);
      const d = this.get(); if (post.type === 'video') d.videos++; else d.notes++; this.put(d);
    },
    tick() {
      if (document.hidden || !ME) return;
      const r = route().name;
      if (!['home', 'reels', 'explore'].includes(r)) return;
      const d = this.get(); d.s += 5; this.put(d);
      const pill = $('#timer'); if (pill) this.paint(pill, d);
      const p = prefs.get();
      if (p.breaks && p.limit && d.s >= p.limit * 60 && Date.now() > d.snoozeUntil && !$('.break')) this.breakScreen(d);
    },
    paint(el, d = this.get()) {
      const m = Math.floor(d.s / 60), lim = prefs.get().limit;
      el.textContent = lim ? `${m}/${lim}m` : `${m}m`;
      el.classList.toggle('warn', !!lim && m >= lim * .8);
    },
    breakScreen(d, done) {
      $$('video').forEach(v => v.pause());
      const el = document.createElement('div'); el.className = 'break';
      el.innerHTML = `<div class="check" style="width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center">${ic('clock')}</div>
        <h2>${done ? 'Nice session.' : 'Study break?'}</h2>
        <p>${done ? 'That\'s it for today. Close the app and go use what you just learned.' : `You've hit your ${prefs.get().limit}-minute scroll limit for today. Here's what you got through:`}</p>
        <div class="stats"><div><b>${Math.floor(d.s / 60)}</b><span>minutes</span></div><div><b>${d.videos}</b><span>videos</span></div><div><b>${d.notes}</b><span>notes</span></div></div>
        ${done ? `<button class="btn" data-a="close">Back to app</button>` : `<button class="btn" data-a="done">I'm done for today</button><button class="btn ghost" data-a="more">5 more minutes</button>`}
        <p style="font-size:12px;opacity:.6">Change the limit in Settings</p>`;
      el.addEventListener('click', e => {
        const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
        const d2 = this.get();
        if (a === 'more') { d2.snoozeUntil = Date.now() + 5 * 60000; this.put(d2); el.remove(); }
        if (a === 'done') { d2.snoozeUntil = Date.now() + 60 * 60000; d2.done = true; this.put(d2); el.remove(); this.breakScreen(d2, true); }
        if (a === 'close') { el.remove(); location.hash = '#/u/' + ME.username; }
      });
      document.body.appendChild(el);
    },
  };
  setInterval(() => Well.tick(), 5000);

  // ---------------- router ----------------
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b, c] = h.split('/').map(decodeURIComponent);
    if (!a) return { name: 'home' };
    if (a === 'u' && c === 'friends') return { name: 'friends', username: b };
    if (a === 'u') return { name: 'profile', username: b };
    if (a === 'p') return { name: 'post', id: b };
    if (a === 'chat') return { name: 'chat', id: b };
    if (a === 'explore') return { name: 'explore', course: b };
    return { name: a };
  }
  let cleanup = [];
  function onLeave(fn) { cleanup.push(fn); }
  async function render() {
    cleanup.forEach(f => { try { f(); } catch (e) {} }); cleanup = [];
    closeSheet();
    $$('video').forEach(v => v.pause());
    if (!ME) return renderAuth();
    const r = route();
    const views = { home: viewHome, reels: viewReels, explore: viewExplore, create: viewCreate, profile: viewProfile, post: viewPost, inbox: viewInbox, chat: viewChat, activity: viewActivity, settings: viewSettings, friends: viewFriends, 'new-chat': viewNewChat, edit: viewEdit };
    const fn = views[r.name] || viewHome;
    window.scrollTo(0, 0);
    try { await fn(r); } catch (e) { console.error(e); app.innerHTML = shell(`<div class="empty"><h3>Something went wrong</h3><p>${esc(e.message)}</p></div>`); }
    refreshBadges();
  }
  window.addEventListener('hashchange', render);

  function nav(active, dark) {
    const L = (h, n, icon) => `<a href="${h}" class="${active === n ? 'on' : ''}" aria-label="${n}">${icon}</a>`;
    return `<nav class="nav ${dark ? 'dark' : ''}">
      ${L('#/', 'home', ic('home'))}${L('#/explore', 'explore', ic('search'))}${L('#/create', 'create', ic('plus'))}${L('#/reels', 'reels', ic('reels'))}
      ${L('#/u/' + encodeURIComponent(ME.username), 'profile', avatar(ME, 27).replace('class="av"', 'class="av me"'))}</nav>`;
  }
  function shell(body, { top = '', active = '', noNav = false } = {}) {
    return `<div class="wrap">${top}<main>${body}</main>${noNav ? '' : nav(active)}</div>`;
  }
  const backTop = (title, right = '') => `<header class="top"><button class="iconbtn" onclick="history.length>1?history.back():location.hash='#/'">${ic('back')}</button><div class="grow"><h2>${title}</h2></div>${right}</header>`;

  let badgeCache = { act: 0 };
  async function refreshBadges() {
    try {
      const act = await API.activity();
      const seen = +localStorage.getItem('recall.actSeen') || 0;
      const n = act.filter(a => a.kind === 'request' || a.createdAt > seen).length;
      badgeCache.act = n;
      const b = $('#act-badge'); if (b) { b.textContent = n; b.style.display = n ? '' : 'none'; }
      const chats = await API.chats();
      const unread = chats.filter(c => c.last && c.last.userId !== ME.id && c.last.createdAt > (+localStorage.getItem('recall.read.' + c.id) || 0)).length;
      const m = $('#dm-badge'); if (m) { m.textContent = unread; m.style.display = unread ? '' : 'none'; }
    } catch (e) {}
  }
  setInterval(() => { if (ME && route().name !== 'chat') refreshBadges(); }, 8000);

  // ---------------- auth ----------------
  function renderAuth(mode = 'login') {
    const local = API.mode === 'local';
    app.innerHTML = `<div class="auth">
      <div class="logo">Recall<span class="dot"></span></div>
      <p class="tag">Scroll that actually counts. Study videos, notes and your classmates.</p>
      <form id="af">
        ${mode === 'signup' ? `<label class="field"><span>Name</span><input name="name" autocomplete="name" placeholder="Your name"></label>` : ''}
        <label class="field"><span>Username</span><input name="username" autocapitalize="none" autocomplete="username" placeholder="e.g. aryan.studies" required></label>
        <label class="field"><span>Password</span><input name="password" type="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" required></label>
        <div class="err" id="aerr"></div>
        <button class="btn block">${mode === 'signup' ? 'Create account' : 'Log in'}</button>
      </form>
      <div class="switch">${mode === 'signup' ? 'Have an account? <button id="sw">Log in</button>' : 'New here? <button id="sw">Create an account</button>'}</div>
      ${local ? `<div class="modebox"><b>Preview mode.</b> Accounts and posts are saved on this device only, with a few demo classmates to try things with. Once the server is switched on, everyone at school shares one feed.</div>` : ''}
    </div>`;
    $('#sw').onclick = () => renderAuth(mode === 'signup' ? 'login' : 'signup');
    $('#af').onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      const btn = e.target.querySelector('button'); btn.disabled = true;
      try { ME = await (mode === 'signup' ? API.signup(f) : API.login(f)); location.hash = mode === 'signup' ? '#/edit' : '#/'; render(); }
      catch (err) { $('#aerr').textContent = err.message; btn.disabled = false; }
    };
  }

  // ---------------- post rendering ----------------
  function mediaBlock(p, { full = false } = {}) {
    if (p.type === 'video') return `<div class="media" data-dbl="${p.id}"><video data-media="${esc(p.media)}" ${p.thumb ? `data-poster="${esc(p.thumb)}"` : ''} playsinline muted loop preload="metadata"></video><button class="mute" data-mute>${ic('mute')}</button></div>`;
    if (p.type === 'image') return `<div class="media" data-dbl="${p.id}"><img data-media="${esc(p.media)}" alt=""></div>`;
    if (p.type === 'note') return `<div class="media" data-dbl="${p.id}" style="background:none"><a href="#/p/${p.id}" class="note ${full ? 'full' : ''}"><h3>${esc(p.noteTitle || 'Notes')}</h3><pre>${esc(p.noteBody)}</pre><div class="more">Tap to read all</div></a></div>`;
    return `<div class="filecard"><div class="ficon">${esc(ext(p.fileName))}</div><div style="min-width:0"><b>${esc(p.fileName || 'File')}</b><small style="color:var(--muted)">Shared file</small></div><a class="open" data-media-href="${esc(p.media)}" target="_blank" rel="noopener">Open</a></div>`;
  }
  function postHTML(p, opts = {}) {
    const hide = prefs.get().hideLikes && p.userId !== ME.id;
    return `<article class="post" data-post="${p.id}">
      <div class="post-h">
        <a href="#/u/${encodeURIComponent(p.user?.username || '')}">${avatar(p.user, 34)}</a>
        <div class="who"><a href="#/u/${encodeURIComponent(p.user?.username || '')}"><b>${esc(p.user?.username || 'unknown')}</b></a>
          ${p.course ? `<small><a href="#/explore/${encodeURIComponent(p.course)}" class="chip">${esc(p.course)}</a></small>` : ''}</div>
        <button class="iconbtn" data-act="menu">${ic('dots', 'sm')}</button>
      </div>
      ${mediaBlock(p, opts)}
      <div class="actions">
        <button data-act="like" class="${p.liked ? 'liked' : ''}" aria-label="Like">${ic('heart')}</button>
        <button data-act="comments" aria-label="Comment">${ic('comment')}</button>
        <button data-act="share" aria-label="Send">${ic('send')}</button>
        <span class="sp"></span>
        <button data-act="save" class="${p.saved ? 'saved' : ''}" aria-label="Save">${ic('save')}</button>
      </div>
      ${hide ? '' : `<div class="likes" data-likes>${p.likeCount} ${p.likeCount === 1 ? 'like' : 'likes'}</div>`}
      ${p.caption ? `<div class="cap"><b>${esc(p.user?.username)}</b>${esc(p.caption)}</div>` : ''}
      ${p.commentCount ? `<button class="linkish" data-act="comments">View ${p.commentCount === 1 ? '1 comment' : 'all ' + p.commentCount + ' comments'}</button>` : ''}
      <div class="ago">${agoLong(p.createdAt)}</div>
    </article>`;
  }
  // one delegated handler for every post on the page
  function wirePosts(root, posts) {
    const byId = Object.fromEntries(posts.map(p => [p.id, p]));
    $$('[data-media-href]', root).forEach(async a => { a.href = await API.mediaUrl(a.dataset.mediaHref); a.removeAttribute('data-media-href'); });
    root.addEventListener('click', async e => {
      const art = e.target.closest('[data-post]'); if (!art) return;
      const p = byId[art.dataset.post]; if (!p) return;
      const mute = e.target.closest('[data-mute]');
      if (mute) { const v = art.querySelector('video'); v.muted = !v.muted; window.__unmuted = !v.muted; mute.innerHTML = ic(v.muted ? 'mute' : 'sound'); return; }
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'like') return toggleLike(p, art);
      if (act === 'save') { p.saved = !p.saved; const b = art.querySelector('[data-act=save]'); b.classList.toggle('saved', p.saved); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); await API.save(p.id, p.saved); toast(p.saved ? 'Saved to your collection' : 'Removed from saved'); return; }
      if (act === 'comments') return openComments(p, art);
      if (act === 'share') return openShare(p);
      if (act === 'menu') return openPostMenu(p);
      const v = e.target.closest('.media video');
      if (v) { if (v.paused) v.play(); else v.pause(); }
    });
    let lastTap = 0;
    root.addEventListener('pointerup', e => {
      const m = e.target.closest('[data-dbl]'); if (!m || e.target.closest('button')) return;
      const t = Date.now();
      if (t - lastTap < 300) {
        const art = m.closest('[data-post]'); const p = byId[art.dataset.post];
        const burst = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        burst.setAttribute('viewBox', '0 0 24 24'); burst.setAttribute('class', 'burst'); burst.innerHTML = P.heart;
        m.appendChild(burst); setTimeout(() => burst.remove(), 850);
        if (!p.liked) toggleLike(p, art);
        e.preventDefault();
      }
      lastTap = t;
    });
  }
  async function toggleLike(p, art) {
    p.liked = !p.liked; p.likeCount += p.liked ? 1 : -1;
    const b = art.querySelector('[data-act=like]'); b.classList.toggle('liked', p.liked); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    const l = art.querySelector('[data-likes]'); if (l) l.textContent = `${p.likeCount} ${p.likeCount === 1 ? 'like' : 'likes'}`;
    try { await API.like(p.id, p.liked); } catch (e) { toast(e.message); }
  }
  // autoplay muted videos when they're mostly on screen; count what you actually looked at
  function watchVisibility(root, posts) {
    const byId = Object.fromEntries(posts.map(p => [p.id, p]));
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      const art = en.target; const v = art.querySelector('video');
      if (en.isIntersecting && en.intersectionRatio > .6) {
        const p = byId[art.dataset.post]; if (p) setTimeout(() => { if (en.target.isConnected) Well.mark(p); }, 1500);
        if (v) { v.muted = !window.__unmuted; const mb = art.querySelector('[data-mute]'); if (mb) mb.innerHTML = ic(v.muted ? 'mute' : 'sound'); v.play().catch(() => {}); }
      } else if (v) v.pause();
    }), { threshold: [0, .6, 1] });
    $$('[data-post]', root).forEach(a => io.observe(a));
    onLeave(() => io.disconnect());
  }

  // ---------------- sheets ----------------
  function openSheet(title, body, foot = '') {
    const r = $('#sheet-root');
    r.innerHTML = `<div class="backdrop"></div><div class="sheet" role="dialog"><div class="grab"></div>${title ? `<div class="sh-h">${title}</div>` : ''}<div class="sh-b">${body}</div>${foot ? `<div class="sh-f">${foot}</div>` : ''}</div>`;
    $('.backdrop', r).onclick = closeSheet;
    return $('.sheet', r);
  }
  function closeSheet() { $('#sheet-root').innerHTML = ''; }

  async function openComments(p, art) {
    const sh = openSheet('Comments', '<div class="spin"></div>', `<form class="composer" style="border:0;padding:0" id="cf">${avatar(ME, 32)}<input name="t" placeholder="Add a comment for ${esc(p.user?.username)}…" autocomplete="off"><button>Post</button></form>`);
    const body = $('.sh-b', sh);
    const paint = list => {
      body.innerHTML = (p.caption ? `<div class="cmt">${avatar(p.user, 32)}<div><b>${esc(p.user?.username)}</b>${esc(p.caption)}<small>${ago(p.createdAt)}</small></div></div>` : '') +
        (list.length ? list.map(c => `<div class="cmt">${avatar(c.user, 32)}<div><b>${esc(c.user?.username)}</b>${esc(c.text)}<small>${ago(c.createdAt)}</small></div></div>`).join('') : `<div class="empty" style="padding:30px"><h3>No comments yet</h3><p>Ask a question or add something the video missed.</p></div>`);
      hydrate(body);
    };
    let list = await API.comments(p.id); paint(list);
    $('#cf').onsubmit = async e => {
      e.preventDefault(); const inp = e.target.t; const t = inp.value.trim(); if (!t) return;
      inp.value = '';
      const c = await API.addComment(p.id, t); list.push(c); paint(list);
      p.commentCount++; body.scrollTop = 1e6;
      if (art) { const l = art.querySelector('.linkish'); if (l) l.textContent = `View all ${p.commentCount} comments`; }
    };
    hydrate(sh);
  }

  async function openShare(p) {
    const sh = openSheet('Send to', '<div class="spin"></div>');
    const [chats, friends] = await Promise.all([API.chats(), API.friends()]);
    const inChat = new Set(chats.filter(c => !c.isGroup).flatMap(c => c.members));
    const items = [
      ...chats.map(c => ({ key: 'c:' + c.id, label: chatName(c), sub: c.isGroup ? `${c.members.length} people` : '', av: chatAvatar(c) })),
      ...friends.filter(f => !inChat.has(f.id)).map(f => ({ key: 'u:' + f.id, label: f.name || f.username, sub: f.username, av: avatar(f, 44) })),
    ];
    const body = $('.sh-b', sh);
    if (!items.length) { body.innerHTML = `<div class="empty"><h3>No one to send to yet</h3><p>Add classmates as friends first.</p><a class="btn" href="#/explore">Find people</a></div>`; return; }
    body.innerHTML = items.map(i => `<button class="row" style="width:100%;text-align:left" data-k="${i.key}">${i.av}<div class="t"><b>${esc(i.label)}</b><small>${esc(i.sub)}</small></div><span class="pick">${ic('check')}</span></button>`).join('');
    hydrate(body);
    const picked = new Set();
    const foot = document.createElement('div'); foot.className = 'sh-f';
    foot.innerHTML = `<input id="sm" placeholder="Write a message…" style="width:100%;border:0;outline:0;padding:6px 2px 10px"><button class="btn block" id="sb" disabled>Send</button>`;
    sh.appendChild(foot);
    body.onclick = e => {
      const r = e.target.closest('[data-k]'); if (!r) return;
      const k = r.dataset.k; picked.has(k) ? picked.delete(k) : picked.add(k);
      r.querySelector('.pick').classList.toggle('on', picked.has(k));
      $('#sb').disabled = !picked.size; $('#sb').textContent = picked.size > 1 ? 'Send separately' : 'Send';
    };
    $('#sb').onclick = async () => {
      $('#sb').disabled = true;
      const text = $('#sm').value.trim();
      for (const k of picked) {
        const id = k.startsWith('c:') ? k.slice(2) : await API.openDM(k.slice(2));
        await API.send(id, { postId: p.id });
        if (text) await API.send(id, { text });
      }
      closeSheet(); toast('Sent');
    };
  }

  function openPostMenu(p) {
    const mine = p.userId === ME.id;
    const sh = openSheet('', `<div class="menu">
      ${mine ? '<button class="red" data-m="del">Delete</button>' : ''}
      <button data-m="open">Go to post</button>
      <button data-m="profile">About this account</button>
      <button data-m="copy">Copy link</button>
      <button data-m="cancel">Cancel</button></div>`);
    sh.onclick = async e => {
      const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
      closeSheet();
      if (m === 'del' && confirm('Delete this post?')) { await API.deletePost(p.id); toast('Deleted'); render(); }
      if (m === 'open') location.hash = '#/p/' + p.id;
      if (m === 'profile') location.hash = '#/u/' + encodeURIComponent(p.user.username);
      if (m === 'copy') { try { await navigator.clipboard.writeText(location.origin + location.pathname + '#/p/' + p.id); toast('Link copied'); } catch (e) { toast('Couldn\'t copy'); } }
    };
  }

  // ---------------- views ----------------
  async function viewHome() {
    const top = `<header class="top"><div class="grow logo">Recall<span class="dot"></span></div>
      <span class="timer-pill" id="timer"></span>
      <a class="iconbtn" href="#/activity" aria-label="Activity">${ic('heart')}<span class="badge" id="act-badge" style="display:none"></span></a>
      <a class="iconbtn" href="#/inbox" aria-label="Messages">${ic('send')}<span class="badge" id="dm-badge" style="display:none"></span></a></header>`;
    app.innerHTML = shell('<div class="spin"></div>', { top, active: 'home' });
    Well.paint($('#timer'));
    const [posts, courses] = await Promise.all([API.feed(), API.courses()]);
    const mine = new Set(ME.courses || []);
    const cs = [...courses.filter(c => mine.has(c.name)), ...courses.filter(c => !mine.has(c.name))];
    const hue = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
    const bubbles = `<div class="bubbles">
      <a class="bubble add" href="#/create"><span class="ring" style="background:none;padding:2px"><span class="inner">${ic('plus', 'sm')}</span></span><span>Post</span></a>
      ${cs.map(c => `<a class="bubble" href="#/explore/${encodeURIComponent(c.name)}"><span class="ring"><span class="inner" style="background:hsl(${hue(c.name)} 55% 45%)">${esc(c.name.replace(/\s+/, '<br>')).replace('&lt;br&gt;', '<br>')}</span></span><span>${c.count} posts</span></a>`).join('')}
    </div>`;
    const end = `<div class="caught"><div class="check">${ic('check')}</div><h3>You're all caught up</h3><p>That's everything from your friends and classes. Go turn it into marks.</p>
      <p><a class="btn gray" href="#/reels">Quiz yourself in Reels</a></p></div>`;
    const empty = `<div class="empty"><h3>Nothing here yet</h3><p>Post your first study video or notes, or add classmates.</p><a class="btn" href="#/create">Create a post</a></div>`;
    $('main').innerHTML = bubbles + (posts.length ? posts.map(p => postHTML(p)).join('') + end : empty);
    wirePosts($('main'), posts); watchVisibility($('main'), posts); hydrate();
  }

  async function viewReels() {
    app.innerHTML = `<div class="reels-top"><h2>Reels</h2><span class="timer-pill" id="timer" style="background:rgba(255,255,255,.15);color:#fff"></span></div><div class="reels" id="rl"><div class="spin"></div></div>${nav('reels', true)}`;
    Well.paint($('#timer'));
    const [vids, notes] = await Promise.all([API.reels(), API.explore('', '')]);
    const cards = notes.filter(n => n.type === 'note' && n.noteBody);
    const rl = $('#rl');
    if (!vids.length) { rl.innerHTML = `<div class="reel"><div class="empty-reels">${ic('reels')}<h3 style="color:#fff;margin:0">No study videos yet</h3><p>Post the first one.</p><a class="btn" href="#/create">Upload a video</a></div></div>`; return; }
    // a recall flashcard after every 4 videos
    const items = []; let ci = 0;
    vids.forEach((v, i) => { items.push({ kind: 'v', p: v }); if ((i + 1) % 4 === 0 && cards.length) items.push({ kind: 'r', p: cards[ci++ % cards.length] }); });
    items.push({ kind: 'end' });
    rl.innerHTML = items.map(it => {
      if (it.kind === 'end') return `<section class="reel recall-card"><div class="tag">Session check</div><h3>That's every video.</h3><p style="opacity:.8;max-width:300px">No endless loop here. Pick one thing you learned and explain it out loud in 30 seconds.</p><a class="btn" style="background:#fff;color:#1e1b4b" href="#/">Back to home</a></section>`;
      const p = it.p;
      if (it.kind === 'r') {
        const lines = p.noteBody.split('\n').filter(Boolean);
        return `<section class="reel recall-card" data-recall><div class="tag">Recall check · ${esc(p.course || 'notes')}</div><h3>${esc(p.noteTitle || 'Quick check')}</h3>
          <div class="flip front" data-back="${esc(p.noteBody)}">What do you remember about this?<br><br>Say it before you tap.</div><small>Tap the card to reveal · ${lines.length} points</small></section>`;
      }
      return `<section class="reel" data-post="${p.id}"><video data-media="${esc(p.media)}" ${p.thumb ? `data-poster="${esc(p.thumb)}"` : ''} playsinline loop preload="metadata"></video><div class="shade"></div>
        <div class="pause-ic">${ic('play')}</div>
        <div class="side">
          <button data-act="like" class="${p.liked ? 'liked' : ''}">${ic('heart')}<span data-likes>${prefs.get().hideLikes && p.userId !== ME.id ? '' : p.likeCount}</span></button>
          <button data-act="comments">${ic('comment')}<span>${p.commentCount}</span></button>
          <button data-act="share">${ic('send')}</button>
          <button data-act="save" class="${p.saved ? 'saved' : ''}">${ic('save')}</button>
        </div>
        <div class="info"><a class="u" href="#/u/${encodeURIComponent(p.user.username)}">${avatar(p.user, 32)}${esc(p.user.username)}</a>
          ${p.course ? `<span class="chip">${esc(p.course)}</span> ` : ''}<div style="margin-top:6px">${esc(p.caption)}</div></div></section>`;
    }).join('');
    hydrate(rl);
    const byId = Object.fromEntries(vids.map(p => [p.id, p]));
    rl.addEventListener('click', async e => {
      const flip = e.target.closest('.flip');
      if (flip) { if (flip.classList.contains('front')) { flip.classList.remove('front'); flip.textContent = flip.dataset.back; } return; }
      const sec = e.target.closest('[data-post]'); if (!sec) return;
      const p = byId[sec.dataset.post];
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'like') { p.liked = !p.liked; p.likeCount += p.liked ? 1 : -1; const b = sec.querySelector('[data-act=like]'); b.classList.toggle('liked', p.liked); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); const l = sec.querySelector('[data-likes]'); if (l.textContent !== '') l.textContent = p.likeCount; API.like(p.id, p.liked); return; }
      if (act === 'save') { p.saved = !p.saved; sec.querySelector('[data-act=save]').classList.toggle('saved', p.saved); API.save(p.id, p.saved); toast(p.saved ? 'Saved' : 'Removed from saved'); return; }
      if (act === 'comments') return openComments(p);
      if (act === 'share') return openShare(p);
      if (e.target.closest('a')) return;
      const v = sec.querySelector('video');
      if (v.paused) { v.play(); sec.classList.remove('paused'); } else { v.pause(); sec.classList.add('paused'); }
    });
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      const v = en.target.querySelector('video'); if (!v) return;
      if (en.isIntersecting && en.intersectionRatio > .7) {
        v.muted = false; v.currentTime = 0; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
        en.target.classList.remove('paused');
        const p = byId[en.target.dataset.post]; if (p) Well.mark(p);
      } else v.pause();
    }), { root: rl, threshold: [0, .7] });
    $$('.reel', rl).forEach(s => io.observe(s));
    onLeave(() => io.disconnect());
  }

  function tileHTML(p) {
    const kind = p.type === 'video' ? ic('reels', 'sm') : p.type === 'note' ? ic('note', 'sm') : '';
    if (p.type === 'note') return `<a class="tile n" href="#/p/${p.id}"><b>${esc(p.noteTitle || 'Notes')}</b><p>${esc((p.noteBody || '').slice(0, 220))}</p></a>`;
    if (p.type === 'file') return `<a class="tile f" href="#/p/${p.id}"><span class="ficon">${esc(ext(p.fileName))}</span>${esc(p.fileName || 'File')}</a>`;
    const m = p.type === 'video' ? (p.thumb ? `<img data-media="${esc(p.thumb)}" alt="" loading="lazy">` : `<video data-media="${esc(p.media)}" data-thumb="1" muted playsinline preload="metadata"></video>`) : `<img data-media="${esc(p.media)}" alt="" loading="lazy">`;
    return `<a class="tile" href="#/p/${p.id}">${m}<span class="kind">${kind}</span></a>`;
  }

  async function viewExplore(r) {
    let course = r.course || '', q = '';
    const top = `<header class="top"><div class="grow"><h2>${course ? esc(course) : 'Explore'}</h2></div><span class="timer-pill" id="timer"></span></header>`;
    app.innerHTML = shell(`<div class="search">${ic('search', 'sm')}<input id="q" placeholder="Search topics, courses, people" autocomplete="off"></div><div class="chips" id="chips"></div><div id="res"><div class="spin"></div></div>`, { top, active: 'explore' });
    Well.paint($('#timer'));
    const courses = await API.courses();
    const paintChips = () => {
      $('#chips').innerHTML = `<button data-c="" class="${!course ? 'on' : ''}">All</button>` + courses.map(c => `<button data-c="${esc(c.name)}" class="${course === c.name ? 'on' : ''}">${esc(c.name)}</button>`).join('');
    };
    paintChips();
    $('#chips').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; course = b.dataset.c; paintChips(); history.replaceState(null, '', course ? '#/explore/' + encodeURIComponent(course) : '#/explore'); $('.top h2').textContent = course || 'Explore'; run(); };
    let t;
    $('#q').oninput = e => { q = e.target.value.trim(); clearTimeout(t); t = setTimeout(run, 200); };
    async function run() {
      const [posts, people] = await Promise.all([API.explore(q, course), q ? API.searchUsers(q) : Promise.resolve([])]);
      $('#res').innerHTML =
        (people.length ? `<div class="section-h">People</div>` + people.slice(0, 6).map(u => `<a class="row" href="#/u/${encodeURIComponent(u.username)}">${avatar(u, 44)}<div class="t"><b>${esc(u.username)}</b><small>${esc(u.name)}${u.courses?.length ? ' · ' + esc(u.courses.join(', ')) : ''}</small></div></a>`).join('') + (posts.length ? `<div class="section-h">Posts</div>` : '') : '') +
        (posts.length ? `<div class="grid">${posts.map(tileHTML).join('')}</div>` : (people.length ? '' : `<div class="empty"><h3>Nothing found</h3><p>Try another topic or course code.</p></div>`));
      hydrate($('#res'));
    }
    run();
  }

  async function viewCreate() {
    let mode = 'media';
    app.innerHTML = shell(`<div class="seg" id="seg"><button data-m="media" class="on">Video / photo</button><button data-m="note">Notes</button><button data-m="bulk">Bulk / .zip</button></div><div class="pad" id="cf"></div>`, { top: backTop('New post'), active: 'create' });
    const courses = await API.courses();
    const courseList = [...new Set([...(ME.courses || []), ...courses.map(c => c.name)])];
    const courseField = `<label class="field"><span>Course</span><input name="course" list="cl" placeholder="e.g. COMP 4108" value="${esc(ME.courses?.[0] || '')}" autocomplete="off"><datalist id="cl">${courseList.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>`;
    const forms = {
      media: `<form id="pf"><label class="drop" id="drop"><input type="file" name="file" accept="video/*,image/*,.pdf,.ppt,.pptx,.doc,.docx" required><div id="prev">${ic('plus')}<p style="margin:8px 0 0"><b>Choose a study video or photo</b><br><small>MP4, MOV, images, or a PDF</small></p></div></label>
        ${courseField}<label class="field"><span>Caption</span><textarea name="caption" placeholder="What's this about? Add the key idea."></textarea></label><div class="err" id="perr"></div><button class="btn block">Share</button></form>`,
      note: `<form id="pf">${courseField}<label class="field"><span>Title</span><input name="noteTitle" placeholder="e.g. TOCTOU in one card" required></label>
        <label class="field"><span>Notes</span><textarea name="noteBody" style="min-height:220px" placeholder="Write it like you'd explain it to a friend. One idea per line works best for recall cards." required></textarea></label>
        <label class="field"><span>Caption (optional)</span><input name="caption"></label><div class="err" id="perr"></div><button class="btn block">Share notes</button></form>`,
      bulk: `<form id="pf"><label class="drop"><input type="file" name="files" multiple accept="video/*,image/*,.pdf,.zip,.md,.txt,.ppt,.pptx,.doc,.docx"><div>${ic('zip')}<p style="margin:8px 0 0"><b>Drop a .zip or pick many files</b><br><small>Each video, photo, PDF or .txt/.md note becomes its own post</small></p></div></label>
        <div id="bl"></div>${courseField}<label class="field"><span>Caption for all (optional)</span><input name="caption"></label><div class="progress" id="pg" style="display:none"><i></i></div><div class="err" id="perr"></div><button class="btn block" disabled id="bb">Post all</button></form>`,
    };
    let bulkFiles = [];
    function paint() {
      $$('#seg button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
      $('#cf').innerHTML = forms[mode];
      const f = $('#pf');
      if (mode === 'media') {
        f.file.onchange = () => {
          const file = f.file.files[0]; if (!file) return;
          const k = fileKind(file), url = URL.createObjectURL(file);
          $('#prev').innerHTML = k === 'video' ? `<video src="${url}" controls playsinline muted></video>` : k === 'image' ? `<img src="${url}">` : `<div class="filecard" style="border-radius:10px"><div class="ficon">${esc(ext(file.name))}</div><b>${esc(file.name)}</b></div>`;
          $('#drop input').required = false;
        };
      }
      if (mode === 'bulk') {
        f.files.onchange = async () => {
          bulkFiles = [];
          for (const file of f.files.files) {
            if (fileKind(file) === 'zip') {
              if (!window.JSZip) { $('#perr').textContent = 'Zip reader still loading, try again in a second'; continue; }
              const z = await JSZip.loadAsync(file);
              for (const ent of Object.values(z.files)) {
                if (ent.dir || /(^|\/)(__MACOSX|\.)/.test(ent.name)) continue;
                const name = ent.name.split('/').pop();
                const blob = await ent.async('blob');
                const typed = new File([blob], name, { type: guessMime(name) });
                const folder = ent.name.includes('/') ? ent.name.split('/').slice(-2, -1)[0] : '';
                bulkFiles.push({ file: typed, folder });
              }
            } else bulkFiles.push({ file, folder: '' });
          }
          bulkFiles = bulkFiles.filter(b => fileKind(b.file) !== 'zip');
          $('#bl').innerHTML = bulkFiles.length ? `<div class="bulk-list">${bulkFiles.map(b => `<div><span class="k">${fileKind(b.file) === 'text' ? 'note' : fileKind(b.file)}</span>${esc(b.file.name)}</div>`).join('')}</div>` : '';
          $('#bb').disabled = !bulkFiles.length; $('#bb').textContent = `Post all ${bulkFiles.length}`;
        };
      }
      f.onsubmit = async e => {
        e.preventDefault();
        const btn = f.querySelector('button.btn'); btn.disabled = true; $('#perr').textContent = '';
        const fd = Object.fromEntries(new FormData(f));
        try {
          if (mode === 'media') {
            const file = f.file.files[0]; if (!file) throw new Error('Pick a file first');
            const k = fileKind(file);
            btn.textContent = 'Uploading…';
            await API.createPost({ type: k === 'video' ? 'video' : k === 'image' ? 'image' : 'file', file, thumb: k === 'video' ? await makeThumb(file) : null, caption: fd.caption, course: fd.course });
          } else if (mode === 'note') {
            await API.createPost({ type: 'note', noteTitle: fd.noteTitle, noteBody: fd.noteBody, caption: fd.caption, course: fd.course });
          } else {
            $('#pg').style.display = '';
            let i = 0;
            for (const b of bulkFiles) {
              const k = fileKind(b.file);
              const title = b.file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
              if (k === 'text') await API.createPost({ type: 'note', noteTitle: title, noteBody: await b.file.text(), caption: fd.caption, course: fd.course || b.folder });
              else await API.createPost({ type: k === 'video' ? 'video' : k === 'image' ? 'image' : 'file', file: b.file, thumb: k === 'video' ? await makeThumb(b.file) : null, caption: fd.caption || title, course: fd.course || b.folder });
              $('#pg i').style.width = (++i / bulkFiles.length * 100) + '%';
              btn.textContent = `Posting ${i}/${bulkFiles.length}…`;
            }
          }
          toast('Posted'); location.hash = '#/u/' + encodeURIComponent(ME.username);
        } catch (err) { $('#perr').textContent = err.message; btn.disabled = false; btn.textContent = 'Try again'; }
      };
    }
    $('#seg').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; paint(); } };
    paint();
  }
  // grab a frame ~1s in as a JPEG thumbnail (phones often won't paint a video frame in a grid)
  function makeThumb(file) {
    return new Promise(res => {
      const v = document.createElement('video'); const url = URL.createObjectURL(file);
      let done = false; const fin = b => { if (done) return; done = true; URL.revokeObjectURL(url); res(b); };
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
      v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 3); };
      v.onseeked = () => {
        try {
          const w = 360, h = Math.round(w * (v.videoHeight / v.videoWidth || 16 / 9));
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(v, 0, 0, w, h);
          c.toBlob(b => fin(b ? new File([b], 'thumb.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', .75);
        } catch (e) { fin(null); }
      };
      v.onerror = () => fin(null); setTimeout(() => fin(null), 8000);
    });
  }
  function guessMime(n) {
    n = n.toLowerCase();
    const m = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', m4v: 'video/mp4', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', pdf: 'application/pdf', txt: 'text/plain', md: 'text/markdown' };
    return m[n.split('.').pop()] || 'application/octet-stream';
  }

  async function viewProfile(r) {
    const u = await API.getUser(r.username);
    if (!u) { app.innerHTML = shell(`<div class="empty"><h3>No account called @${esc(r.username)}</h3></div>`, { top: backTop('') }); return; }
    const isMe = u.id === ME.id;
    const top = `<header class="top">${isMe ? '' : `<button class="iconbtn" onclick="history.back()">${ic('back')}</button>`}<div class="grow"><h2>${esc(u.username)}</h2></div>${isMe ? `<a class="iconbtn" href="#/create">${ic('plus')}</a><a class="iconbtn" href="#/settings">${ic('gear')}</a>` : ''}</header>`;
    app.innerHTML = shell('<div class="spin"></div>', { top, active: isMe ? 'profile' : '' });
    const [stats, posts, fs] = await Promise.all([API.userStats(u.id), API.userPosts(u.id), isMe ? null : API.friendStatus(u.id)]);
    const fbtn = () => {
      if (isMe) return `<a class="btn gray" href="#/edit">Edit profile</a><button class="btn gray" id="shp">Share profile</button>`;
      const m = `<button class="btn gray" id="msg">Message</button>`;
      if (fs.status === 'friends') return `<button class="btn gray" id="fr">Friends ▾</button>${m}`;
      if (fs.status === 'sent') return `<button class="btn gray" id="fr">Requested</button>${m}`;
      if (fs.status === 'received') return `<button class="btn" id="fr">Accept request</button>${m}`;
      return `<button class="btn" id="fr">Add friend</button>${m}`;
    };
    let tab = 'grid';
    $('main').innerHTML = `<div class="prof"><div class="top-row">${avatar(u, 84)}<div class="stats">
        <div><b>${stats.posts}</b><span>${stats.posts === 1 ? 'post' : 'posts'}</span></div><a href="#/u/${encodeURIComponent(u.username)}/friends"><b>${stats.friends}</b><span>${stats.friends === 1 ? 'friend' : 'friends'}</span></a><div><b>${(u.courses || []).length}</b><span>${(u.courses || []).length === 1 ? 'course' : 'courses'}</span></div></div></div>
      <div class="nm">${esc(u.name)}</div>${u.bio ? `<div class="bio">${esc(u.bio)}</div>` : ''}
      ${(u.courses || []).length ? `<div class="courses">${u.courses.map(c => `<a class="chip" href="#/explore/${encodeURIComponent(c)}">${esc(c)}</a>`).join('')}</div>` : ''}
      <div class="btns" id="pb">${fbtn()}</div></div>
      <div class="tabs" id="tabs"><button data-t="grid" class="on">${ic('grid', 'sm')}</button><button data-t="notes">${ic('note', 'sm')}</button>${isMe ? `<button data-t="saved">${ic('save', 'sm')}</button>` : ''}</div><div id="tc"></div>`;
    hydrate($('.prof'));
    async function paintTab() {
      $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
      let list = tab === 'saved' ? await API.savedPosts() : posts;
      if (tab === 'grid') list = list.filter(p => p.type !== 'note');
      if (tab === 'notes') list = list.filter(p => p.type === 'note');
      const msg = { grid: isMe ? ['Share your first study video', 'Upload a clip or zip up a whole folder.'] : ['No videos yet', ''], notes: ['No notes yet', isMe ? 'Post a cheat sheet your classmates can save.' : ''], saved: ['Nothing saved', 'Tap the bookmark on any post to keep it here for exam week.'] }[tab];
      $('#tc').innerHTML = list.length ? `<div class="grid">${list.map(tileHTML).join('')}</div>` : `<div class="empty"><h3>${msg[0]}</h3><p>${msg[1]}</p>${isMe && tab !== 'saved' ? '<a class="btn" href="#/create">Create</a>' : ''}</div>`;
      hydrate($('#tc'));
    }
    $('#tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; paintTab(); } };
    paintTab();
    if (isMe) {
      $('#shp').onclick = async () => { const url = location.origin + location.pathname + '#/u/' + encodeURIComponent(u.username); try { if (navigator.share) await navigator.share({ title: 'Recall', url }); else { await navigator.clipboard.writeText(url); toast('Profile link copied'); } } catch (e) {} };
    } else {
      $('#msg').onclick = async () => { location.hash = '#/chat/' + await API.openDM(u.id); };
      $('#fr').onclick = async () => {
        if (fs.status === 'none') { await API.addFriend(u.id); toast(u.demo ? 'You\'re now friends' : 'Request sent'); }
        else if (fs.status === 'received') { await API.respondFriend(fs.id, true); toast('You\'re now friends'); }
        else if (fs.status === 'sent') { if (!confirm('Cancel friend request?')) return; await API.removeFriend(u.id); }
        else if (fs.status === 'friends') { if (!confirm(`Remove ${u.username} as a friend?`)) return; await API.removeFriend(u.id); }
        render();
      };
    }
  }

  async function viewEdit() {
    app.innerHTML = shell(`<form class="pad" id="ef">
      <div style="text-align:center;margin-bottom:16px"><label style="cursor:pointer;display:inline-block">${avatar(ME, 90)}<input type="file" name="av" accept="image/*" hidden><div style="color:var(--brand);font-weight:600;font-size:14px;margin-top:8px">Change photo</div></label></div>
      <label class="field"><span>Name</span><input name="name" value="${esc(ME.name)}"></label>
      <label class="field"><span>Bio</span><textarea name="bio" placeholder="program · year · what you're studying">${esc(ME.bio)}</textarea></label>
      <label class="field"><span>Your courses (comma separated)</span><input name="courses" value="${esc((ME.courses || []).join(', '))}" placeholder="COMP 4108, COMP 3004"></label>
      <div class="err" id="eerr"></div><button class="btn block">Save</button></form>`, { top: backTop('Edit profile'), active: 'profile' });
    hydrate($('#ef'));
    let avFile = null;
    $('#ef').av.onchange = e => { avFile = e.target.files[0]; if (avFile) { const a = $('#ef .av'); a.innerHTML = `<img src="${URL.createObjectURL(avFile)}">`; } };
    $('#ef').onsubmit = async e => {
      e.preventDefault(); const f = e.target;
      try {
        ME = await API.updateProfile({ name: f.name.value.trim(), bio: f.bio.value.trim(), courses: f.courses.value.split(',').map(s => s.trim().toUpperCase()).filter(Boolean), avatarFile: avFile });
        toast('Profile saved'); location.hash = '#/u/' + encodeURIComponent(ME.username);
      } catch (err) { $('#eerr').textContent = err.message; }
    };
  }

  async function viewPost(r) {
    app.innerHTML = shell('<div class="spin"></div>', { top: backTop('Post') });
    const p = await API.post(r.id);
    if (!p) { $('main').innerHTML = `<div class="empty"><h3>This post isn't available</h3></div>`; return; }
    $('main').innerHTML = postHTML(p, { full: true });
    wirePosts($('main'), [p]); watchVisibility($('main'), [p]); hydrate($('main'));
  }

  async function viewFriends(r) {
    const u = await API.getUser(r.username);
    app.innerHTML = shell('<div class="spin"></div>', { top: backTop(esc(u?.username || '') + ' · friends') });
    const list = await API.friends(u.id);
    $('main').innerHTML = list.length ? list.map(f => `<a class="row" href="#/u/${encodeURIComponent(f.username)}">${avatar(f, 44)}<div class="t"><b>${esc(f.username)}</b><small>${esc(f.name)}</small></div></a>`).join('') : `<div class="empty"><h3>No friends yet</h3>${u.id === ME.id ? '<p>Find classmates in Explore.</p><a class="btn" href="#/explore">Find people</a>' : ''}</div>`;
    hydrate();
  }

  async function viewActivity() {
    app.innerHTML = shell('<div class="spin"></div>', { top: backTop('Activity') });
    const [act, people] = await Promise.all([API.activity(), API.searchUsers('')]);
    localStorage.setItem('recall.actSeen', Date.now());
    const reqs = act.filter(a => a.kind === 'request'), rest = act.filter(a => a.kind !== 'request');
    const friendIds = new Set((await API.friends()).map(f => f.id));
    const sugg = people.filter(u => u.id !== ME.id && !friendIds.has(u.id) && !reqs.find(r => r.user.id === u.id)).slice(0, 8);
    $('main').innerHTML =
      (reqs.length ? `<div class="section-h">Friend requests</div>` + reqs.map(a => `<div class="row" data-r="${a.id}">${avatar(a.user, 44)}<a class="t" href="#/u/${encodeURIComponent(a.user.username)}"><b>${esc(a.user.username)}</b><small>wants to be friends · ${ago(a.createdAt)}</small></a><button class="btn" data-acc="1">Confirm</button><button class="btn gray" data-acc="0">Delete</button></div>`).join('') : '') +
      `<div class="section-h">Recent</div>` + (rest.length ? rest.map(a => `<a class="row" href="#/p/${a.postId}">${avatar(a.user, 44)}<div class="t" style="white-space:normal"><span style="font-size:14px"><b style="display:inline">${esc(a.user.username)}</b> ${a.kind === 'like' ? 'liked your post.' : 'commented: ' + esc(a.text)} <span style="color:var(--muted)">${ago(a.createdAt)}</span></span></div></a>`).join('') : `<div class="empty" style="padding:24px"><p>Likes and comments on your posts show up here.</p></div>`) +
      (sugg.length ? `<div class="section-h">Classmates you might know</div>` + sugg.map(u => `<div class="row">${avatar(u, 44)}<a class="t" href="#/u/${encodeURIComponent(u.username)}"><b>${esc(u.username)}</b><small>${esc(u.name)}${u.courses?.length ? ' · ' + esc(u.courses[0]) : ''}</small></a><button class="btn" data-add="${u.id}">Add</button></div>`).join('') : '');
    hydrate();
    $('main').onclick = async e => {
      const acc = e.target.closest('[data-acc]');
      if (acc) { const row = acc.closest('[data-r]'); await API.respondFriend(row.dataset.r, acc.dataset.acc === '1'); toast(acc.dataset.acc === '1' ? 'Request accepted' : 'Request removed'); row.remove(); refreshBadges(); }
      const add = e.target.closest('[data-add]');
      if (add) { await API.addFriend(add.dataset.add); add.textContent = 'Sent'; add.disabled = true; add.className = 'btn gray'; }
    };
  }

  // ---------------- messaging ----------------
  const chatName = c => c.isGroup ? (c.name || 'Group') : ((c.users || []).find(u => u && u.id !== ME.id)?.username || 'Chat');
  function chatAvatar(c, s = 44) {
    const others = (c.users || []).filter(u => u && u.id !== ME.id);
    if (!c.isGroup) return avatar(others[0], s);
    return `<span class="av-stack" style="width:${s}px;height:${s}px">${avatar(others[0], s * .72)}${avatar(others[1] || ME, s * .72)}</span>`;
  }
  async function viewInbox() {
    const top = backTop(esc(ME.username), `<a class="iconbtn" href="#/new-chat" aria-label="New message">${ic('edit')}</a>`);
    app.innerHTML = shell('<div class="spin"></div>', { top });
    const [chats, friends] = await Promise.all([API.chats(), API.friends()]);
    const row = c => {
      const unread = c.last && c.last.userId !== ME.id && c.last.createdAt > (+localStorage.getItem('recall.read.' + c.id) || 0);
      const preview = c.last ? (c.last.postId ? (c.last.userId === ME.id ? 'You sent a post' : 'Sent a post') : (c.last.userId === ME.id ? 'You: ' : '') + c.last.text) : 'Say hi 👋';
      return `<a class="row" href="#/chat/${c.id}">${chatAvatar(c)}<div class="t"><b style="${unread ? '' : 'font-weight:500'}">${esc(chatName(c))}</b><small style="${unread ? 'color:var(--fg);font-weight:600' : ''}">${esc(preview)} · ${ago(c.updatedAt)}</small></div>${unread ? '<span class="unread"></span>' : ''}</a>`;
    };
    $('main').innerHTML = (friends.length ? `<div class="bubbles" style="border:0">${friends.map(f => `<button class="bubble" data-dm="${f.id}">${avatar(f, 62)}<span>${esc(f.name || f.username)}</span></button>`).join('')}</div>` : '') +
      `<div class="section-h" style="display:flex;justify-content:space-between">Messages <a href="#/new-chat" style="color:var(--brand);font-size:14px">New group</a></div>` +
      (chats.length ? chats.map(row).join('') : `<div class="empty"><h3>Your messages</h3><p>Send study videos to friends or start a group chat for your class.</p><a class="btn" href="#/new-chat">Send message</a></div>`);
    hydrate();
    $('main').onclick = async e => { const b = e.target.closest('[data-dm]'); if (b) location.hash = '#/chat/' + await API.openDM(b.dataset.dm); };
  }
  async function viewNewChat() {
    app.innerHTML = shell('<div class="spin"></div>', { top: backTop('New message'), noNav: true });
    const friends = await API.friends();
    const picked = new Set();
    $('main').innerHTML = `<div class="pad" style="padding-bottom:6px"><label class="field" id="gn" style="display:none"><span>Group name</span><input id="gname" placeholder="e.g. 4108 final crew"></label></div>
      <div class="section-h">Friends</div>${friends.length ? friends.map(f => `<button class="row" style="width:100%;text-align:left" data-u="${f.id}">${avatar(f, 44)}<div class="t"><b>${esc(f.name || f.username)}</b><small>${esc(f.username)}</small></div><span class="pick">${ic('check')}</span></button>`).join('') : `<div class="empty"><p>Add friends first, then you can message them.</p><a class="btn" href="#/explore">Find people</a></div>`}
      <div style="position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;padding:12px 16px calc(12px + var(--safe-b));background:#fff;border-top:1px solid var(--line)"><button class="btn block" id="go" disabled>Chat</button></div>`;
    hydrate();
    $('main').onclick = e => {
      const r = e.target.closest('[data-u]'); if (!r) return;
      const id = r.dataset.u; picked.has(id) ? picked.delete(id) : picked.add(id);
      r.querySelector('.pick').classList.toggle('on', picked.has(id));
      $('#go').disabled = !picked.size; $('#gn').style.display = picked.size > 1 ? '' : 'none';
      $('#go').textContent = picked.size > 1 ? `Create group (${picked.size + 1})` : 'Chat';
    };
    $('#go').onclick = async () => {
      const ids = [...picked];
      location.hash = '#/chat/' + (ids.length === 1 ? await API.openDM(ids[0]) : await API.createGroup($('#gname').value.trim() || 'Study group', ids));
    };
  }
  async function viewChat(r) {
    const c = await API.chat(r.id);
    if (!c) { app.innerHTML = shell(`<div class="empty"><h3>Chat not found</h3></div>`, { top: backTop('') }); return; }
    const other = !c.isGroup && c.users.find(u => u && u.id !== ME.id);
    const title = `<a href="${other ? '#/u/' + encodeURIComponent(other.username) : '#/chat/' + c.id}" style="display:flex;align-items:center;gap:10px">${chatAvatar(c, 32)}<span style="min-width:0"><b style="display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(chatName(c))}</b><small style="color:var(--muted);font-size:12px;font-weight:400">${c.isGroup ? c.users.length + ' members' : esc(other?.name || '')}</small></span></a>`;
    app.innerHTML = `<div class="wrap chat-wrap">${backTop(title, c.isGroup ? `<button class="iconbtn" id="gi">${ic('users')}</button>` : '')}<div class="msgs" id="ms"><div class="spin"></div></div>
      <form class="composer" id="mf">${avatar(ME, 32)}<input name="t" placeholder="Message…" autocomplete="off" enterkeyhint="send"><button>Send</button></form></div>`;
    hydrate($('.top'));
    if (c.isGroup) $('#gi').onclick = () => { openSheet(esc(chatName(c)), c.users.map(u => `<a class="row" href="#/u/${encodeURIComponent(u.username)}">${avatar(u, 40)}<div class="t"><b>${esc(u.username)}</b><small>${esc(u.name)}</small></div></a>`).join('')); hydrate($('.sheet')); };
    let msgs = [], last = 0;
    const postCache = {};
    async function paint() {
      const box = $('#ms'); const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
      let html = '', prevDay = '', prevUser = '';
      for (const m of msgs) {
        const day = new Date(m.createdAt).toDateString();
        if (day !== prevDay) { html += `<div class="day">${day === new Date().toDateString() ? 'Today' : new Date(m.createdAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} ${new Date(m.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>`; prevDay = day; prevUser = ''; }
        const mine = m.userId === ME.id;
        if (c.isGroup && !mine && prevUser !== m.userId) html += `<div class="msg"><span class="who">${esc(m.user?.username)}</span></div>`;
        let bub;
        if (m.postId) {
          const p = postCache[m.postId] || (postCache[m.postId] = await API.post(m.postId));
          bub = p ? `<a class="shared" href="#/p/${p.id}"><div class="sh">${avatar(p.user, 22)}${esc(p.user.username)}</div><div class="sb">${tileHTML(p).replace(/<a /, '<div ').replace(/<\/a>$/, '</div>').replace(/href="[^"]*"/, '')}</div><div class="sc">${esc(p.caption || p.noteTitle || '')}</div></a>` : `<div class="bub" style="opacity:.6">Post unavailable</div>`;
        } else bub = `<div class="bub">${esc(m.text)}</div>`;
        html += `<div class="msg ${mine ? 'mine' : ''}">${mine ? '' : (prevUser === m.userId ? '<span class="sp"></span>' : avatar(m.user, 26))}${bub}</div>`;
        prevUser = m.userId;
      }
      box.innerHTML = html || `<div class="empty"><div style="display:inline-block">${chatAvatar(c, 80)}</div><h3>${esc(chatName(c))}</h3><p>${c.isGroup ? 'Group created. Share notes, videos and exam questions here.' : 'Start the conversation. You can send posts with the paper plane on any video.'}</p></div>`;
      hydrate(box);
      if (atBottom || !paint.done) box.scrollTop = box.scrollHeight; paint.done = true;
      if (msgs.length) localStorage.setItem('recall.read.' + c.id, msgs[msgs.length - 1].createdAt);
    }
    async function poll() {
      const fresh = await API.messages(c.id, last);
      const known = new Set(msgs.map(m => m.id));
      const add = fresh.filter(m => !known.has(m.id));
      if (add.length || !paint.done) { msgs = msgs.concat(add); last = msgs.length ? msgs[msgs.length - 1].createdAt : 0; await paint(); }
    }
    await poll();
    const h = setInterval(poll, 2500); onLeave(() => clearInterval(h));
    $('#mf').onsubmit = async e => {
      e.preventDefault(); const inp = e.target.t; const t = inp.value.trim(); if (!t) return; inp.value = '';
      await API.send(c.id, { text: t }); await poll();
    };
  }

  async function viewSettings() {
    const p = prefs.get(); const d = Well.get();
    app.innerHTML = shell(`
      <div class="section-h">Healthy scrolling</div>
      <div class="set-row"><div>Daily scroll limit<small>Recall asks you to take a break after this</small></div>
        <select id="lim" style="border:1px solid var(--line);border-radius:8px;padding:6px">${[15, 20, 30, 45, 60, 90, 0].map(m => `<option value="${m}" ${p.limit === m ? 'selected' : ''}>${m ? m + ' min' : 'No limit'}</option>`).join('')}</select></div>
      <div class="set-row"><div>Break reminders<small>Full-screen check-in when you hit the limit</small></div><button class="toggle ${p.breaks ? 'on' : ''}" data-t="breaks"></button></div>
      <div class="set-row"><div>Hide like counts<small>Only you see likes on your own posts</small></div><button class="toggle ${p.hideLikes ? 'on' : ''}" data-t="hideLikes"></button></div>
      <div class="set-row"><div>Today<small>${Math.floor(d.s / 60)} min · ${d.videos} videos · ${d.notes} notes</small></div><button class="btn gray" id="sum">See summary</button></div>
      <div class="section-h">Account</div>
      <div class="set-row"><div>Server<small>${API.mode === 'online' ? 'Online — everyone shares one feed' : 'Preview mode — saved on this device only'}</small></div></div>
      ${API.mode === 'local' ? `<div class="set-row"><div>Reset preview data<small>Clears every local account, post and chat</small></div><button class="btn gray" id="rst">Reset</button></div>` : ''}
      <div class="pad"><button class="btn block gray" id="lo" style="color:var(--like)">Log out</button></div>`, { top: backTop('Settings'), active: 'profile' });
    $('#lim').onchange = e => { prefs.set({ limit: +e.target.value }); toast('Limit saved'); };
    $$('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; const v = !prefs.get()[k]; prefs.set({ [k]: v }); b.classList.toggle('on', v); });
    $('#sum').onclick = () => Well.breakScreen(Well.get(), true);
    $('#lo').onclick = async () => { await API.logout(); ME = null; location.hash = '#/'; render(); };
    if ($('#rst')) $('#rst').onclick = async () => { if (!confirm('Delete all preview data on this device?')) return; await API.reset(); ME = null; location.hash = '#/'; render(); };
  }

  // ---------------- boot ----------------
  (async () => {
    app.innerHTML = '<div class="spin" style="margin-top:40vh"></div>';
    ME = await API.me();
    render();
  })();
})();
