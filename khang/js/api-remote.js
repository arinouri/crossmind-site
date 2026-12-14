// Online mode: talks to the Cloudflare Worker in /khang/worker (D1 + R2).
(function () {
  function make(base) {
    base = base.replace(/\/$/, '');
    let token = localStorage.getItem('recall.token') || '';
    async function call(path, opts = {}) {
      const headers = Object.assign({}, opts.headers || {});
      if (token) headers.Authorization = 'Bearer ' + token;
      let body = opts.body;
      if (body && !(body instanceof Blob) && typeof body !== 'string') { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
      const r = await fetch(base + path, { method: opts.method || (body ? 'POST' : 'GET'), headers, body });
      const data = r.headers.get('content-type')?.includes('json') ? await r.json() : null;
      if (!r.ok) throw new Error((data && data.error) || ('Request failed (' + r.status + ')'));
      return data;
    }
    const q = o => '?' + new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
    async function upload(file) {
      const r = await call('/upload' + q({ name: file.name }), { method: 'POST', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream' } });
      return r.key;
    }
    return {
      mode: 'online',
      async mediaUrl(ref) { if (!ref) return null; if (/^(https?:|\.|\/)/.test(ref)) return ref; return base + '/media/' + encodeURIComponent(ref); },
      async me() { if (!token) return null; try { return await call('/me'); } catch (e) { return null; } },
      async signup(b) { const r = await call('/signup', { body: b }); token = r.token; localStorage.setItem('recall.token', token); return r.user; },
      async login(b) { const r = await call('/login', { body: b }); token = r.token; localStorage.setItem('recall.token', token); return r.user; },
      async logout() { try { await call('/logout', { method: 'POST' }); } catch (e) {} token = ''; localStorage.removeItem('recall.token'); },
      async updateProfile(p) {
        const b = { name: p.name, bio: p.bio, courses: p.courses };
        if (p.avatarFile) b.avatar = await upload(p.avatarFile);
        return call('/me', { method: 'PATCH', body: b });
      },
      getUser: u => call('/users/' + encodeURIComponent(u)).catch(() => null),
      searchUsers: s => call('/users' + q({ q: s })),
      userStats: id => call('/users/id/' + id + '/stats'),
      friendStatus: id => call('/friends/status/' + id),
      addFriend: id => call('/friends/' + id, { method: 'POST' }),
      respondFriend: (rid, accept) => call('/friends/requests/' + rid, { body: { accept } }),
      removeFriend: id => call('/friends/' + id, { method: 'DELETE' }),
      friends: id => call('/friends' + q({ user: id })),
      activity: () => call('/activity'),
      feed: () => call('/feed'),
      reels: () => call('/reels'),
      explore: (s, course) => call('/explore' + q({ q: s, course })),
      courses: () => call('/courses'),
      userPosts: id => call('/users/id/' + id + '/posts'),
      savedPosts: () => call('/saved'),
      post: id => call('/posts/' + id).catch(() => null),
      async createPost(p) {
        const b = { type: p.type, caption: p.caption, course: p.course, noteTitle: p.noteTitle, noteBody: p.noteBody };
        if (p.file) { b.media = await upload(p.file); b.fileName = p.file.name; b.mime = p.file.type; }
        if (p.thumb) b.thumb = await upload(p.thumb);
        return call('/posts', { body: b });
      },
      deletePost: id => call('/posts/' + id, { method: 'DELETE' }),
      like: (id, on) => call('/posts/' + id + '/like', { method: on ? 'POST' : 'DELETE' }),
      save: (id, on) => call('/posts/' + id + '/save', { method: on ? 'POST' : 'DELETE' }),
      comments: id => call('/posts/' + id + '/comments'),
      addComment: (id, text) => call('/posts/' + id + '/comments', { body: { text } }),
      chats: () => call('/chats'),
      chat: id => call('/chats/' + id).catch(() => null),
      async openDM(id) { return (await call('/chats/dm/' + id, { method: 'POST' })).id; },
      async createGroup(name, members) { return (await call('/chats', { body: { name, members } })).id; },
      messages: (id, since) => call('/chats/' + id + '/messages' + q({ since })),
      send: (id, b) => call('/chats/' + id + '/messages', { body: b }),
    };
  }
  window.RecallRemote = make;
})();
