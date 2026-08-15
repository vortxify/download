# Video Downloader

Paste a link (YouTube, TikTok, Instagram, Facebook, X/Twitter, and hundreds more), pick a quality, download. Powered by [yt-dlp](https://github.com/yt-dlp/yt-dlp).

## Local setup

1. Install Node.js (v18+).
2. Install yt-dlp on your system:
   - Mac: `brew install yt-dlp`
   - Linux: `sudo apt install ffmpeg && pip install yt-dlp` (ffmpeg needed to merge audio+video)
   - Windows: download the .exe from the yt-dlp GitHub releases and add it to PATH
3. In the project folder:
   ```
   npm install
   npm start
   ```
4. Open `http://localhost:3000`

## Deploying so you can use it from any device

This needs a server that runs a persistent process with yt-dlp + ffmpeg installed — **not** a free serverless platform like Vercel/Netlify (they don't allow installing system binaries or long processes).

Good options:
- **Railway** or **Render** — both support Docker, free/cheap tier, easiest for this
- **A cheap VPS** (DigitalOcean, Hetzner, Oracle free tier) — most control, run it yourself

### Docker (recommended for Railway/Render)

Add a `Dockerfile`:
```dockerfile
FROM node:20-slim
RUN apt-get update && apt-get install -y python3 python3-pip ffmpeg && \
    pip3 install --break-system-packages yt-dlp
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```
Push to GitHub, connect the repo on Railway/Render, it builds and deploys automatically.

## Keeping it working

Sites change their internals often, which breaks extraction. Keep yt-dlp updated:
```
pip install -U yt-dlp
```
Consider updating this in your Dockerfile build step periodically, or set up a scheduled redeploy.

## Notes

- This bypasses platform ToS for many sites (esp. YouTube) — fine for personal use, risky if you make it public/popular.
- No download history or auth is stored — it's stateless, just resolves a direct link per request.
- The `-g` flag in `download-link` returns a direct CDN URL rather than proxying the file through your server, which keeps your server's bandwidth/hosting costs low.
