# In Other Words (במילים אחרות)

## Overview
A Hebrew RTL text rewriting application that uses Anthropic's Claude AI to rewrite user text in 40 different tones/styles organized in 4 category tabs. Single-page app with a clean, modern UI.

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js (Node.js)
- **AI**: Anthropic Claude (claude-sonnet-4-20250514)
- **Fonts**: Assistant, Heebo (Google Fonts)

## Project Architecture
```
client/src/
  App.tsx                  - Root with theme provider, routing
  pages/home.tsx           - Main page with text input, tabs, tone grid, length control, output
  components/
    theme-provider.tsx     - Dark/light mode context
    theme-toggle.tsx       - Theme toggle button
    ui/tabs.tsx            - Shadcn Tabs component
  lib/
    tones.ts              - 40 tone definitions with Hebrew prompts, categories, color mappings
    queryClient.ts        - TanStack Query setup
server/
  routes.ts               - /api/rewrite endpoint (Anthropic integration, length control)
  index.ts                - Express server setup
```

## Key Features
- RTL Hebrew interface
- 40 writing tones with Hebrew labels and icons
- 4 category tabs: Professional, Creative, Personal, Social
- Length control: Short, Normal, Detailed
- Pastel color-coded tone buttons by category
- Dark/light mode toggle
- Copy to clipboard functionality
- Character count display

## API Endpoints
- `POST /api/rewrite` - Body: `{ text: string, toneId: string, length?: "short" | "normal" | "detailed" }` - Returns: `{ rewrittenText: string }`

## Environment
- `ANTHROPIC_API_KEY` - Required secret for Claude API access
- App serves on port 5000

## Recent Changes
- 2026-02-17: Expanded to 40 tones in 4 tabbed categories, added length control feature
- 2026-02-17: Updated model to claude-sonnet-4-20250514, added pastel category colors to tone buttons
- 2026-02-17: Initial build - Full app with 20 tones, RTL support, dark mode
