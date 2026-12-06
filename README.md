# FF Profile

A mobile-friendly Free Fire public-profile lookup built with Cloudflare Pages Functions.

## What works
- UID and region validation in the browser and server.
- Server-side profile lookup through the Free Fire Community API `/info` endpoint.
- Displays the nickname, level, existing likes, ranks, and guild details returned by the provider.
- Keeps the provider API key on the server.
- Handles missing configuration, invalid UIDs, missing profiles, provider errors, timeouts, and rate limits with clear messages.

## Cloudflare Pages setup
1. Open the Cloudflare dashboard and select your Pages project connected to this repository.
2. Open **Settings → Variables and Secrets**.
3. Add a secret named `FFC_API_KEY` with the API key issued by the Free Fire Community API provider.
4. Save the setting and trigger a new deployment so the Pages Function receives it.
5. Open the deployed site and test with a valid UID and matching region.

Do not put the API key in `index.html`, GitHub, or a message/chat. The function reads it from `env.FFC_API_KEY`.

## Region mapping
The provider documents three regions: `sg`, `ind`, and `br`. Its SG region includes Bangladesh, Pakistan, and several Southeast Asian/Middle East regions. India uses `ind`; Brazil, North America, and LATAM use `br`.

## Important limits
This is a read-only profile lookup. It can show the existing likes value returned by the provider, but it cannot add likes, diamonds, or items to a game account. The community API is independent and is not affiliated with Garena. Provider uptime, coverage, and quotas are outside this project's control.

## Deploy
Use the repository root as the Cloudflare Pages build directory. No build command is required. Cloudflare Pages automatically deploys `functions/api/profile.js` as `/api/profile`.

