# SSC CGL 2027 — Study Command Center

100% frontend-only, offline-first Progressive Web App (PWA) built with React, TypeScript, Tailwind CSS, and IndexedDB.

## Features
- **3x3 Pattern Lock:** Local SHA-256 salted pattern authentication with rate-limiting and auto-lock.
- **IndexedDB Storage:** Zero backend. All syllabus progress, daily logs, and study timer sessions stay permanently on your device.
- **Pre-loaded 71 Chapters:** Complete Maths (40), English (20), and GS (11) syllabus with inline-editable video counts.
- **Velocity & Analytics:** Real-time Daily %, Weekly %, 7-day rolling speed, and projected syllabus completion date.
- **JSON Backup & Restore:** One-click export/import to safeguard your local data.

## Deploy to Cloudflare Pages (3 Steps)
1. Push this folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SSC CGL 2027 Command Center"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```
2. Open **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git** and select your repo.
3. Configure build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**.
