// Local mode: everything lives on this device (localStorage + IndexedDB for media).
// Same interface as api-remote.js so the app doesn't care which one it talks to.
(function () {
  const KEY = 'recall.v1';
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const now = () => Date.now();

  // ---------- media blobs in IndexedDB ----------
  let dbp;
  function idb() {
    if (!dbp) dbp = new Promise((res, rej) => {
      const r = indexedDB.open('recall-media', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('blobs');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function putBlob(key, blob) {
    const d = await idb();
    return new Promise((res, rej) => {
      const t = d.transaction('blobs', 'readwrite');
      t.objectStore('blobs').put(blob, key);
      t.oncomplete = res; t.onerror = () => rej(t.error);
    });
  }
  async function getBlob(key) {
    const d = await idb();
    return new Promise((res) => {
      const r = d.transaction('blobs').objectStore('blobs').get(key);
      r.onsuccess = () => res(r.result || null); r.onerror = () => res(null);
    });
  }
  const urlCache = {};
  async function mediaUrl(ref) {
    if (!ref) return null;
    if (/^(https?:|\.|\/)/.test(ref)) return ref;
    if (urlCache[ref]) return urlCache[ref];
    const b = await getBlob(ref);
    if (!b) return null;
    return (urlCache[ref] = URL.createObjectURL(b));
  }

  // ---------- structured data ----------
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.users) return s; } catch (e) {}
    return seed();
  }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn('save failed', e); } }
  save();

  function seed() {
    const s = { users: [], posts: [], comments: [], likes: [], saves: [], friends: [], chats: [], messages: [], session: null };
    const mk = (username, name, bio, color, courses) => {
      const u = { id: uid(), username, name, bio, color, avatar: null, courses, demo: true, createdAt: now() };
      s.users.push(u); return u;
    };
    const maya = mk('maya.studies', 'Maya', 'cs @ carleton · flashcard enjoyer', '#f97316', ['COMP 4108', 'COMP 3004']);
    const dev = mk('devcrams', 'Dev', 'i make notes so you don\'t have to', '#10b981', ['COMP 3004', 'COMP 4701']);
    const lina = mk('lina.notes', 'Lina', '4th year · security nerd', '#8b5cf6', ['COMP 4108']);
    const t = now();
    const P = (user, type, course, caption, extra, ago) => {
      const p = Object.assign({ id: uid(), userId: user.id, type, course, caption, createdAt: t - ago * 60000 }, extra);
      s.posts.push(p); return p;
    };
    P(maya, 'video', 'COMP 4108', 'CIA triad in under a minute. confidentiality ≠ integrity ≠ availability 🔐', { media: 'media/demo-cia.mp4', thumb: 'media/demo-cia.jpg' }, 40);
    P(dev, 'note', 'COMP 3004', 'my use case table template — prof wants it exactly like this', {
      noteTitle: 'Use case tables (3004)',
      noteBody: 'Name: verb + noun (e.g. "Withdraw Cash")\nInitiated by: the primary actor\nCommunicates with: every other actor\nEntry condition: what must be true first\nFlow of events: numbered, actor and system alternate\nExit condition: what is true after\nQuality requirements: NFRs that apply\n\nTip: one control object per use case AND per actor.'
    }, 95);
    P(lina, 'video', 'COMP 4108', 'TOCTOU explained with a tiny race 🏁 the check and the use aren\'t atomic', { media: 'media/demo-toctou.mp4', thumb: 'media/demo-toctou.jpg' }, 180);
    P(lina, 'note', 'COMP 4108', 'unix perms cheat sheet, save this before the final', {
      noteTitle: 'Unix permissions',
      noteBody: 'rwx = 4 2 1\nchmod 750 → owner rwx, group r-x, other ---\nsetuid (4xxx): runs as file OWNER\nsetgid (2xxx): runs as file GROUP\nsticky (1xxx) on /tmp: only owner can delete their files\n\nRecall: why is a setuid-root binary dangerous? Any bug runs as root.'
    }, 300);
    P(dev, 'video', 'COMP 3004', 'class diagram multiplicity — which end does the number go on?', { media: 'media/demo-uml.mp4', thumb: 'media/demo-uml.jpg' }, 420);
    P(maya, 'note', 'COMP 4108', 'STRIDE in one card', {
      noteTitle: 'STRIDE',
      noteBody: 'Spoofing → authentication\nTampering → integrity\nRepudiation → non-repudiation / logs\nInformation disclosure → confidentiality\nDenial of service → availability\nElevation of privilege → authorization'
    }, 600);
    // they're already friends with each other
    s.friends.push({ id: uid(), from: maya.id, to: dev.id, status: 'accepted', createdAt: t });
    s.friends.push({ id: uid(), from: lina.id, to: maya.id, status: 'accepted', createdAt: t });
    s.comments.push({ id: uid(), postId: s.posts[0].id, userId: dev.id, text: 'this saved me for the midterm fr', createdAt: t - 30 * 60000 });
    return s;
  }

  const me = () => S.users.find(u => u.id === S.session) || null;
  const pub = u => u && ({ id: u.id, username: u.username, name: u.name, bio: u.bio, color: u.color, avatar: u.avatar, courses: u.courses || [], demo: !!u.demo });
  const need = () => { const m = me(); if (!m) throw new Error('Not signed in'); return m; };
  const userById = id => pub(S.users.find(u => u.id === id));

  function decorate(p) {
    const m = me();
    return Object.assign({}, p, {
      user: userById(p.userId),
      likeCount: S.likes.filter(l => l.postId === p.id).length,
      liked: !!(m && S.likes.find(l => l.postId === p.id && l.userId === m.id)),
      saved: !!(m && S.saves.find(l => l.postId === p.id && l.userId === m.id)),
      commentCount: S.comments.filter(c => c.postId === p.id).length,
    });
  }
  function friendIds(id) {
    return S.friends.filter(f => f.status === 'accepted' && (f.from === id || f.to === id)).map(f => f.from === id ? f.to : f.from);
  }
  async function hash(pw) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('recall:' + pw));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  // Demo friends answer DMs so local mode doesn't feel dead.
  const replies = ['ooh good one, saving this', 'wait can you explain that part again?', 'study session at the library later?', 'lol same, I\'m cramming rn', 'sending you my notes in a sec 📚', 'that video helped so much'];
  function botReply(chat, sender) {
    const bots = chat.members.map(id => S.users.find(u => u.id === id)).filter(u => u && u.demo && u.id !== sender);
    if (!bots.length) return;
    const b = bots[Math.floor(Math.random() * bots.length)];
    setTimeout(() => {
      S.messages.push({ id: uid(), chatId: chat.id, userId: b.id, text: replies[Math.floor(Math.random() * replies.length)], createdAt: now() });
      save();
    }, 1800 + Math.random() * 2500);
  }

  window.RecallLocal = {
    mode: 'local',
    mediaUrl,
    async me() { return pub(me()); },
    async signup({ username, password, name }) {
      username = (username || '').trim().toLowerCase();
      if (!/^[a-z0-9._]{3,24}$/.test(username)) throw new Error('Username: 3–24 letters, numbers, . or _');
      if ((password || '').length < 6) throw new Error('Password needs 6+ characters');
      if (S.users.find(u => u.username === username)) throw new Error('That username is taken');
      const colors = ['#f97316', '#10b981', '#8b5cf6', '#ef4444', '#0ea5e9', '#eab308', '#ec4899'];
      const u = { id: uid(), username, name: name || username, bio: '', color: colors[Math.floor(Math.random() * colors.length)], avatar: null, courses: [], pw: await hash(password), createdAt: now() };
      S.users.push(u);
      // start with a request from a demo classmate so the inbox isn't empty
      const maya = S.users.find(x => x.username === 'maya.studies');
      if (maya) S.friends.push({ id: uid(), from: maya.id, to: u.id, status: 'pending', createdAt: now() });
      S.session = u.id; save(); return pub(u);
    },
    async login({ username, password }) {
      const u = S.users.find(x => x.username === (username || '').trim().toLowerCase() && !x.demo);
      if (!u || u.pw !== await hash(password)) throw new Error('Wrong username or password');
      S.session = u.id; save(); return pub(u);
    },
    async logout() { S.session = null; save(); },
    async updateProfile(patch) {
      const u = need();
      if (patch.avatarFile) { const k = 'm_' + uid(); await putBlob(k, patch.avatarFile); u.avatar = k; }
      ['name', 'bio'].forEach(k => { if (patch[k] !== undefined) u[k] = patch[k]; });
      if (patch.courses) u.courses = patch.courses;
      save(); return pub(u);
    },
    async getUser(username) { return pub(S.users.find(u => u.username === username)); },
    async searchUsers(q) {
      q = (q || '').toLowerCase();
      return S.users.filter(u => !q || u.username.includes(q) || (u.name || '').toLowerCase().includes(q)).slice(0, 30).map(pub);
    },
    async userStats(id) {
      return { posts: S.posts.filter(p => p.userId === id).length, friends: friendIds(id).length };
    },

    // ---- friends ----
    async friendStatus(otherId) {
      const m = need();
      const f = S.friends.find(f => (f.from === m.id && f.to === otherId) || (f.to === m.id && f.from === otherId));
      if (!f) return { status: 'none' };
      if (f.status === 'accepted') return { status: 'friends', id: f.id };
      return { status: f.from === m.id ? 'sent' : 'received', id: f.id };
    },
    async addFriend(otherId) {
      const m = need();
      if (S.friends.find(f => (f.from === m.id && f.to === otherId) || (f.to === m.id && f.from === otherId))) return;
      const other = S.users.find(u => u.id === otherId);
      // demo classmates accept right away
      S.friends.push({ id: uid(), from: m.id, to: otherId, status: other && other.demo ? 'accepted' : 'pending', createdAt: now() });
      save();
    },
    async respondFriend(reqId, accept) {
      const f = S.friends.find(f => f.id === reqId); if (!f) return;
      if (accept) f.status = 'accepted'; else S.friends = S.friends.filter(x => x !== f);
      save();
    },
    async removeFriend(otherId) {
      const m = need();
      S.friends = S.friends.filter(f => !((f.from === m.id && f.to === otherId) || (f.to === m.id && f.from === otherId)));
      save();
    },
    async friends(id) { return friendIds(id || need().id).map(userById); },
    async activity() {
      const m = need();
      const reqs = S.friends.filter(f => f.to === m.id && f.status === 'pending').map(f => ({ kind: 'request', id: f.id, user: userById(f.from), createdAt: f.createdAt }));
      const mine = new Set(S.posts.filter(p => p.userId === m.id).map(p => p.id));
      const likes = S.likes.filter(l => mine.has(l.postId) && l.userId !== m.id).map(l => ({ kind: 'like', user: userById(l.userId), postId: l.postId, createdAt: l.createdAt }));
      const comms = S.comments.filter(c => mine.has(c.postId) && c.userId !== m.id).map(c => ({ kind: 'comment', user: userById(c.userId), postId: c.postId, text: c.text, createdAt: c.createdAt }));
      return [...reqs, ...likes, ...comms].sort((a, b) => b.createdAt - a.createdAt).slice(0, 60);
    },

    // ---- posts ----
    async feed() {
      const m = need();
      const ids = new Set([m.id, ...friendIds(m.id)]);
      const friendsPosts = S.posts.filter(p => ids.has(p.userId));
      // with few friends, fill with courses you follow, then everything
      const rest = S.posts.filter(p => !ids.has(p.userId));
      return [...friendsPosts, ...rest].sort((a, b) => b.createdAt - a.createdAt).slice(0, 80).map(decorate);
    },
    async reels() { return S.posts.filter(p => p.type === 'video').sort((a, b) => b.createdAt - a.createdAt).map(decorate); },
    async explore(q, course) {
      q = (q || '').toLowerCase();
      return S.posts.filter(p => (!course || p.course === course) && (!q || (p.caption || '').toLowerCase().includes(q) || (p.noteTitle || '').toLowerCase().includes(q) || (p.course || '').toLowerCase().includes(q)))
        .sort((a, b) => b.createdAt - a.createdAt).map(decorate);
    },
    async courses() {
      const c = {}; S.posts.forEach(p => { if (p.course) c[p.course] = (c[p.course] || 0) + 1; });
      return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
    },
    async userPosts(id) { return S.posts.filter(p => p.userId === id).sort((a, b) => b.createdAt - a.createdAt).map(decorate); },
    async savedPosts() { const m = need(); const ids = S.saves.filter(s => s.userId === m.id).map(s => s.postId); return S.posts.filter(p => ids.includes(p.id)).map(decorate); },
    async post(id) { const p = S.posts.find(p => p.id === id); return p ? decorate(p) : null; },
    async createPost({ type, file, thumb, caption, course, noteTitle, noteBody }) {
      const m = need();
      const p = { id: uid(), userId: m.id, type, caption: caption || '', course: (course || '').trim(), createdAt: now() };
      if (file) { const k = 'm_' + uid(); await putBlob(k, file); p.media = k; p.fileName = file.name; p.mime = file.type; }
      if (thumb) { const k = 't_' + uid(); await putBlob(k, thumb); p.thumb = k; }
      if (type === 'note') { p.noteTitle = noteTitle || ''; p.noteBody = noteBody || ''; }
      S.posts.push(p); save(); return decorate(p);
    },
    async deletePost(id) { const m = need(); S.posts = S.posts.filter(p => !(p.id === id && p.userId === m.id)); save(); },
    async like(id, on) {
      const m = need();
      S.likes = S.likes.filter(l => !(l.postId === id && l.userId === m.id));
      if (on) S.likes.push({ postId: id, userId: m.id, createdAt: now() });
      save();
    },
    async save(id, on) {
      const m = need();
      S.saves = S.saves.filter(l => !(l.postId === id && l.userId === m.id));
      if (on) S.saves.push({ postId: id, userId: m.id, createdAt: now() });
      save();
    },
    async comments(postId) { return S.comments.filter(c => c.postId === postId).sort((a, b) => a.createdAt - b.createdAt).map(c => Object.assign({}, c, { user: userById(c.userId) })); },
    async addComment(postId, text) { const m = need(); const c = { id: uid(), postId, userId: m.id, text, createdAt: now() }; S.comments.push(c); save(); return Object.assign({}, c, { user: pub(m) }); },

    // ---- chats ----
    async chats() {
      const m = need();
      S = load(); // pick up bot replies
      return S.chats.filter(c => c.members.includes(m.id)).map(c => {
        const msgs = S.messages.filter(x => x.chatId === c.id);
        const last = msgs[msgs.length - 1];
        return Object.assign({}, c, { users: c.members.map(userById), last, updatedAt: last ? last.createdAt : c.createdAt });
      }).sort((a, b) => b.updatedAt - a.updatedAt);
    },
    async chat(id) { const c = S.chats.find(c => c.id === id); return c && Object.assign({}, c, { users: c.members.map(userById) }); },
    async openDM(otherId) {
      const m = need();
      let c = S.chats.find(c => !c.isGroup && c.members.length === 2 && c.members.includes(m.id) && c.members.includes(otherId));
      if (!c) { c = { id: uid(), isGroup: false, name: '', members: [m.id, otherId], createdAt: now() }; S.chats.push(c); save(); }
      return c.id;
    },
    async createGroup(name, memberIds) {
      const m = need();
      const c = { id: uid(), isGroup: true, name: name || 'Study group', members: [m.id, ...memberIds.filter(x => x !== m.id)], createdAt: now() };
      S.chats.push(c); save(); return c.id;
    },
    async messages(chatId, since) {
      S = load();
      return S.messages.filter(x => x.chatId === chatId && (!since || x.createdAt > since)).map(x => Object.assign({}, x, { user: userById(x.userId) }));
    },
    async send(chatId, { text, postId }) {
      const m = need();
      const c = S.chats.find(c => c.id === chatId); if (!c) throw new Error('Chat not found');
      const msg = { id: uid(), chatId, userId: m.id, text: text || '', postId: postId || null, createdAt: now() };
      S.messages.push(msg); save();
      botReply(c, m.id);
      return msg;
    },
    async reset() { localStorage.removeItem(KEY); S = seed(); save(); },
  };
})();
