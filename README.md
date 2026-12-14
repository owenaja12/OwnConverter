# OWEN Converter — MVP

Dark-mode converter app using Cloudflare Workers Static Assets.

## MVP features
- Image conversion: PNG / JPG / WebP (browser-side, max 25 MB)
- JSON formatter and minifier
- UTF-8 Base64 encoder / decoder
- Worker health endpoint at `/api/health`

The selected image is processed locally in the browser. The image is not uploaded to Workers or R2.

## Requirements
- Node.js 20+
- A Cloudflare account
- A domain managed in Cloudflare for the final custom-domain setup

## Run locally
```bash
npm install
npm run dev
```

Open the local URL shown by Wrangler.

## Deploy
Authenticate once:
```bash
npx wrangler login
```

Deploy:
```bash
npm run deploy
```

Wrangler will print the deployed `workers.dev` URL. To attach `convert.owenaja.web.id`, open the Worker in Cloudflare Dashboard → Settings → Domains & Routes → Add → Custom Domain, then enter `convert.owenaja.web.id`.

## Important
- This MVP does not upload or retain user files.
- 25 MB is enforced by the browser app for image inputs; it is not a server upload limit.
- Audio/video, office document conversions, OCR, and archive extraction are not implemented in this MVP.
- Do not deploy file-processing features that execute untrusted files on the Worker without dedicated limits and security review.
