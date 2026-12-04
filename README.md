# Vivah Studio

Marriage biodata maker. Enter details once, switch A4 templates without losing them, and download a print-ready PDF. Drafts, photos, and plan choices stay in the browser. Nothing is uploaded.

Languages for labels and headings: English, Hindi, and Marathi. Text the visitor types is left as they wrote it.

## Requirements

- Node.js 20 or newer
- npm

## Scripts

```bash
npm install
npm run dev
```

The dev server prints a local URL, usually `http://127.0.0.1:5173/`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck and write the production site to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run unit tests |
| `npm run typecheck` | Typecheck only |

## Using the app

1. Open **Create biodata** and fill the three steps: basic info, family, and contact.
2. Choose a template. Switching templates keeps the same biodata, photo, and supported design settings.
3. Adjust colors, fonts, spacing, borders, photo size, and which sections appear. The A4 preview updates as you change them.
4. Download a PDF or print. The file name uses the person’s name, for example `Meera_Kulkarni_Marriage_Biodata.pdf`.
5. Drafts autosave in this browser. Open **My biodatas** to rename, duplicate, edit, or delete them.

On a phone, the editor uses **Form** and **Preview** tabs.

Empty fields are left out of the PDF. Hidden sections are left out. Long biodatas continue onto extra A4 pages. Hindi, Marathi, and other Unicode text is embedded with the bundled fonts.

Photos: JPG, JPEG, PNG, or WebP, up to 5 MB. You can crop, replace, or remove a photo. It is stored with the draft in this browser.

**Load sample** fills a fictional sample (Meera Kulkarni) so you can try templates. It replaces the current form.

## Pages

| Path | Page |
| --- | --- |
| `/` | Home |
| `/create` | Start a new biodata and open the editor |
| `/editor` | Form, templates, and design |
| `/templates` | Template gallery |
| `/customize` | Editor opened on design |
| `/preview` | Editor opened on the form |
| `/pricing` | Plans |
| `/drafts` | Saved biodatas |
| `/about`, `/contact`, `/faq` | Information |
| `/privacy`, `/terms` | Legal |

## Templates

There are 36 templates. Every template reads the same biodata.

Included with unlimited PDF download and print:

- Traditional Indian
- Modern Minimal
- Classic Elegant
- Simple One Page

The other templates are premium. You can preview every template for free. Download and print of a premium template need a plan stored in this browser.

## Plans

Prices are in Indian rupees and are saved only in this browser.

| Plan | Price | What it unlocks |
| --- | --- | --- |
| Free | ₹0 | The four included templates, unlimited PDF and print |
| Single Premium Template | ₹49 | One chosen premium template, unlimited PDF and print |
| 5 Premium Downloads | ₹149 | Five PDF or print uses of any premium template |
| All Templates Access – 30 days | ₹199 | Every template for 30 days; buying again extends the period |

UPI and card payment are not connected. Confirming a plan does not charge a card or a UPI app. The pricing page says this.

## Privacy

- Biodata drafts are in IndexedDB (`vivah-studio`).
- The last draft, language, template flags, and billing choice are in `localStorage`.
- Sign-in and cloud sync are not enabled. Guest use is the release.
- There is no public admin screen.

Clearing site data for this origin deletes drafts, photos, and plans.

## Deploy

This is a static site. No server, database, or environment variables are required.

```bash
npm run build
```

Publish the `dist/` folder.

Routes are handled in the browser. The host must serve `index.html` for paths such as `/editor` and `/templates`, or a refresh returns 404. On Netlify, Vercel, or Cloudflare Pages, turn on the single-page-app rewrite to `index.html`.

## Stack

Vite, React 18, TypeScript, Tailwind CSS, React Router, Zustand, React Hook Form, Zod, IndexedDB, html2canvas, and jsPDF. Fonts are bundled with `@fontsource`.

## Project layout

```
src/
  components/   layout, form, preview, pricing, photo, template cards
  data/         empty biodata, sample biodata, simple-form fields
  i18n/         English, Hindi, Marathi
  pages/        routes
  services/     drafts, PDF, billing, auth and admin stubs
  store/        biodata state
  templates/    the 12 original layouts plus the framed gallery styles
  view/         one biodata model mapped for every template
```
