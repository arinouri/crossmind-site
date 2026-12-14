# Recall server (turns on the shared feed)

Until this is deployed, crossmind.ca/khang runs in **preview mode**: every phone has its own
separate copy with demo classmates. Deploying this worker makes it one real app where
everyone at school shares the same feed, friends, DMs and group chats.

It runs on your Cloudflare account:
- **D1** (database) for accounts, posts, likes, comments, friends, chats
- **R2** (file storage) for videos, photos and PDFs

Free tiers cover a school-sized group: D1 5 GB, R2 10 GB of storage with free downloads.
R2 asks for a payment method on file the first time you turn it on, even on the free tier.

## Deploy (about 5 minutes, from any computer with Node installed)

```bash
cd khang/worker
npx wrangler login                          # opens Cloudflare in the browser
npx wrangler d1 create recall               # copy the database_id it prints
#   paste it into wrangler.toml where it says PASTE_D1_DATABASE_ID_HERE
npx wrangler d1 execute recall --remote --file schema.sql
npx wrangler r2 bucket create recall-media  # if it errors, enable R2 in the dashboard first
npx wrangler deploy                         # prints a URL like https://recall-api.<you>.workers.dev
```

Then open `khang/config.js` and set:

```js
window.RECALL_CONFIG = { API_BASE: 'https://recall-api.<you>.workers.dev' };
```

Commit and push. GitHub Pages updates in about a minute, and everyone who opens
crossmind.ca/khang is on the shared app.

## Notes
- Uploads are capped at 200 MB per file (set `MAX_UPLOAD` in worker.js).
- Passwords are stored hashed (PBKDF2), never in plain text.
- Videos stream with byte ranges, which iPhones need to play them.
- `ALLOWED_ORIGIN` in wrangler.toml is the site allowed to call the API. Add more with commas.
- Optional: give it a nicer address with a Custom Domain on the worker (e.g. `recall-api.crossmind.ca`).
