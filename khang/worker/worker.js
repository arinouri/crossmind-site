// Recall API — Cloudflare Worker + D1 (data) + R2 (videos/photos/files).
// Deploy steps are in README.md next to this file.

const MAX_UPLOAD = 200 * 1024 * 1024; // 200 MB per file
const uid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);
const now = () => Date.now();
const COLORS = ['#f97316', '#10b981', '#8b5cf6', '#ef4444', '#0ea5e9', '#eab308', '#ec4899'];

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

function cors(env, req) {
  const origin = req.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim());
  const ok = allowed.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : allowed[0] || '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization,Content-Type,Range',
    'Access-Control-Expose-Headers': 'Content-Range,Content-Length,Accept-Ranges',
    'Access-Control-Max-Age': '86400', Vary: 'Origin',
  };
}

async function hashPw(pw, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const pubUser = u => u && ({ id: u.id, username: u.username, name: u.name, bio: u.bio || '', color: u.color, avatar: u.avatar, courses: JSON.parse(u.courses || '[]') });

export default {
  async fetch(req, env) {
    const h = cors(env, req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    try {
      const res = await route(req, env);
      if (res instanceof Response) { Object.entries(h).forEach(([k, v]) => res.headers.set(k, v)); return res; }
      return new Response(JSON.stringify(res ?? { ok: true }), { headers: { ...h, 'Content-Type': 'application/json' } });
    } catch (e) {
      const status = e.status || 500;
      if (status === 500) console.error(e.stack || e);
      return new Response(JSON.stringify({ error: status === 500 ? 'Server error' : e.message }), { status, headers: { ...h, 'Content-Type': 'application/json' } });
    }
  },
};

async function route(req, env) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const M = req.method;
  const DB = env.DB;
  const one = (sql, ...a) => DB.prepare(sql).bind(...a).first();
  const all = async (sql, ...a) => (await DB.prepare(sql).bind(...a).all()).results;
  const run = (sql, ...a) => DB.prepare(sql).bind(...a).run();
  const body = async () => { try { return await req.json(); } catch (e) { return {}; } };
  const seg = path.split('/').filter(Boolean).map(decodeURIComponent);

  // ---- public media (keys are random, unguessable) ----
  if (seg[0] === 'media' && M === 'GET') {
    const key = seg.slice(1).join('/');
    const range = req.headers.get('Range');
    const obj = await env.MEDIA.get(key, range ? { range: req.headers } : undefined);
    if (!obj) throw new HttpError(404, 'Not found');
    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    headers.set('ETag', obj.httpEtag);
    if (range && obj.range) {
      const off = obj.range.offset ?? 0;
      const len = obj.range.length ?? (obj.size - off);
      headers.set('Content-Range', `bytes ${off}-${off + len - 1}/${obj.size}`);
      headers.set('Content-Length', String(len));
      return new Response(obj.body, { status: 206, headers });
    }
    headers.set('Content-Length', String(obj.size));
    return new Response(obj.body, { headers });
  }

  // ---- auth ----
  if (path === '/signup' && M === 'POST') {
    const b = await body();
    const username = String(b.username || '').trim().toLowerCase();
    if (!/^[a-z0-9._]{3,24}$/.test(username)) throw new HttpError(400, 'Username: 3–24 letters, numbers, . or _');
    if (String(b.password || '').length < 6) throw new HttpError(400, 'Password needs 6+ characters');
    if (await one('SELECT id FROM users WHERE username=?', username)) throw new HttpError(409, 'That username is taken');
    const id = uid(), salt = uid();
    await run('INSERT INTO users (id,username,name,bio,color,courses,pw,salt,created_at) VALUES (?,?,?,?,?,?,?,?,?)',
      id, username, String(b.name || username).slice(0, 60), '', COLORS[Math.floor(Math.random() * COLORS.length)], '[]', await hashPw(b.password, salt), salt, now());
    const token = uid() + uid();
    await run('INSERT INTO sessions VALUES (?,?,?)', token, id, now());
    return { token, user: pubUser(await one('SELECT * FROM users WHERE id=?', id)) };
  }
  if (path === '/login' && M === 'POST') {
    const b = await body();
    const u = await one('SELECT * FROM users WHERE username=?', String(b.username || '').trim().toLowerCase());
    if (!u || u.pw !== await hashPw(String(b.password || ''), u.salt)) throw new HttpError(401, 'Wrong username or password');
    const token = uid() + uid();
    await run('INSERT INTO sessions VALUES (?,?,?)', token, u.id, now());
    return { token, user: pubUser(u) };
  }

  // everything below needs a session
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/, '');
  const sess = token && await one('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=?', token);
  if (!sess) throw new HttpError(401, 'Please log in again');
  const me = sess;

  const usersById = async ids => {
    ids = [...new Set(ids.filter(Boolean))];
    if (!ids.length) return {};
    const rows = await all(`SELECT * FROM users WHERE id IN (${ids.map(() => '?').join(',')})`, ...ids);
    return Object.fromEntries(rows.map(r => [r.id, pubUser(r)]));
  };
  const friendIds = async id => (await all("SELECT CASE WHEN from_id=? THEN to_id ELSE from_id END AS fid FROM friends WHERE status='accepted' AND (from_id=? OR to_id=?)", id, id, id)).map(r => r.fid);
  const POST_SELECT = `SELECT p.*,
      (SELECT COUNT(*) FROM likes l WHERE l.post_id=p.id) AS like_count,
      (SELECT COUNT(*) FROM comments c WHERE c.post_id=p.id) AS comment_count,
      EXISTS(SELECT 1 FROM likes l WHERE l.post_id=p.id AND l.user_id=?) AS liked,
      EXISTS(SELECT 1 FROM saves s WHERE s.post_id=p.id AND s.user_id=?) AS saved
    FROM posts p`;
  const posts = async (where, ...args) => {
    const rows = await all(`${POST_SELECT} ${where}`, me.id, me.id, ...args);
    const us = await usersById(rows.map(r => r.user_id));
    return rows.map(r => ({
      id: r.id, userId: r.user_id, user: us[r.user_id], type: r.type, caption: r.caption, course: r.course,
      media: r.media, thumb: r.thumb, fileName: r.file_name, mime: r.mime, noteTitle: r.note_title, noteBody: r.note_body,
      createdAt: r.created_at, likeCount: r.like_count, commentCount: r.comment_count, liked: !!r.liked, saved: !!r.saved,
    }));
  };
  const member = async chatId => { if (!await one('SELECT 1 FROM chat_members WHERE chat_id=? AND user_id=?', chatId, me.id)) throw new HttpError(404, 'Chat not found'); };

  // ---- me / users ----
  if (path === '/me' && M === 'GET') return pubUser(me);
  if (path === '/me' && M === 'PATCH') {
    const b = await body();
    const courses = Array.isArray(b.courses) ? JSON.stringify(b.courses.map(c => String(c).slice(0, 20)).slice(0, 12)) : me.courses;
    await run('UPDATE users SET name=?, bio=?, courses=?, avatar=? WHERE id=?',
      b.name !== undefined ? String(b.name).slice(0, 60) : me.name, b.bio !== undefined ? String(b.bio).slice(0, 300) : me.bio, courses, b.avatar || me.avatar, me.id);
    return pubUser(await one('SELECT * FROM users WHERE id=?', me.id));
  }
  if (path === '/logout' && M === 'POST') { await run('DELETE FROM sessions WHERE token=?', token); return { ok: true }; }
  if (path === '/upload' && M === 'POST') {
    const len = +req.headers.get('Content-Length') || 0;
    if (len > MAX_UPLOAD) throw new HttpError(413, 'File is too big (200 MB max)');
    const name = (url.searchParams.get('name') || 'file').replace(/[^\w.\- ]+/g, '').slice(-80);
    const key = `${me.id}/${uid()}-${name}`;
    await env.MEDIA.put(key, req.body, { httpMetadata: { contentType: req.headers.get('Content-Type') || 'application/octet-stream' } });
    return { key };
  }
  if (path === '/users' && M === 'GET') {
    const q = '%' + (url.searchParams.get('q') || '').toLowerCase() + '%';
    return (await all('SELECT * FROM users WHERE lower(username) LIKE ? OR lower(name) LIKE ? ORDER BY created_at DESC LIMIT 30', q, q)).map(pubUser);
  }
  if (seg[0] === 'users' && seg[1] === 'id' && seg[3] === 'stats') {
    const p = await one('SELECT COUNT(*) AS n FROM posts WHERE user_id=?', seg[2]);
    return { posts: p.n, friends: (await friendIds(seg[2])).length };
  }
  if (seg[0] === 'users' && seg[1] === 'id' && seg[3] === 'posts') return posts('WHERE p.user_id=? ORDER BY p.created_at DESC LIMIT 200', seg[2]);
  if (seg[0] === 'users' && seg.length === 2 && M === 'GET') {
    const u = await one('SELECT * FROM users WHERE username=?', seg[1].toLowerCase());
    if (!u) throw new HttpError(404, 'No such user');
    return pubUser(u);
  }

  // ---- friends ----
  if (seg[0] === 'friends' && seg[1] === 'status') {
    const f = await one('SELECT * FROM friends WHERE (from_id=? AND to_id=?) OR (from_id=? AND to_id=?)', me.id, seg[2], seg[2], me.id);
    if (!f) return { status: 'none' };
    if (f.status === 'accepted') return { status: 'friends', id: f.id };
    return { status: f.from_id === me.id ? 'sent' : 'received', id: f.id };
  }
  if (seg[0] === 'friends' && seg[1] === 'requests' && M === 'POST') {
    const b = await body();
    const f = await one('SELECT * FROM friends WHERE id=? AND to_id=?', seg[2], me.id);
    if (!f) throw new HttpError(404, 'Request not found');
    if (b.accept) await run("UPDATE friends SET status='accepted' WHERE id=?", f.id); else await run('DELETE FROM friends WHERE id=?', f.id);
    return { ok: true };
  }
  if (seg[0] === 'friends' && seg.length === 2 && M === 'POST') {
    if (seg[1] === me.id) throw new HttpError(400, 'That\'s you');
    if (!await one('SELECT id FROM users WHERE id=?', seg[1])) throw new HttpError(404, 'No such user');
    const ex = await one('SELECT * FROM friends WHERE (from_id=? AND to_id=?) OR (from_id=? AND to_id=?)', me.id, seg[1], seg[1], me.id);
    if (ex && ex.status === 'pending' && ex.to_id === me.id) await run("UPDATE friends SET status='accepted' WHERE id=?", ex.id);
    else if (!ex) await run("INSERT INTO friends VALUES (?,?,?,'pending',?)", uid(), me.id, seg[1], now());
    return { ok: true };
  }
  if (seg[0] === 'friends' && seg.length === 2 && M === 'DELETE') {
    await run('DELETE FROM friends WHERE (from_id=? AND to_id=?) OR (from_id=? AND to_id=?)', me.id, seg[1], seg[1], me.id);
    return { ok: true };
  }
  if (path === '/friends' && M === 'GET') {
    const ids = await friendIds(url.searchParams.get('user') || me.id);
    return Object.values(await usersById(ids));
  }
  if (path === '/activity') {
    const reqs = await all("SELECT * FROM friends WHERE to_id=? AND status='pending' ORDER BY created_at DESC LIMIT 50", me.id);
    const likes = await all('SELECT l.* FROM likes l JOIN posts p ON p.id=l.post_id WHERE p.user_id=? AND l.user_id<>? ORDER BY l.created_at DESC LIMIT 40', me.id, me.id);
    const comms = await all('SELECT c.* FROM comments c JOIN posts p ON p.id=c.post_id WHERE p.user_id=? AND c.user_id<>? ORDER BY c.created_at DESC LIMIT 40', me.id, me.id);
    const us = await usersById([...reqs.map(r => r.from_id), ...likes.map(l => l.user_id), ...comms.map(c => c.user_id)]);
    return [
      ...reqs.map(r => ({ kind: 'request', id: r.id, user: us[r.from_id], createdAt: r.created_at })),
      ...likes.map(l => ({ kind: 'like', user: us[l.user_id], postId: l.post_id, createdAt: l.created_at })),
      ...comms.map(c => ({ kind: 'comment', user: us[c.user_id], postId: c.post_id, text: c.text, createdAt: c.created_at })),
    ].sort((a, b) => b.createdAt - a.createdAt).slice(0, 60);
  }

  // ---- posts ----
  if (path === '/feed') {
    // friends + your courses first, then the rest of the school, newest first
    const ids = [me.id, ...await friendIds(me.id)];
    const courses = JSON.parse(me.courses || '[]');
    const inIds = ids.map(() => '?').join(',');
    const inC = courses.length ? courses.map(() => '?').join(',') : "''";
    return posts(`ORDER BY (p.user_id IN (${inIds}) OR p.course IN (${inC})) DESC, p.created_at DESC LIMIT 100`, ...ids, ...courses);
  }
  if (path === '/reels') return posts("WHERE p.type='video' ORDER BY p.created_at DESC LIMIT 100");
  if (path === '/explore') {
    const q = '%' + (url.searchParams.get('q') || '').toLowerCase() + '%';
    const c = url.searchParams.get('course');
    return c
      ? posts("WHERE p.course=? AND (lower(coalesce(p.caption,'')||' '||coalesce(p.note_title,'')||' '||coalesce(p.course,'')) LIKE ?) ORDER BY p.created_at DESC LIMIT 150", c, q)
      : posts("WHERE lower(coalesce(p.caption,'')||' '||coalesce(p.note_title,'')||' '||coalesce(p.course,'')) LIKE ? ORDER BY p.created_at DESC LIMIT 150", q);
  }
  if (path === '/courses') return (await all("SELECT course AS name, COUNT(*) AS count FROM posts WHERE course<>'' GROUP BY course ORDER BY count DESC LIMIT 40")).map(r => ({ name: r.name, count: r.count }));
  if (path === '/saved') return posts('JOIN saves sv ON sv.post_id=p.id AND sv.user_id=? ORDER BY sv.created_at DESC', me.id);
  if (path === '/posts' && M === 'POST') {
    const b = await body();
    if (!['video', 'image', 'note', 'file'].includes(b.type)) throw new HttpError(400, 'Bad post type');
    if (b.type !== 'note' && !b.media) throw new HttpError(400, 'Missing file');
    if (b.media && !String(b.media).startsWith(me.id + '/')) throw new HttpError(400, 'Bad file');
    const id = uid();
    await run('INSERT INTO posts (id,user_id,type,caption,course,media,thumb,file_name,mime,note_title,note_body,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      id, me.id, b.type, String(b.caption || '').slice(0, 2200), String(b.course || '').trim().toUpperCase().slice(0, 20), b.media || null,
      b.thumb && String(b.thumb).startsWith(me.id + '/') ? b.thumb : null, b.fileName || null, b.mime || null,
      b.noteTitle ? String(b.noteTitle).slice(0, 120) : null, b.noteBody ? String(b.noteBody).slice(0, 20000) : null, now());
    return (await posts('WHERE p.id=?', id))[0];
  }
  if (seg[0] === 'posts' && seg.length === 2 && M === 'GET') {
    const p = (await posts('WHERE p.id=?', seg[1]))[0];
    if (!p) throw new HttpError(404, 'Post not found');
    return p;
  }
  if (seg[0] === 'posts' && seg.length === 2 && M === 'DELETE') {
    const p = await one('SELECT * FROM posts WHERE id=? AND user_id=?', seg[1], me.id);
    if (!p) throw new HttpError(404, 'Post not found');
    await DB.batch([
      DB.prepare('DELETE FROM posts WHERE id=?').bind(p.id), DB.prepare('DELETE FROM likes WHERE post_id=?').bind(p.id),
      DB.prepare('DELETE FROM saves WHERE post_id=?').bind(p.id), DB.prepare('DELETE FROM comments WHERE post_id=?').bind(p.id),
    ]);
    for (const k of [p.media, p.thumb]) if (k) await env.MEDIA.delete(k);
    return { ok: true };
  }
  if (seg[0] === 'posts' && (seg[2] === 'like' || seg[2] === 'save')) {
    const t = seg[2] === 'like' ? 'likes' : 'saves';
    if (M === 'POST') await run(`INSERT OR IGNORE INTO ${t} VALUES (?,?,?)`, seg[1], me.id, now());
    else await run(`DELETE FROM ${t} WHERE post_id=? AND user_id=?`, seg[1], me.id);
    return { ok: true };
  }
  if (seg[0] === 'posts' && seg[2] === 'comments') {
    if (M === 'POST') {
      const b = await body(); const text = String(b.text || '').trim().slice(0, 1000);
      if (!text) throw new HttpError(400, 'Empty comment');
      const c = { id: uid(), postId: seg[1], userId: me.id, text, createdAt: now() };
      await run('INSERT INTO comments VALUES (?,?,?,?,?)', c.id, c.postId, c.userId, c.text, c.createdAt);
      return { ...c, user: pubUser(me) };
    }
    const rows = await all('SELECT * FROM comments WHERE post_id=? ORDER BY created_at LIMIT 500', seg[1]);
    const us = await usersById(rows.map(r => r.user_id));
    return rows.map(r => ({ id: r.id, postId: r.post_id, userId: r.user_id, user: us[r.user_id], text: r.text, createdAt: r.created_at }));
  }

  // ---- chats ----
  const chatOut = async c => {
    const mem = (await all('SELECT user_id FROM chat_members WHERE chat_id=?', c.id)).map(r => r.user_id);
    const us = await usersById(mem);
    const last = await one('SELECT * FROM messages WHERE chat_id=? ORDER BY created_at DESC LIMIT 1', c.id);
    return {
      id: c.id, isGroup: !!c.is_group, name: c.name, createdAt: c.created_at, members: mem, users: mem.map(id => us[id]).filter(Boolean),
      last: last && { id: last.id, userId: last.user_id, text: last.text, postId: last.post_id, createdAt: last.created_at },
      updatedAt: last ? last.created_at : c.created_at,
    };
  };
  if (path === '/chats' && M === 'GET') {
    const cs = await all('SELECT c.* FROM chats c JOIN chat_members m ON m.chat_id=c.id WHERE m.user_id=?', me.id);
    return (await Promise.all(cs.map(chatOut))).sort((a, b) => b.updatedAt - a.updatedAt);
  }
  if (path === '/chats' && M === 'POST') {
    const b = await body();
    const fids = new Set(await friendIds(me.id));
    const members = [...new Set((b.members || []).filter(id => fids.has(id)))].slice(0, 50);
    if (!members.length) throw new HttpError(400, 'Pick at least one friend');
    const id = uid();
    await DB.batch([
      DB.prepare('INSERT INTO chats VALUES (?,1,?,?)').bind(id, String(b.name || 'Study group').slice(0, 60), now()),
      ...[me.id, ...members].map(m => DB.prepare('INSERT INTO chat_members VALUES (?,?)').bind(id, m)),
    ]);
    return { id };
  }
  if (seg[0] === 'chats' && seg[1] === 'dm' && M === 'POST') {
    const other = seg[2];
    if (!await one('SELECT id FROM users WHERE id=?', other)) throw new HttpError(404, 'No such user');
    const ex = await one(`SELECT c.id FROM chats c JOIN chat_members a ON a.chat_id=c.id AND a.user_id=? JOIN chat_members b ON b.chat_id=c.id AND b.user_id=? WHERE c.is_group=0`, me.id, other);
    if (ex) return { id: ex.id };
    const id = uid();
    await DB.batch([DB.prepare("INSERT INTO chats VALUES (?,0,'',?)").bind(id, now()), DB.prepare('INSERT INTO chat_members VALUES (?,?)').bind(id, me.id), DB.prepare('INSERT INTO chat_members VALUES (?,?)').bind(id, other)]);
    return { id };
  }
  if (seg[0] === 'chats' && seg.length === 2 && M === 'GET') {
    await member(seg[1]);
    return chatOut(await one('SELECT * FROM chats WHERE id=?', seg[1]));
  }
  if (seg[0] === 'chats' && seg[2] === 'messages') {
    await member(seg[1]);
    if (M === 'POST') {
      const b = await body();
      const text = String(b.text || '').slice(0, 4000);
      if (!text.trim() && !b.postId) throw new HttpError(400, 'Empty message');
      const m = { id: uid(), chatId: seg[1], userId: me.id, text, postId: b.postId || null, createdAt: now() };
      await run('INSERT INTO messages VALUES (?,?,?,?,?,?)', m.id, m.chatId, m.userId, m.text, m.postId, m.createdAt);
      return m;
    }
    const since = +url.searchParams.get('since') || 0;
    const rows = await all('SELECT * FROM messages WHERE chat_id=? AND created_at>? ORDER BY created_at LIMIT 300', seg[1], since);
    const us = await usersById(rows.map(r => r.user_id));
    return rows.map(r => ({ id: r.id, chatId: r.chat_id, userId: r.user_id, user: us[r.user_id], text: r.text, postId: r.post_id, createdAt: r.created_at }));
  }

  throw new HttpError(404, 'Not found');
}
