# Setup
1. New Supabase project -> SQL editor: run `schema.sql`, then `seed.sql`.
2. Authentication -> Users -> add your admin. Then run:
   `insert into admin_users(user_id) select id from auth.users where email='you@example.com';`
3. Authentication -> disable public sign-ups (admin access is also gated by `admin_users`).
4. Put project URL + publishable key in `assets/config.js`. Never the secret key.
5. Deploy this folder to Netlify. Optional: `SITE_URL=https://yourdomain python3 tools/build.py` first, for sitemap and canonical links.
