# Puzzle League

A small Next.js scoreboard for sharing results from different puzzle games. It is designed for a small friend group:

- Anyone can read the latest scores.
- Adding a score requires a shared group code.
- The database and shared code are only accessed on the server.
- Supabase stores the scores; the app can be hosted on Vercel's free tier.

Scores are saved as text rather than a number, since games use different result formats (for example `4 / 6` or `02:31`).

## Run locally

1. Install Node.js and run `npm install`.
2. Create a Supabase project.
3. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
4. Copy `.env.example` to `.env.local` and fill in:
   - `SUPABASE_URL`: the Project URL from Supabase's API settings.
   - `SUPABASE_SERVICE_ROLE_KEY`: the server-only `service_role` key from Supabase's API settings. Never put this in a `NEXT_PUBLIC_` variable or expose it in browser code.
   - `SCORE_SUBMISSION_CODE`: a long, private code to share with your group.
5. Start the development server with `npm run dev`, then open http://localhost:3000.

If Supabase is not configured, the page displays setup guidance and score submissions are disabled.

## Deploy

Deploy the repository to Vercel and add the same three environment variables in the project's settings. Run the SQL schema once in Supabase before using the live site.

Both platforms offer free tiers suitable for a small private group, but their quotas and terms can change. A shared code is a lightweight gate, not individual authentication; anyone who has the code can add scores.
