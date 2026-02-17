# In Other Words (במילים אחרות)

## Overview
A Hebrew RTL text rewriting application that uses Anthropic's Claude AI to rewrite user text in 20 different tones/styles. Single-page app with a clean, modern UI.

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js (Node.js)
- **AI**: Anthropic Claude (claude-sonnet-4-20250514)
- **Fonts**: Assistant, Heebo (Google Fonts)

## Project Architecture
```
client/src/
  App.tsx                  - Root with theme provider, routing
  pages/home.tsx           - Main page with text input, tone grid, output
  components/
    theme-provider.tsx     - Dark/light mode context
    theme-toggle.tsx       - Theme toggle button
  lib/
    tones.ts              - 20 tone definitions with Hebrew prompts
    queryClient.ts        - TanStack Query setup
server/
  routes.ts               - /api/rewrite endpoint (Anthropic integration)
  index.ts                - Express server setup
```

## Key Features
- RTL Hebrew interface
- 20 writing tones with Hebrew labels and icons
- Dark/light mode toggle
- Copy to clipboard functionality
- Character count display

## API Endpoints
- `POST /api/rewrite` - Body: `{ text: string, toneId: string }` - Returns: `{ rewrittenText: string }`

## Environment
- `ANTHROPIC_API_KEY` - Required secret for Claude API access
- App serves on port 5000

## Recent Changes
- 2026-02-17: Updated model to claude-sonnet-4-20250514, added pastel category colors to tone buttons
- 2026-02-17: Initial build - Full app with 20 tones, RTL support, dark mode
