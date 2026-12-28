<div align="center">
  <h1>Chronicle</h1>
  <p><b>Interactive Editorial Broadsheet &amp; Open Publishing Platform</b></p>
  <p>Built with TypeScript, Node.js, Express, EJS, Tailwind CSS &amp; Live Quasar AI Moderation</p>
  <p>
    <a href="#-key-features">Features</a> &middot;
    <a href="#-quasar-ai-integration">Quasar AI</a> &middot;
    <a href="#-routes--api-reference">API Reference</a> &middot;
    <a href="#-getting-started">Getting Started</a> &middot;
    <a href="#-project-structure">Project Structure</a>
  </p>
</div>

---

## 📖 About The Project

**Chronicle** is a full-stack editorial publication and open-publishing web application styled after a sunlit archival broadsheet (`#FAF7EF` paper canvas, `#141311` obsidian ink contrast bands, `#E83E1E` signal vermilion accents, and `Fraunces` / `Plus Jakarta Sans` / `JetBrains Mono` typography).

It ships with **16 curated long-form articles** across **6 disciplines** (**Technology**, **Environment**, **Finance**, **Culture**, **Science**, and **Design**), complete with bespoke editorial photography and geometric typographic cover plates, interactive reader tools, and real-time AI moderation & help powered by the live [Quasar AI](https://quasar-theaichatbot.vercel.app/) service.

---

## ✨ Key Features

- **Editorial Broadsheet Home (`/`)**
  - Masthead showcase with live dispatch count, instant keyword search, section shortcuts, lead story contrast spotlight, kinetic topic ribbon, curated highlights, and a numbered archive preview index.
- **Full Editorial Archive (`/blog`)**
  - Browse all published dispatches, filter across 6 categories, sort by **Newest First** or **Most Liked**, filter by keyword, or toggle **Saved Only** to view your bookmarked reading list.
- **Interactive Reading Room (`/post/:post_id`)**
  - Reading-time indicator, live scroll reading progress, reader text-size toggle, bookmarking (**Saved Shelf** persisted via `localStorage`), copy-link sharing, live applause/likes, and reader comments.
- **Split-Pane Draft & Publish Studio (`/create`)**
  - Real-time **Live Reader Preview** alongside the manuscript editor, automatic word-count and reading-time telemetry, category autocomplete, and curated local cover presets.
- **Live Quasar AI Help Popup (Site-Wide)**
  - A floating **Ask Quasar AI** dialog available on every page, linked directly to [Quasar AI](https://quasar-theaichatbot.vercel.app/). Visitors can ask questions about site navigation, saved shelves, or publishing requirements, with conversation context preserved across page transitions via `sessionStorage`.

---

## 🤖 Quasar AI Integration

Chronicle connects to the live Quasar AI endpoint (`https://quasar-theaichatbot.vercel.app/api/chat`) over Server-Sent Events (SSE) and JSON for two distinct workflows:

1. **Automated Pre-Publish Moderation (`POST /api/posts/review-and-publish`)**
   - Clicking **Review with Quasar AI & Publish** wraps the untrusted draft fields inside sanitized `<user_blog_data>` XML boundaries (neutralizing tag-injection attempts) and asks Quasar to score the post from `1` to `10` across safety, completeness, readability, spam, and title-body alignment:
     - `APPROVED` (`ready_to_publish: true`) — Article publishes immediately and redirects to `/post/:id`.
     - `NEEDS_MODIFICATION` (`ready_to_publish: false`) — Draft stays safely in the editor while Quasar displays its score, summary, and specific fix suggestions inline.
     - `REJECTED` (`ready_to_publish: false`) — Blocked due to policy/safety violations, exposed credentials/PII, or spam.
2. **Interactive Site & Publishing Assistant (`POST /api/quasar/ask`)**
   - Grounds visitor questions in Chronicle's live workflows and current route (`pagePath`) while isolating user text inside `<user_question>` delimiters.

---

## 🛠️ Tech Stack

<div align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-141311?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/EJS-B4CA65?style=for-the-badge&logo=ejs&logoColor=black" alt="EJS" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Quasar_AI-E83E1E?style=for-the-badge&logoColor=white" alt="Quasar AI" />
</div>

---

## 🔌 Routes & API Reference

| Method & Path | Purpose |
| :--- | :--- |
| `GET /` | Broadsheet home page with lead spotlight, highlights, archive preview, search (`?q=`), and Saved Shelf |
| `GET /blog` | Full article archive supporting `?category=`, `?sort=newest\|popular`, and `?q=` |
| `GET /post/:post_id` | Individual article reader with comments, likes, bookmarks, and Quasar review metadata |
| `GET /create` | Split-pane Draft & Publish Studio with live preview |
| `POST /create` | Non-JS form fallback enforcing Quasar AI moderation before creating a post |
| `POST /api/posts/review-and-publish` | Validates draft, runs Quasar AI moderation, publishes if `APPROVED`, or returns inline feedback |
| `POST /api/quasar/ask` | Proxies visitor questions to live Quasar AI with session continuity and page context |
| `POST /api/posts/:post_id/like` | Increments or decrements post likes (`{ delta: 1 \| -1 }`) |
| `POST /api/posts/:post_id/comments` | Validates and prepends a new reader comment to a post |
| `GET /about` | Editorial mission & platform overview |
| `GET /contact` & `POST /contact` | Contact inquiry form |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 22+** and `npm`

### Installation & Local Run

1. **Install dependencies**

   ```sh
   npm install
   ```

2. **Configure environment variables (optional)**

   Copy `.env.example` to `.env` if you want to override the default live Quasar endpoint or custom review prompt:

   ```env
   QUASAR_AI_URL=https://quasar-theaichatbot.vercel.app/api/chat
   QUASAR_REVIEW_PROMPT=
   ```

3. **Start the development server**

   ```sh
   npm run dev
   ```

   Chronicle starts on **`http://localhost:3000`** (`0.0.0.0:3000`).

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + TypeScript server via `tsx server.ts` |
| `npm run build` | Type-checks the project (`tsc --noEmit`) |
| `npm run lint` | Runs TypeScript static verification (`tsc --noEmit`) |
| `npm start` | Runs the production server (`tsx server.ts`) |
| `npx tsx --test lib/quasar.test.ts lib/validation.test.ts` | Executes the 13 Node.js unit tests for Quasar integration & validation |

---

## 📂 Project Structure

```text
Chronicle/
├── server.ts                    # Express server, page routes, and JSON APIs
├── api/
│   └── index.ts                 # Vercel Serverless entry point exporting Express app
├── data/
│   ├── posts.ts                 # Persistent file-backed store (with Vercel /tmp fallback)
│   ├── posts.test.ts            # Unit tests verifying persistence & fallback behavior
│   └── posts.store.json         # Auto-created durable JSON store for posts, likes & comments
├── lib/
│   ├── quasar.ts                # Live Quasar AI SSE client, review & help prompt builders
│   ├── quasar.test.ts           # Unit tests for SSE parsing, verdicts, and prompt safety
│   ├── mailer.ts                # Real email delivery via SMTP (nodemailer) or Resend API
│   ├── mailer.test.ts           # Unit tests for email formatting & HTML escaping
│   ├── validation.ts            # Post, comment, contact, URL, and chatbot validators
│   └── validation.test.ts       # Unit tests for input and URL sanitization
├── views/
│   ├── partials/
│   │   ├── header.ejs           # Global broadsheet header, typography & Tailwind config
│   │   ├── cover.ejs            # Editorial photo & geometric typographic cover renderer
│   │   └── footer.ejs           # Footer + floating Quasar AI Help popup widget
│   ├── index.ejs                # Broadsheet homepage
│   ├── blog.ejs                 # Filterable editorial archive
│   ├── post.ejs                 # Article reader with likes, bookmarks & comments
│   ├── create.ejs               # Split-pane Draft & Publish Studio
│   ├── about.ejs                # About Chronicle page
│   └── contact.ejs              # Real-delivery contact page
├── src/assets/images/           # Local editorial cover photography assets
├── public/                      # Static output folder for Vercel
├── vercel.json                  # Vercel Serverless rewrites & bundle includeFiles
├── .env.example                 # Example environment variables
├── metadata.json                # Application metadata
├── package.json                 # Dependencies and scripts
└── tsconfig.json                # TypeScript configuration
```

### Deploying to Vercel

This repository includes `api/index.ts` and `vercel.json` so Express, EJS templates, and cover photography run cleanly as a Vercel Serverless deployment:

1. Push the project to GitHub and import it into Vercel (no custom build overrides needed).
2. Add your mail environment variables (`SMTP_USER` and `SMTP_PASS`, or `RESEND_API_KEY` and `CONTACT_TO_EMAIL`) in **Vercel Project Settings → Environment Variables** if you want the live Contact form enabled.
3. Storage automatically falls back to `/tmp` on Vercel's read-only filesystem without requiring an external database right away (you can connect Supabase/PostgreSQL in `data/posts.ts` anytime later).

---

<div align="center">
  <i>Chronicle &mdash; Independent essays &amp; open publishing, verified by Quasar AI.</i>
</div>
