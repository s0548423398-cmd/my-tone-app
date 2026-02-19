# In Other Words (במילים אחרות)

## Overview
"In Other Words" (במילים אחרות) is a Hebrew RTL text rewriting application designed to leverage Anthropic's Claude AI for sophisticated text manipulation. The application allows users to rewrite text in 40 different tones/styles across four categories, supporting both original text rewriting and reply generation. Key capabilities include a searchable template sidebar, a comprehensive Holiday Greetings module, a Professional Hub offering 75 AI-powered tools across 15 professions, and a Personal Context Vault for managing detailed user-defined profiles to ensure highly personalized AI interactions. The project aims to provide a versatile and intuitive platform for Hebrew text generation and refinement.

## User Preferences
- Rounded-2xl corners on tone buttons (overrides default rounded-md)
- Navy blue header theme
- Hebrew fonts: Assistant, Heebo

## System Architecture
The application is a multi-page React (TypeScript) and Express.js (Node.js) application featuring a Hebrew RTL interface. Tailwind CSS and shadcn/ui are used for styling, providing a modern and responsive user experience.

**UI/UX Decisions:**
- **RTL Hebrew Interface:** All components and layouts are designed for Right-to-Left language display.
- **Theming:** Supports dark/light mode toggle with a navy blue header and a gradient page background.
- **Tone Selection:** 40 tone options organized into four category tabs (Professional, Creative, Personal, Social) with mosaic color-coded buttons (7 pastel colors, no adjacent duplicates).
- **Length Control:** iOS-style segmented control for "Short," "Normal," and "Detailed" output lengths.
- **Dynamic Modes:** "Rewrite" and "Reply" modes with dynamic labels, placeholders, and visual cues (e.g., purple glow on textarea in reply mode).
- **Navigation:** Top-level shared navigation (`App.tsx`) for "Rewrite" (שכתוב), "Greetings" (ברכות), "Expert" (מומחה), and "התיבה שלי" (Vault) modules.
- **PWA Support:** Includes manifest.json and service worker for Progressive Web App functionality, with an install modal for iOS and Android.

**Technical Implementations & Feature Specifications:**
- **Core Rewrite Functionality:** Uses Anthropic Claude to rewrite user input based on selected tone, length, and other parameters.
- **Reply Mode:** Allows users to paste a received message and generate a response in a chosen tone.
- **Template Sidebar:** A searchable sidebar with pre-written Hebrew text templates categorized for Work, Education, Events, and Official use. Templates are editable upon injection.
- **Holiday Greetings Module:** Generates personalized greetings for 10 events (e.g., Rosh Hashanah, Birthday) across 7 recipient types, with an optional context field.
- **Professional Hub:** Features 15 professions, each with 5 specialized AI tools (75 tools total), accessible via a drill-down dashboard.
- **Personal Context Vault ("התיבה שלי"):** Manages multiple user-defined profiles ("boxes"), each containing a 10-field questionnaire (e.g., Target Person, Relationship, History, Sensitive Points) to inform AI generation. Clicking a box from the vault page navigates to home and auto-opens the Pre-Flight Modal with all 10 fields pre-filled. A "תוספות ועדכונים לרגע זה" (Final Touch) textarea lets users add current context. The confirm button on the main screen offers a "השתמש בתיבה שמורה" quick-pick link.
- **Output Actions:** Copy to clipboard, character count, and the ability to add full Hebrew vocalization (nikkud) or generate a tone-aware bullet-point summary.
- **Multi-Tone Blending:** Supports selecting multiple tones, which are blended by the AI for nuanced output.
- **Design & Publishing Lab:** A modal for styling generated text with visual templates, Hebrew fonts, live preview, and export options (PDF, Word, Print).
- **Voice Dictation:** Microphone button for real-time transcription using the Web Speech API.
- **Panic Button:** A modal offering pre-defined responses for 16 emergency scenarios.

**System Design Choices:**
- **Modular Structure:** `client/src` contains pages, components, and utility libraries (`lib/`), while `server/` handles API routes.
- **State Management:** TanStack Query is used for data fetching and caching.
- **AI Prompt Engineering:** Context from the Personal Context Vault is serialized and injected into AI system prompts for highly personalized output.

## External Dependencies
- **AI Service:** Anthropic Claude (specifically `claude-sonnet-4-20250514`) for all AI-powered text generation and analysis.
- **Frontend Libraries:** React, TypeScript, Tailwind CSS, shadcn/ui.
- **Backend Framework:** Express.js (Node.js).
- **Fonts:** Google Fonts (Assistant, Heebo).
- **PDF Export:** `html2pdf.js`.
- **Word Export:** `docx` and `file-saver`.
- **Speech Recognition:** Web Speech API.