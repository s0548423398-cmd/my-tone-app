# In Other Words (במילים אחרות)

## Overview
A Hebrew RTL text rewriting application that uses Anthropic's Claude AI to rewrite user text in 40 different tones/styles organized in 4 category tabs. Includes a searchable template sidebar, Holiday Greetings module, and Professional Hub with 15 professions and 75 AI-powered tools. Multi-page app with shared navigation.

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js (Node.js)
- **AI**: Anthropic Claude (claude-sonnet-4-20250514)
- **Fonts**: Assistant, Heebo (Google Fonts)

## Project Architecture
```
client/src/
  App.tsx                  - Root with theme provider, routing, shared header with nav (שכתוב/ברכות/מומחה)
  pages/
    home.tsx               - Main rewrite page with text input, tabs, tone grid, length control, output, sidebar
    greetings.tsx           - Holiday & Events greeting generator (מעגל החיים והשנה)
    expert.tsx              - Professional Hub with 15 professions x 5 tools (מרכז המומחים)
  components/
    template-sidebar.tsx   - Searchable sidebar with template categories
    theme-provider.tsx     - Dark/light mode context
    theme-toggle.tsx       - Theme toggle button
    ui/tabs.tsx            - Shadcn Tabs component (underline style)
  lib/
    tones.ts              - 40 tone definitions with mosaic color system (7 colors)
    templates.ts          - Template categories and pre-written Hebrew texts
    holidays.ts           - 10 holiday/life events + 7 recipient types
    professions.ts        - 15 professions with 5 tools each (75 total)
    queryClient.ts        - TanStack Query setup
server/
  routes.ts               - API endpoints (rewrite, analyze, refine, enhance, greeting, professional-tool)
  index.ts                - Express server setup
```

## Key Features
- RTL Hebrew interface
- **Reply Mode**: Toggle between "Rewrite" (שכתוב טקסט שלי) and "Reply" (מענה להודעה) modes
  - Reply mode: paste a received message, pick a tone, get a perfect response in that tone
  - Rewrite mode: paste your own text, pick a tone, get it rewritten
  - Purple glow on textarea in reply mode, dynamic labels/placeholders
- 40 writing tones with Hebrew labels and icons
- 4 category tabs: Professional, Creative, Personal, Social
- Length control: Short, Normal, Detailed
- Mosaic color-coded tone buttons (7 pastel colors, no adjacent duplicates)
- Searchable template sidebar (hamburger menu) with 4 categories: Work, Education, Events, Official
- Template text injection (editable, not locked)
- Header with logo background image and dark overlay, Hebrew-only title
- PWA support (manifest.json, service worker, apple-touch-icon)
- Download/Install modal in sidebar with iPhone & Android instructions
- iOS-style segmented length control
- Dark/light mode toggle
- Copy to clipboard functionality
- Character count display
- Gradient page background
- **Holiday Greetings Module** ("מעגל החיים והשנה"):
  - 10 events: Rosh Hashanah, Sukkot, Hanukkah, Purim, Passover, Shavuot, Birthday, Wedding, New Baby, Condolences
  - 7 recipients: Family, Close Friend, Boss, Employee, Client, Teacher, Neighbor
  - Optional extra context field for personalization
- **Professional Hub** ("מרכז המומחים"):
  - 15 professions: Lawyer, Journalist, Blogger, Realtor, Teacher, Developer, Doctor, HR, Salesperson, Chef, Trainer, Accountant, Architect, Musician, E-commerce
  - 5 specialized AI tools per profession (75 total)
  - Drill-down dashboard: professions grid → tools list → input/output
- Top-level navigation between שכתוב (Rewrite), ברכות (Greetings), מומחה (Expert)

