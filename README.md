# CUNEF Claude Sessions

Course website for **Claude for Teaching**, a training programme at CUNEF that teaches faculty how to work with Claude, from first prompts to coding and research.

**Live site:** https://cunef-claude-sessions.vercel.app

The site is bilingual (English / Spanish, switchable at runtime) and built as plain static HTML, CSS and JavaScript, with no framework and no build step.

## Course content

| Session | Level | Slides | Practice | Review |
|---|---|---|---|---|
| 1 · From zero to your first Project | Basic | [`sesion.html`](sesion.html) | [`practica.html`](practica.html) | [`repaso.html`](repaso.html) |
| 2 · Claude as an academic collaborator | Intermediate | [`sesion2.html`](sesion2.html) | [`practica2.html`](practica2.html) | [`repaso2.html`](repaso2.html) |
| 3 · Personalise and think with Claude | Advanced | [`sesion3.html`](sesion3.html) | [`practica3.html`](practica3.html) | [`repaso3.html`](repaso3.html) |
| 4 · Learn to code with AI | Coding | [`coding.html`](coding.html) | [`coding-practica.html`](coding-practica.html), [`coding-quiz.html`](coding-quiz.html) | [`coding-repaso.html`](coding-repaso.html) |
| 5 · Research tools | Research | [PDF](Research%20tools.%20Claude%20for%20research%20in%20social%20sciences.pdf) | | |

The site also includes:

- **[`guia.html`](guia.html)**: a reference guide to models, tokens and other core concepts.
- **[`skills.html`](skills.html)** (served at `/skills`): a library of downloadable Claude skills.
- **`notas*.html`**: presenter notes for sessions 1–3.
- **`materiales/`**: downloadable exercise kits and their sources (thesis chapter, DCF valuation kit, quiz builder, VS Code workshop).

## Project structure

```
index.html          Home page with links to every session
styles.css          Shared styles
script.js           Shared slide and navigation engine
i18n.js             English/Spanish language switcher
api/skills.mjs      Vercel serverless function for the skills library
materiales/         Exercise kits (zip/pdf/md) and the scripts that build them
tests/              Playwright end-to-end tests
docs/               Design specs, plans and product verification notes
```

## Running locally

Static pages only:

```bash
python3 -m http.server 8123
# open http://localhost:8123
```

With the skills API (needs the Vercel CLI and a linked project):

```bash
npm install
vercel dev
```

The skills API reads two environment variables, both set in Vercel and in a local `.env.local` that is never committed:

- `BLOB_READ_WRITE_TOKEN`: access to the Vercel Blob store that holds the skill zips.
- `SKILLS_ADMIN_KEY`: protects uploads and deletions.

## Tests

```bash
npm install
npx playwright install chromium
npm test
```

The Playwright config starts a local server on port 8123 with `python -m http.server`. If your system only has `python3`, start that server yourself before running the tests.

## Deployment

The site deploys to Vercel automatically on every push to `main`.

## Authors

Oscar Sánchez Rueda and Javier Sánchez Rueda.
