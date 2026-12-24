# OneSoftwareCompany

An interactive 3D Agentic AI Software Studio powered by the **Google Gemini API** (`@google/genai`), where you act as the Boss/CEO commanding **8 specialized AI agent workstations** seated around a rotating 3D circular office table.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Demo Mode vs. Live Gemini Mode

- **Demo Mode (default out of the box):** Run any of the 4 quick-start templates (*SaaS Landing Page*, *Portfolio*, *E-Commerce Store*, *Dashboard*) or type/speak a custom prompt immediately with zero API key.
- **Live Google Gemini Mode:** Click the **Settings** gear icon in the top-right HUD and paste your Gemini API key (persisted locally in `localStorage`) or configure `GEMINI_API_KEY` in `.env.local`. Live responses stream through `/api/agent/stream` using `@google/genai`.

## Features

- **Interactive 3D Circular Studio Table:** Dark Studio & Bright Modern Office theme toggle, drag/touch/scroll momentum rotation, glowing central AI hub, animated inter-agent Bézier data pulses, and click-to-focus camera zoom.
- **8 Specialized AI Workstations:** Product Architect, UI/UX & Graphic Designer, Frontend Engineer, Backend Engineer, Database Architect, Copywriter & SEO, QA & Automated Tester, and DevOps & Deployment Engineer — each with live dynamic monitor textures, status LED rings, full-screen OS view, specialized dashboard, thought stream, and Monaco Code Editor.
- **Boss Command Bar (Text + Voice):** Issue global commands to orchestrate all 8 agents or targeted commands inside any individual monitor (e.g., telling the Designer *"Make the hero accent color emerald green"*).
- **Live Preview & One-Click Export:** Sandboxed iframe preview with Desktop/Tablet/Mobile toggles and **Download Full Project (.zip)** via `JSZip`.