## API Endpoints
- `POST /api/rewrite` - Body: `{ text: string, toneId: string, length?: "short" | "normal" | "detailed", audience?: string, mode?: "rewrite" | "reply", persona?: string, gender?: "neutral" | "male-to-female" | "female-to-male" | "male-to-male" | "female-to-female" | "male-to-plural" | "female-to-plural" | "plural-to-male" | "plural-to-female", intent?: string, style_examples?: string[] }` - Returns: `{ rewrittenText: string }`
- `POST /api/refine` - Body: `{ previousOutput: string, refinementRequest: string, toneId?: string, persona?: string, gender?: string }` - Returns: `{ refinedText: string }`
- `POST /api/greeting` - Body: `{ eventId: string, recipientId: string, extra?: string, styles?: string[], customStyle?: string, length?: "short" | "normal" | "detailed" }` - Returns: `{ text: string }`
- `POST /api/professional-tool` - Body: `{ professionId: string, toolId: string, inputText: string, styles?: string[], customStyle?: string, length?: "short" | "normal" | "detailed" }` - Returns: `{ text: string }`
- `POST /api/nikkud` - Body: `{ text: string }` - Returns: `{ text: string }` (text with full Hebrew vocalization/nikkud)
- `POST /api/summarize` - Body: `{ text: string, toneId?: string }` - Returns: `{ text: string }` (bullet-point summary in selected tone style)
- `POST /api/analyze` - Body: `{ text: string, intent?: string, style_examples?: string[], mode?: "rewrite" | "reply" }` - Returns: `{ subtext_analysis: string, vibe_scores: { aggression: number, warmth: number, professionalism: number }, reply_options: [{ label: string, text: string, why_use_this: string }] }`
- `POST /api/suggest-theme` - Body: `{ text: string }` - Returns: `{ theme: string, reason: string }` (AI-detected visual theme for Design Lab)

## Environment
- `ANTHROPIC_API_KEY` - Required secret for Claude API access
- App serves on port 5000

## User Preferences
- Rounded-2xl corners on tone buttons (overrides default rounded-md)
- Navy blue header theme
- Hebrew fonts: Assistant, Heebo

