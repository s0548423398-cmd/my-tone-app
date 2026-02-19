# In Other Words (במילים אחרות)

A Hebrew RTL text rewriting application powered by Anthropic Claude AI. Rewrite text in 40 different tones/styles, generate holiday greetings, access 75 professional AI tools, and more.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:3000` by default. Set the `PORT` environment variable to use a different port.

## Environment Variables

Create a `.env` file in the project root, or set these in your hosting provider's dashboard:

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key. Get one at [console.anthropic.com](https://console.anthropic.com/) |
| `PORT` | No | Server port (defaults to `3000`). Hosting platforms like Render set this automatically. |
| `NODE_ENV` | No | Set to `production` for production builds. The build script sets this automatically. |

## Deployment

This is a full-stack Node.js application (Express server + React frontend bundled together). It requires a hosting platform that supports long-running Node.js processes. Serverless platforms (like Vercel's default mode) are not compatible.

### Render (Recommended)

1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your repository
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
4. Add environment variables in the Render dashboard:
   - `ANTHROPIC_API_KEY` = your Anthropic API key
5. Deploy. Render automatically sets `PORT` and `NODE_ENV`.

### Railway

1. Create a new project on [railway.app](https://railway.app)
2. Connect your repository
3. Railway auto-detects the `Procfile`. If not:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
4. Add environment variable:
   - `ANTHROPIC_API_KEY` = your Anthropic API key
5. Deploy

### Fly.io

1. Install the Fly CLI and run `fly launch`
2. Set the secret: `fly secrets set ANTHROPIC_API_KEY=your_key_here`
3. Deploy with `fly deploy`

### Any Platform with Node.js Support

The key requirements are:
- **Build:** `npm install && npm run build`
- **Start:** `npm run start` (or use the included `Procfile`)
- **Environment:** Set `ANTHROPIC_API_KEY`
- The platform must support long-running Node.js processes (not serverless/static-only)

## Production Build

```bash
npm run build    # Builds React frontend + bundles Express server
npm run start    # Starts production server from dist/index.cjs
```

The build process compiles the React frontend with Vite and bundles the Express server into a single `dist/index.cjs` file. In production, this single process serves both the API and the static frontend.

## Project Structure

```
client/          - React frontend (TypeScript, Tailwind CSS, shadcn/ui)
server/          - Express.js backend (TypeScript)
shared/          - Shared types and schemas
script/          - Build scripts
dist/            - Production build output (generated)
Procfile         - Process definition for Render/Railway/Heroku
```

## Features

- 40 writing tones across 4 categories (Professional, Creative, Personal, Social)
- Rewrite and Reply modes
- Holiday Greetings generator (10 events, 7 recipient types)
- Professional Hub (15 professions, 75 AI tools)
- Personal Context Vault for personalized output
- Design & Publishing Lab with 36 visual themes
- Voice dictation, nikkud support, text summarization
- PWA support (installable on mobile)
- Full RTL Hebrew interface with dark/light mode
