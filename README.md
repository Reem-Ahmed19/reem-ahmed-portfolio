# Reem Ahmed — Portfolio (React + Three.js + Supabase)

The home page opens on a 3D night-time desk. Every **CD case is a category**:
pick one, insert the disc, and the computer zooms you into that category's page.
The rest of the site is a full portfolio with smooth scrolling and scroll animations.

## Run it

You need Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

The site works straight away using the local content in `src/data/seed.js`.
Connect Supabase (below) and it reads everything from the database instead.

---

## Site structure

Every page belongs to one of four groups. The header, menu, footer, breadcrumbs
and the tab bar under each page title all read the same site map in
`src/lib/nav.js`, so you only edit it in one place.

| Group | Pages |
|---|---|
| **Work** | `/work` All work (search + filters) · `/folders` Folders |
| **About me** | `/about` · `/skills` · `/experience` · `/education` · `/resume` |
| **How I work** | `/services` What I do · `/process` |
| **Contact** | `/contact` |
| Templates | `/folders/:slug` one category · `/work/:slug` one project |
| Other | `/` Home · `*` 404 |

The home page runs in numbered sections: 01 Hello → 02 Selected work → 03 Folders
→ 04 What I do → 05 In numbers.

### Menu: a CD player
`src/components/layout/Menu.jsx` + `menu.css`
- Opening: a pink curtain then a black one drop in with a curved, liquid
  bottom edge. Closing reverses it.
- Every page is a numbered **track**, grouped into Side A–D (Work, About me,
  How I work, Contact). Tracks flip up into place one by one.
- Hovering a track: a pink bar sweeps in, the letters roll, a tiny EQ dances,
  and the other tracks blur and dim.
- A vinyl-style disc spins (faster on hover) and shows the track name on its
  label. The tone arm moves in, and the disc tilts toward your mouse.
- An LCD shows ▶ NOW PLAYING, a running timer, the page's description and EQ bars.
- The hovered page's name slides behind everything as a giant outline word.
- The Menu button rolls to "Close" and its little disc spins. Esc closes.
- Page descriptions come from the `desc` fields in `src/lib/nav.js`.

### Page transition: "changing the disc"
`src/components/layout/PageTransition.jsx` + `transition.css`
1. Seven striped shutters sweep across, pink and then black.
2. A disc rolls in and spins up. The page name rolls up letter by letter, with
   a handwritten "now playing" under it. The track number shows top left and a
   counter loads 000 → 100 with a pink bar.
3. Everything lifts away and the shutters open from the middle to reveal the new page.
Project and folder pages show their own name (for example "Flickr redesign research").
It's skipped for people who turn on reduced motion.

### Background
A live **dark satin** background runs behind every page: a small WebGL shader in
`src/components/layout/SilkBackground.jsx`. It flows slowly, drifts as you
scroll, and a soft pink light follows the mouse. Faint column lines and film
grain sit on top. It renders at half resolution and pauses when the tab is
hidden. To make it brighter or calmer, change `wine`, `pink` and the `0.5`
highlight strength in the shader. Without WebGL it falls back to a CSS gradient.

### Folders — scroll-driven, straight on the background
Glass folders with no panel behind them. Your scroll drives everything, and
scrolling back up rewinds it.
- **Desktop (pinned):**
  1. Only the first folder is on screen, big and centred, and its files drop in one by one.
  2. It moves into its place in the grid and the other folders rise in.
  3. Each folder fills in turn.
  A faint outlined **FOLDERS** word slides behind, and the folders tilt toward
  your mouse and lean with your scroll speed. A counter
  shows "03 / 06 folders filled".
- **Phones:** each folder swings in and fills as it scrolls past.
- **Category pages:** the header pins while the big folder fills, with a pink glow and a slowly turning ring behind it.
- Code: `src/components/folder/` (`FolderStage.jsx` holds the scene, `folderScroll.js` the helpers).

### Desk hero
Boot: the CRT powers on, then the camera pulls back slowly and the lamp
flickers on. Pick a CD: the case floats open, the drive tray slides out, the disc
lands in the tray, and the tray closes. The screen reads the disc, then opens it
as a glass folder that fills with files. The camera zooms in and you arrive on
that folder's page. Camera moves use eased curves; there's dust in the lamp light
and twinkling city lights.

## Your projects (already added)

There are 12 projects in 4 folders: **UX** (Flickr, Museum, Tazkarti), **UI** (EON TV OS,
To-Do app, Survey app), **Coding** (McLaren Egypt, Fencing Federation, Kaffa House)
and **Branding** (GRÃO, Dreem, Cubism logos). Images and screen recordings are in
`public/projects/<slug>/`:
- `cover.webp`: the card and folder image (1600×1000)
- `01.webp, 02.webp…`: the gallery
- `clip.mp4`: a compressed screen recording that plays at the top of the project page (when there is one)

Text marked ✏️ in `src/data/seed.js` is a draft written from your files, so check
it and add real results. Tools for the coding and branding projects are guesses,
so fix them too.

## Adding more projects

Edit `src/data/seed.js` → `projects`. Each project:

