# UA Generator - Next.js + Tailwind

## Local setup
1. `npm install`
2. Create `.env` (optional):
   ```
   WIMB_API_KEY=your_key_here
   REDIS_URL=
   ```
3. `npm run dev` → open http://localhost:3000

## Deploy to Vercel
1. Push repo to GitHub.
2. On vercel.com → New Project → Import from GitHub → select this repo.
3. In Project Settings → Environment Variables add:
   - `WIMB_API_KEY` (if you have it)
   - `REDIS_URL` (if using cache)
4. Deploy. Visit the provided URL.

Notes: If no `WIMB_API_KEY` is set, server falls back to a realistic local UA generator.