## Recent Changes
- 2026-02-19: Pre-Flight Modal - Decluttered main screen by moving audience/length/gender settings into a step-by-step modal that opens on Confirm click; 3 numbered steps with large clickable cards; Professional Blue theme; "התחל ניתוח" button triggers generation; main screen now shows only text input + tone grid + confirm button
- 2026-02-19: Multi-Tone Blending Fix - All selected tones now sent as toneIds array to /api/rewrite; server builds blended prompt with explicit hybridization instruction; result view shows all tone labels with "+" separators; /api/refine also supports toneIds
- 2026-02-19: Smart Contextual Templates - Design Lab upgraded with "ערכת נושא" (Theme) section; 4 modes: Auto AI (calls /api/suggest-theme for Claude-based text analysis), Festive (10 holiday/event sub-themes: Purim masks, Passover matzah, Rosh Hashanah pomegranates, etc.), Formal (3 sub-themes: legal, business, academic), Clean (no decoration); SVG-based low-opacity background patterns + matching decorative borders per theme; AI shows detection reasoning; preview layers backgrounds under text; PDF/Word/Print export preserved with themed backgrounds
- 2026-02-19: Design & Publishing Lab - "עיצוב המכתב" button in result view opens DesignLabModal; 4 visual templates (מכתב רשמי, כרטיס ברכה, דף חלק, מודרני); 5 Hebrew fonts (Assistant, Rubik, Frank Ruhl Libre, Secular One, Miriam Libre); live preview; PDF export (html2pdf.js), Word export (docx + file-saver), Print dialog; full RTL; blue #0A5C99 theme; integrated across all modules (rewrite, greetings, expert)
- 2026-02-19: Global Nikkud + Summarizer - "נקד טקסט" button adds full Hebrew vocalization via /api/nikkud; "סכם נושא" button generates tone-aware bullet-point summary via /api/summarize; both in OutputActions bar (blue #0A5C99 theme) across all modules (rewrite, greetings, expert, panic); results shown in blue-bordered cards below output
- 2026-02-18: Voice Dictation - Mic button inside textarea (bottom-left, WhatsApp-style) using Web Speech API with Hebrew (he-IL); click to start/stop; real-time transcription; red pulse animation when active; blue (#0A5C99) default state; works on Chrome desktop + mobile
- 2026-02-18: Multi-Select Tone Cards + Confirm Flow - Tone cards now multi-selectable with blue checkmark badge + thick border; small style chips removed; confirm button ("אישור") with count appears when tones selected; clicking confirm triggers rewrite (first tone) + analysis; analysis + recommended versions moved exclusively to Result Page; bottom back button removed from result page; custom style input kept below tone grid
- 2026-02-18: Result-Focused UI - viewMode state ("input"|"result") splits home page into distinct Input State and Result State; after AI rewrite, full-screen loading overlay transitions to clean Result View (max-w-3xl, fade-in animation) with: analysis card, hero editable textarea (text-lg), tone label, regenerate/copy buttons, OutputActions, quick refine actions, back-to-edit and start-new navigation; all input controls hidden in result mode; old inline output section removed
- 2026-02-18: Panic Button Modal - Single "לחצן מצוקה" button opens modal with 16 emergency scenarios (late-meeting, cancel, criticism, rude-message, family-emergency, tech-issues, reject-date, deadline, decline-invitation, ask-raise, apologize, complain-service, sick-day, quit-group, follow-up, boundary-setting); 2-column grid; output below with regenerate + OutputActions
- 2026-02-18: Style Mixer on Main Rewriter - Writing style chips (multi-select) + custom style input integrated into home page; styles passed to /api/rewrite and included in AI prompts
- 2026-02-18: Removed visible history from home page - clean UI, users rely on Archive tab only
- 2026-02-18: UI Polish - Template + Panic buttons right-aligned in RTL row; "שינוי טקסט" button standardized across all modules (rewrite, greetings, expert, panic)
- 2026-02-18: Utility & Retention Features - OutputActions shared component (WhatsApp share, copy with toast, English polisher), Global History system (10 recent + unlimited favorites in localStorage), Reminders page (add/edit/delete with countdown), Archive page (History/Favorites tabs with expand/collapse), English translation display inline below Hebrew output in all modules, Navigation updated with Reminders + Archive tabs
- 2026-02-18: Auto-Generation Mode - Input text now optional in both Greetings and Professional modules; AI generates from scratch if no input provided; outputs are editable Textareas for user tweaks before copying; "בחר תבנית" button replaced hamburger icon on home page
- 2026-02-18: Unified Style Engine - StyleMixer component (multi-select style chips, custom style input, length toggle) shared across Greetings and Expert modules; "אישור" confirm button triggers generation; AI prompts combine context + task + styles + custom style + length
- 2026-02-18: Renamed Artist profession to Musician in Professional Hub
- 2026-02-18: Holiday Greetings module - 10 events x 7 recipients with AI-generated Hebrew greetings, optional personalization
- 2026-02-18: Professional Hub - 15 professions with 5 AI tools each (75 tools), drill-down dashboard UI
- 2026-02-18: Top-level navigation - shared header with nav tabs (שכתוב/ברכות/מומחה), header moved from home.tsx to App.tsx layout
- 2026-02-17: Unified Social Intelligence - Style Sync and analysis now available in BOTH rewrite and reply modes; /api/rewrite accepts style_examples; auto-analysis on rewrite shows vibe meter for original draft; mode-aware labels throughout
- 2026-02-17: Social Intelligence Engine - /api/analyze endpoint with subtext analysis, vibe scores (aggression/warmth/professionalism), 3 reply options; teal-themed UI with clickable reply options and copy buttons
- 2026-02-17: Added Reply Intent field in reply mode - users can specify how they want to respond (e.g., "say no politely")
- 2026-02-17: Added Quick Action refinement buttons (Shorten, Expand, Add Details) below output with /api/refine endpoint
- 2026-02-17: Gender selection redesigned as dropdown with 9 options (including plural addressing), all control bars updated to pastel blue (#E3F2FD)
- 2026-02-17: Expanded Persona dropdown to 18 writing roles with detailed AI instructions per role
- 2026-02-17: Header background image (logo.png), PWA setup, download/install modal in sidebar
- 2026-02-17: Added Reply Mode toggle - rewrite vs reply with dynamic UI, purple glow, and separate AI prompt logic
- 2026-02-17: Added searchable template sidebar with 4 categories (Work, Education, Events, Official)
- 2026-02-17: UI redesign - navy header, iOS segmented controls, underline tabs, mosaic colors, gradient bg
- 2026-02-17: Expanded to 40 tones in 4 tabbed categories, added length control feature
- 2026-02-17: Updated model to claude-sonnet-4-20250514, added pastel category colors to tone buttons
- 2026-02-17: Initial build - Full app with 20 tones, RTL support, dark mode