```js
{
  slug: 'my-project',            // used in the URL: /work/my-project
  title: 'My Project',
  category_slug: 'ui-ux-design', // must match a category slug
  year: 2026,
  role: 'UX · UI',
  tools: ['Figma', 'React'],
  featured: true,                // shows in the home page stack
  sort: 1,
  summary: 'One sentence.',
  challenge: '…', solution: '…', outcome: '…',
  cover_url: '/projects/my-project/cover.webp',
  gallery: ['/projects/my-project/01.webp', '/projects/my-project/02.webp'],
  video_url: '/projects/my-project/clip.mp4', // optional screen recording
  link: 'https://…',             // optional live link
}
```

Put the images in `public/projects/`. A project with no image gets a generated
CD-sleeve cover, so nothing ever looks broken.

Other things to fill in (marked ✏️ in `seed.js`): your profile, email, socials,
experience, education and certificates. Put your photo at
`public/about/portrait.jpg` and your CV at `public/resume.pdf`.

---

## Connecting Supabase

1. Create a project at supabase.com.
2. **SQL Editor** → paste and run `supabase/schema.sql` (creates the tables + security rules).
3. Run `npm run seed` (turns `seed.js` into `supabase/seed.sql`), then paste and run `supabase/seed.sql`.
4. Copy `.env.example` to `.env` and fill in the values from
   **Project Settings → API**:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
5. Restart `npm run dev`. Every page now loads from the database.

Tables: `profile`, `pages`, `categories`, `projects`, `services`, `skills`,
`experience`, `education`, `process_steps`, `contact_messages`.

- Content tables are **read-only** for visitors (Row Level Security).
- `contact_messages` is **insert-only**: visitors can send, but can't read anyone's messages.
  Read them in Supabase → Table Editor.
- Search uses `ilike` on title / summary / role, the tool filter uses array `contains`,
  and the category filter uses `eq`. All of it runs as Supabase queries (see `src/lib/api.js`).
- The Work page keeps its filters in the URL (`/work?q=react&cat=web-apps`), so a
  filtered view can be shared.

Without `.env` the contact form only pretends to send (it logs to the console),
so you can test the UI.

---

## Dashboard

There's a separate control panel in the **reem-dashboard** project. It edits
everything on this site (projects, folders, uploads, page texts, profile) and has
an inbox for the contact form. See its README for how to run it. Its
permissions file is also copied here as `supabase/admin.sql`.

## Deploying

**Vercel**: import the GitHub repo and add the two `VITE_SUPABASE_*` environment
variables. `vercel.json` already sends every route to the app, so refreshing
`/work/engz` doesn't 404.

**Netlify**: build command `npm run build`, publish directory `dist`, and add the
same env variables. `public/_redirects` handles routing.

---

## Logo

The **RA monogram**: the R's bowl is a disc with a pink centre and pink shine
(the same CD idea as the desk), its leg runs straight into the A, and the A's
crossbar is pink.
- Component: `src/components/ui/Logo.jsx` (`<Logo withName />`). It draws itself in
  on load; on hover the shine spins and the bar slides.
- Files: `public/brand/logo.svg` (for dark backgrounds), `public/brand/logo-dark.svg`
  (for light backgrounds), `public/favicon.svg`.
- It appears in the header, footer, menu disc, page transition, the 3D computer's
  badge and its boot screen.

## Fonts

| Font | Used for | Where it comes from |
|---|---|---|
| **Milany** | Big bold titles, menu tracks, 3D CD covers | `public/fonts/Milany-Regular.woff2` (licence in `licenses/`: free version is personal use only) |
| **Allison** | Handwritten pink lines laid over titles, **decoration only** | `@fontsource/allison` (free, Google Fonts licence) |
| **Poppins** | Body text and all small labels | `@fontsource/poppins` |

All fonts are bundled with the site; there's no Google Fonts request.

**Handwritten overlays:** `<Script text="…" />` in `src/components/ui/Script.jsx`.
A script line writes itself left to right when it scrolls into view. Page titles
get their own words handwritten on top, and so do home section titles, the
"next" links, the footer, the folders scene, the menu and the hero prompt.
To change a page's handwritten line, add a `script` field to that page in
`src/data/seed.js`, for example `script: 'hello there'`. Screen readers skip these lines.

## Where things live

```
src/
  main.jsx                 routes + layout
  data/seed.js             all content (local copy / source for seed.sql)
  lib/api.js               every Supabase query (with local fallback)
  pages/                   one file per page
  components/layout/       header + menu, footer, cursor, smooth scroll, page wipe
  components/ui/           motion helpers (SplitText, Reveal, Parallax…), cards
  components/hero/         the 3D desk hero + its overlay
  three/                   3D scene: computer, cases, disc, room, camera
supabase/schema.sql        tables + security rules
supabase/seed.sql          generated content
```

### The 3D hero
- Categories on the desk come from the `categories` table.
- Timing of the disc sequence: `TIMING` in `src/components/hero/HeroDesk.jsx`, camera flight durations: `DUR` in `src/three/Scene.jsx`
- Camera positions: `src/three/layout.js`
- Optional real 3D models: `src/three/models.config.js`. Drop a `.glb` in
  `public/models/` and set its `url`. Free models that fit:
  - https://crazydrpants.itch.io/retro-crt-computer (pay-what-you-want, .glb)
  - https://bentcaninteractive.itch.io/old-retro-computer-psx (CC0)
