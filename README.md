# FF Likes Pro

A mobile-friendly Free Fire likes-request portal built as a school project with Cloudflare Pages Functions.

## Features
- UID and region form with client and server validation
- Server-side request endpoint at `POST /api/likes`
- Clear provider-unavailable response until an authorized provider is configured
- No game passwords, guest credentials, session cookies, or player tokens collected
- No fake delivery confirmations

## Deploy
1. Connect this repository to Cloudflare Pages.
2. Use the repository root as the build directory.
3. No build command is required for this static HTML + Pages Functions project.
4. Deploy. The `functions/api/likes.js` route is deployed as `/api/likes`.

## Provider integration
The API route intentionally returns HTTP 503 until an authorized provider and its documented integration method are reviewed and configured. Keep provider secrets out of browser JavaScript and GitHub. Use Cloudflare Pages environment variables/secrets for legitimate server-side credentials.

This project does not claim to add in-game likes unless a provider's verified response confirms delivery.

## Disclaimer
Independent educational project. Not affiliated with or endorsed by Garena.
