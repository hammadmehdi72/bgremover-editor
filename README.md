# BGRemover Editor

A dark-themed React + Vite app for removing image backgrounds entirely in the
browser, then editing the result on a Fabric.js canvas: solid/gradient
backgrounds, text overlays, one-click social resize presets, and PNG export.
Includes Supabase auth and storage so signed-in users can save a history of
their conversions.

## Screenshots

| Home | Editor |
| --- | --- |
| ![Home page](screenshot/home.png) | ![Editor page](screenshot/editor.png) |

## Stack

- React 19 + Vite
- Tailwind CSS v4
- Fabric.js v7 (canvas editor)
- `@imgly/background-removal` (in-browser AI background removal)
- Supabase (auth + storage + Postgres)
- React Router v7

## Getting started

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your Supabase project credentials:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Then run the SQL in [`supabase/schema.sql`](supabase/schema.sql) inside your
Supabase project's SQL editor. It creates:

- a `conversions` table (with row-level security so users only see their own
  rows)
- a private `conversions` storage bucket with policies scoping reads, uploads
  and deletes to each user's own folder (`{user_id}/...`)

If you set the project up before the bucket was private, run
[`supabase/make-photos-private.sql`](supabase/make-photos-private.sql) once,
then deploy the current version of the app.

Start the dev server:

```bash
npm run dev
```

## How it works

1. **Upload** — drag and drop (or click to browse) an image on the Editor
   page.
2. **Background removal** — `@imgly/background-removal` downloads a small ONNX
   model on first use and runs entirely client-side; nothing is uploaded to a
   server for this step.
3. **Edit** — the cut-out subject loads onto a Fabric.js canvas. Pick a solid
   color or gradient background, add and style text layers, and switch
   between resize presets (LinkedIn, Instagram, Twitter/X, WhatsApp DP).
4. **Export** — download the composited canvas as a PNG at the preset's full
   resolution.
5. **Save to history** *(requires an account)* — uploads the original file and
   the exported PNG to Supabase Storage and records a row in `conversions`,
   viewable later on the History page.

## Notes

- Background removal is CPU/GPU intensive on first run per browser session
  since the model has to download and initialize — subsequent conversions in
  the same tab are faster.
- The Supabase `conversions` bucket is private. The History page shows photos
  through signed links that expire after an hour; reloading the page renews them.
