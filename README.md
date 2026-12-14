# Premium

**Watch Everything. Without Ads.**

A Cloudflare Pages project with a responsive video discovery interface, official YouTube Data API search proxy, YouTube embedded playback, and local saved-video/history features.

## Important playback and rights notes

- Premium does not insert its own ads, banners, pop-ups, or sponsored promotions.
- This app embeds videos using YouTube's supported player. YouTube or another provider may show its own ads and apply its own playback, age, region, copyright, and account restrictions.
- This project does not remove, skip, or circumvent provider advertising or restrictions.
- The YouTube Data API does not expose every YouTube feature. Subscriptions, account actions, creator uploads, downloads, and some comments require additional authorized OAuth/API implementation and may be restricted by Google's policies.
- Do not download or rehost videos unless you have explicit rights and the provider permits it.

## Deploy to GitHub + Cloudflare Pages

1. Create a GitHub repository, for example `premium-video-app`.
2. Upload all files and folders in this project to the repository root.
3. In Google Cloud Console, create a project and enable **YouTube Data API v3**.
4. Create an API key. Restrict it to YouTube Data API v3 where possible.
5. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and select the repository.
6. Framework preset: **None**. Build command: leave empty. Build output directory: `/` (the repository root).
7. Open the Pages project settings and add an encrypted environment variable named `YOUTUBE_API_KEY` with your key. Redeploy.
8. Open your deployed site. Search should now use the server-side API proxy.

The API key is used only in `functions/api/search.js` on Cloudflare and is not embedded in browser JavaScript.

## Optional D1 library and sign-in protection

The UI stores history, likes, watch-later items, and theme locally in the user's browser. For cross-device private storage:

1. Create a Cloudflare D1 database named `premium-library`.
2. Run `schema.sql` against that database.
3. Put the real D1 database ID in `wrangler.toml` (or configure the `DB` binding in the Pages dashboard).
4. Protect the whole Pages hostname, including `/api/*`, with a Cloudflare Access application. Configure an identity provider and an allow policy. Access must inject `Cf-Access-Authenticated-User-Email`.
5. The optional `/api/library` endpoint uses that email as the account key.

Cloudflare Access is the authentication layer in this starter. The current front end does not yet sync local library items to D1 automatically. Do not expose `/api/library` publicly without Access protection.

## Included routes

- `GET /api/search?q=...` — YouTube video search through the official Data API.
- `GET /api/library` — list the signed-in user's D1 library (requires D1 + Access).
- `POST /api/library` — save a video (`{ "kind": "later", "video": { "id": "...", "title": "..." } }`).
- `DELETE /api/library` — remove a saved item (`{ "kind": "later", "video_id": "..." }`).

## Current working features

- Responsive dark/light interface.
- Search and category discovery.
- YouTube embedded player.
- Local watch history, likes, and Watch Later.
- Share and copy video links.
- Mobile navigation and theme persistence.

## Not implemented yet

Real Google OAuth, full YouTube subscription management, comments/replies, channel notifications, video uploads, authorized offline downloads, and automatic D1 synchronization are not included in this starter. These require additional OAuth consent, API scopes, provider approval, secure account flows, and testing. The UI deliberately does not pretend those features are working.


## Install Premium like an app on iPhone / Android

Premium is a Progressive Web App (PWA). It can be added to a phone's Home Screen and opened in a standalone app-style window. It is not an App Store / Google Play native app.

### iPhone / iPad

1. Deploy the site to its HTTPS Cloudflare Pages address.
2. Open the deployed address in **Safari** (not an in-app browser).
3. Tap Safari's **Share** button.
4. Scroll and choose **Add to Home Screen**.
5. Keep the name as **Premium**. If the **Open as Web App** option appears, enable it, then tap **Add**.
6. Launch Premium from the new Home Screen icon.

### Android

Open the deployed HTTPS site in Chrome, open the three-dot menu, then choose **Install app** or **Add to Home screen**.

The app shell can be cached for faster repeat loading. Video search and streaming still require internet access.
