CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, name TEXT, bio TEXT DEFAULT '',
  color TEXT, avatar TEXT, courses TEXT DEFAULT '[]', pw TEXT NOT NULL, salt TEXT NOT NULL, created_at INTEGER
);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at INTEGER);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, type TEXT NOT NULL, caption TEXT, course TEXT,
  media TEXT, thumb TEXT, file_name TEXT, mime TEXT, note_title TEXT, note_body TEXT, created_at INTEGER
);
CREATE INDEX IF NOT EXISTS posts_user ON posts(user_id, created_at);
CREATE INDEX IF NOT EXISTS posts_time ON posts(created_at);
CREATE TABLE IF NOT EXISTS likes (post_id TEXT, user_id TEXT, created_at INTEGER, PRIMARY KEY (post_id, user_id));
CREATE TABLE IF NOT EXISTS saves (post_id TEXT, user_id TEXT, created_at INTEGER, PRIMARY KEY (post_id, user_id));
CREATE TABLE IF NOT EXISTS comments (id TEXT PRIMARY KEY, post_id TEXT, user_id TEXT, text TEXT, created_at INTEGER);
CREATE INDEX IF NOT EXISTS comments_post ON comments(post_id);
CREATE TABLE IF NOT EXISTS friends (id TEXT PRIMARY KEY, from_id TEXT, to_id TEXT, status TEXT, created_at INTEGER);
CREATE INDEX IF NOT EXISTS friends_from ON friends(from_id);
CREATE INDEX IF NOT EXISTS friends_to ON friends(to_id);
CREATE TABLE IF NOT EXISTS chats (id TEXT PRIMARY KEY, is_group INTEGER, name TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS chat_members (chat_id TEXT, user_id TEXT, PRIMARY KEY (chat_id, user_id));
CREATE INDEX IF NOT EXISTS chat_members_user ON chat_members(user_id);
CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, chat_id TEXT, user_id TEXT, text TEXT, post_id TEXT, created_at INTEGER);
CREATE INDEX IF NOT EXISTS messages_chat ON messages(chat_id, created_at);
