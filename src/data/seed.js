// ─────────────────────────────────────────────────────────────────────────
//  ALL SITE CONTENT (local copy)
//
//  The site reads from Supabase when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
//  are set. Without them it falls back to this file, so it always works.
//  `npm run seed` turns this file into supabase/seed.sql. Edit here, re-run,
//  paste the SQL into Supabase. Everything marked ✏️ is a placeholder.
// ─────────────────────────────────────────────────────────────────────────

export const profile = {
  name: 'Reem Ahmed',
  role: 'UI/UX Designer',
  tagline: 'I design interfaces that feel obvious, and I build them in React.',
  bio: "I'm a 21-year-old UI/UX design student at Egypt University of Informatics (EUI), graduating in 2027. I work across research, interfaces, branding and front-end code. Outside class I lead marketing at GDG EUI and HR at Mersah Club, so I'm used to designing with real people, deadlines and teams.",
  location: 'Egypt',
  email: 'reemahmedsalman48@gmail.com',
  availability: 'Graduating May 2027 · open to internships & freelance',
  portrait_url: null, // add your photo from the dashboard, or put it in public/about/ and write '/about/portrait.jpg'
  resume_url: '/resume.pdf',
  socials: [
    { label: 'Behance', url: 'https://www.behance.net/reemahmedsalman48' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/reemahmed48' },
  ],
}

export const pages = [
  { key: 'home', eyebrow: 'Portfolio 2026', title: 'Design you can feel.', intro: 'Selected work, process and the person behind it.' },
  // Work
  { key: 'work', eyebrow: 'Work · 01', title: 'All the work.', intro: 'Search, filter and dig into every project.' },
  { key: 'folders', eyebrow: 'Work · 02', title: 'Open a folder.', intro: 'Each folder holds one side of my work. Hover to peek inside, click to open it.' },
  // About me
  { key: 'about', eyebrow: 'About me · 01', title: 'Hi, I’m Reem.', intro: 'Designer by training, builder by habit.' },
  { key: 'skills', eyebrow: 'About me · 02', title: 'Skills & tools.', intro: 'The craft and the software I lean on every day.' },
  { key: 'experience', eyebrow: 'About me · 03', title: 'Where I’ve been.', intro: 'Roles, internships and projects that shaped how I work.' },
  { key: 'education', eyebrow: 'About me · 04', title: 'Always learning.', intro: 'Degree, courses and certificates.' },
  { key: 'resume', eyebrow: 'About me · 05', title: 'The short version.', intro: 'Everything on one page. Download the PDF if you prefer.' },
  // How I work
  { key: 'services', eyebrow: 'How I work · 01', title: 'What I do.', intro: 'From the first sticky note to the final pixel, and the code behind it.' },
  { key: 'process', eyebrow: 'How I work · 02', title: 'My process.', intro: 'Five steps I repeat on every project. Scroll sideways.' },
  // Contact
  { key: 'contact', eyebrow: 'Contact', title: 'Let’s talk.', intro: 'Tell me about your project, role or idea. I reply within two days.' },
]

export const categories = [
  { slug: 'ux-research', title: 'UX', subtitle: 'Research & wireframes', description: 'Research, heuristic reviews, user flows and wireframes: working out what to build before it gets pretty.', accent: '#FF98A2', sort: 1 },
  { slug: 'ui-design', title: 'UI', subtitle: 'Interfaces & apps', description: 'Mobile apps, TV interfaces and dashboards designed screen by screen in Figma.', accent: '#EFEFEF', sort: 2 },
  { slug: 'coding', title: 'CODING', subtitle: 'Designed & built', description: 'Websites I designed and then coded myself: responsive, interactive and real.', accent: '#C8C8C8', sort: 3 },
  { slug: 'branding', title: 'BRANDING', subtitle: 'Logos & identity', description: 'Logos, colour systems, typography and packaging, from a single mark to a full identity.', accent: '#FF98A2', sort: 4 },
]

// Text marked ✏️ is my draft from your files: please check it and add real results where you have them.
const g = (slug, n) => Array.from({ length: n }, (_, i) => `/projects/${slug}/${String(i + 1).padStart(2, '0')}.webp`)

export const projects = [
  // ── UX ──
  {
    slug: 'flickr-redesign-research', title: 'Flickr Redesign Research', category_slug: 'ux-research', year: 2025,
    role: 'UX research · Wireframing', tools: ['Figma', 'FigJam'], featured: true, sort: 1,
    summary: 'A research proposal on Flickr, from its history and a heuristic review to a fresh set of wireframes.',
    challenge: 'Flickr led online photo sharing in the Web 2.0 era, then lost photographers to newer platforms. Its interface felt dated and its value was hard to read at first glance.', // ✏️
    solution: 'I traced Flickr’s history, ran a heuristic evaluation with Nielsen’s 10 principles, wrote a problem statement and persona, then redesigned the homepage in low- and high-fidelity wireframes with a refreshed colour palette.', // ✏️
    outcome: 'A complete research report plus a new wireframe direction that makes it clearer why a photographer should choose Flickr.', // ✏️
    cover_url: '/projects/flickr-redesign-research/cover.webp', gallery: g('flickr-redesign-research', 8), video_url: '/projects/flickr-redesign-research/clip.mp4', link: null,
  },
  {
    slug: 'museum-booking-ux', title: 'Museum Booking Experience', category_slug: 'ux-research', year: 2026,
    role: 'UX research · Wireframing', tools: ['Figma'], featured: false, sort: 2,
    summary: 'Research and wireframes for a museum website: explore the collections, find events and book a ticket in five steps.',
    challenge: 'Visitors need to discover the collections and buy tickets without confusion over ticket types, prices and visit times.', // ✏️
    solution: 'I mapped the site structure and wireframed the home page, collection categories (stone, ceramics, wood, metals, glass, weapons) and events. I also designed a 5-step booking flow: ticket type, date and entry time, personal details, payment, confirmation.', // ✏️
    outcome: 'A clear booking path with a progress bar, so visitors always know which step they’re on and what they’ll pay.', // ✏️
    cover_url: '/projects/museum-booking-ux/cover.webp', gallery: g('museum-booking-ux', 7), video_url: '/projects/museum-booking-ux/clip.mp4', link: null,
  },
  {
    slug: 'tazkarti-wireframes', title: 'Tazkarti Event App', category_slug: 'ux-research', year: 2026,
    role: 'UX · Wireframing', tools: ['Figma'], featured: false, sort: 3,
    summary: 'Mobile wireframes for Tazkarti: discover events nearby, check the details and buy a ticket.',
    challenge: 'Finding events and buying tickets on mobile should feel quick, from the first launch to checkout.', // ✏️
    solution: 'I wireframed the full flow: onboarding, sign up with verification, an events home, map view, search with filters, event details and ticket purchase, organiser profiles, notifications and inviting friends.', // ✏️
    outcome: 'A complete low-fidelity app flow, ready for visual design and usability testing.', // ✏️
    cover_url: '/projects/tazkarti-wireframes/cover.webp', gallery: g('tazkarti-wireframes', 5), video_url: '/projects/tazkarti-wireframes/clip.mp4', link: null,
  },
  // ── UI ──
  {
    slug: 'tv-os-ui', title: 'EON TV OS', category_slug: 'ui-design', year: 2026,
    role: 'UI design · Prototyping', tools: ['Figma'], featured: true, sort: 4,
    summary: 'A smart-TV operating system: streaming, music, apps and games in one dark, cinematic interface.',
    challenge: 'TV interfaces are used from the sofa with a remote, so everything has to read from far away and stay simple to navigate.', // ✏️
    solution: 'I designed the EON launch screen, an app picker, a home screen with featured series, watch-later and empty states, a music space, an app store with top charts, and a games library, all on one side navigation.', // ✏️
    outcome: 'A clickable prototype that moves through the whole OS.', // ✏️
    cover_url: '/projects/tv-os-ui/cover.webp', gallery: g('tv-os-ui', 6), video_url: '/projects/tv-os-ui/clip.mp4', link: null,
  },
  {
    slug: 'todo-list-app', title: 'To-Do List App', category_slug: 'ui-design', year: 2026,
    role: 'UI design · Prototyping', tools: ['Figma'], featured: false, sort: 5,
    summary: 'A friendly task app: plan your day, track team projects and keep notes, in navy and pink.',
    challenge: 'To-do apps get cluttered fast. This one needed to show what matters today at a glance.', // ✏️
    solution: 'I designed onboarding, a Today board (ongoing, in process, complete, history), tasks with progress bars and team avatars, project tracking, a note editor, and profile and friends screens.', // ✏️
    outcome: 'A complete prototype covering a user’s whole day in the app.', // ✏️
    cover_url: '/projects/todo-list-app/cover.webp', gallery: g('todo-list-app', 8), video_url: '/projects/todo-list-app/clip.mp4', link: null,
  },
  {
    slug: 'survey-app-ui', title: 'Teacher Survey App', category_slug: 'ui-design', year: 2026,
    role: 'UI design', tools: ['Figma'], featured: false, sort: 6,
    summary: 'A bilingual (Arabic / English) survey app that collects teachers’ feedback, with a dashboard for the results.',
    challenge: 'Surveys get abandoned when they feel long. This one had to work in both Arabic and English, on phone and desktop.', // ✏️
    solution: 'I designed role selection, sign-up and log-in, step-by-step questions on a rating scale, a thank-you screen, and an admin dashboard and form builder for creating surveys and reading responses.', // ✏️
    outcome: 'A friendly illustrated flow for teachers plus a clear dashboard for admins.', // ✏️
    cover_url: '/projects/survey-app-ui/cover.webp', gallery: g('survey-app-ui', 6), video_url: '/projects/survey-app-ui/clip.mp4', link: null,
  },
  // ── Coding ──
  {
    slug: 'mclaren-egypt-website', title: 'McLaren Egypt Website', category_slug: 'coding', year: 2026,
    role: 'UI design · Front-end', tools: ['HTML', 'CSS', 'JavaScript'], featured: true, sort: 7, // ✏️ check the tools
    summary: 'A responsive car website for McLaren in Egypt: models, a colour configurator and a sustainability roadmap.',
    challenge: 'A luxury car brand online has to feel fast and premium while still giving real specs and prices.', // ✏️
    solution: 'I designed and coded a dark site: hero, a model catalogue with specs and prices, a model viewer with colour swatches, a sustainability roadmap, newsletter, footer and model detail pages. It adapts down to mobile.', // ✏️
    outcome: 'A working, responsive website.', // ✏️
    cover_url: '/projects/mclaren-egypt-website/cover.webp', gallery: g('mclaren-egypt-website', 8), video_url: '/projects/mclaren-egypt-website/clip.mp4', link: null,
  },
  {
    slug: 'fencing-federation-website', title: 'Fencing Federation Website', category_slug: 'coding', year: 2026,
    role: 'UI design · Front-end', tools: ['HTML', 'CSS', 'JavaScript'], featured: false, sort: 8, // ✏️ check the tools
    summary: 'A website for the Egyptian Fencing Federation: news, results, athlete rankings and the board.',
    challenge: 'Fans and athletes need to find rankings, results and announcements quickly.', // ✏️
    solution: 'I built a red, black and white site with latest news, results and announcements, overall rankings as athlete cards with filters, the sports, board members and tournaments.', // ✏️
    outcome: 'A working website.', // ✏️
    cover_url: '/projects/fencing-federation-website/cover.webp', gallery: g('fencing-federation-website', 7), video_url: '/projects/fencing-federation-website/clip.mp4', link: null,
  },
  {
    slug: 'kaffa-house-website', title: 'Kaffa House Coffee Shop', category_slug: 'coding', year: 2026,
    role: 'UI design · Front-end', tools: ['HTML', 'CSS', 'JavaScript'], featured: false, sort: 9, // ✏️ check the tools
    summary: 'An online coffee shop: browse beans, filter the shop, see the café menu and order.',
    challenge: 'Coffee lovers want to compare beans by origin and roast, then order easily.', // ✏️
    solution: 'I designed and coded the landing page, a shop with category and price filters, product cards, the café menu, testimonials, a blog section, newsletter and contact form.', // ✏️
    outcome: 'A working e-commerce style website.', // ✏️
    cover_url: '/projects/kaffa-house-website/cover.webp', gallery: g('kaffa-house-website', 8), video_url: '/projects/kaffa-house-website/clip.mp4', link: null,
  },
  // ── Branding ──
  {
    slug: 'grao-identity', title: 'GRÃO Café Identity', category_slug: 'branding', year: 2026,
    role: 'Brand identity', tools: ['Illustrator', 'Photoshop'], featured: true, sort: 10, // ✏️ check the tools
    summary: 'A full identity for a Brazilian coffee brand, from the name and logo to packaging, cups and staff uniforms.',
    challenge: 'Give a Brazilian coffee brand a warm, honest identity that tells the bean-to-cup story.', // ✏️
    solution: 'The name means “bean” in Portuguese, and its tilde (Ã) became a wave of coffee steam. I built a nature-born palette of blush pink and sage, three typefaces, botanical line illustrations, and applications on packaging, cups, bags, menu, aprons and social media.', // ✏️
    outcome: 'A complete brand book: “From bean to moment.”', // ✏️
    cover_url: '/projects/grao-identity/cover.webp', gallery: g('grao-identity', 8), video_url: null, link: null,
  },
  {
    slug: 'dreem-rebranding', title: 'Dreem Rebranding', category_slug: 'branding', year: 2026,
    role: 'Rebranding · Brand proposal', tools: ['Illustrator', 'Photoshop'], featured: false, sort: 11, // ✏️ check the tools
    summary: 'A rebranding proposal for Dreem, an Egyptian dessert-mix maker since 1991.',
    challenge: 'Dreem sells in retail, catering and export markets, but its packaging and type weren’t consistent enough to stand out on crowded shelves.', // ✏️
    solution: 'I proposed a staggered, playful wordmark in an organic badge, a crimson, charcoal and cream colour system, Bahnschrift as the type family, and a 7-week rollout: identity, packaging overhaul, then marketing and export collateral, shown in mockups.', // ✏️
    outcome: 'A unified visual system ready to scale across retail and export.', // ✏️
    cover_url: '/projects/dreem-rebranding/cover.webp', gallery: g('dreem-rebranding', 8), video_url: null, link: null,
  },
  {
    slug: 'cubism-logo-series', title: 'Cubism Logo Series', category_slug: 'branding', year: 2026,
    role: 'Logo design', tools: ['Illustrator'], featured: false, sort: 12, // ✏️ check the tools
    summary: 'Three logos inspired by the Cubism art movement: a pictorial mark, an Egyptian-themed mark and a wordmark for an art gallery.',
    challenge: 'Turn an art movement known for fragmentation and multiple viewpoints into marks that still read as logos.', // ✏️
    solution: 'I studied Cubism’s geometry and colour, then designed three directions: a fragmented pictorial mark, a version merging Cubism with ancient Egyptian motifs, and a bold patchwork wordmark for a “Cubism Art Gallery”. Each comes with versions, palettes and type.', // ✏️
    outcome: 'Three distinct logo systems from one idea.', // ✏️
    cover_url: '/projects/cubism-logo-series/cover.webp', gallery: g('cubism-logo-series', 9), video_url: null, link: null,
  },
]

export const services = [
  { title: 'UX Research', description: 'Interviews, surveys and usability tests that turn guesses into decisions.', items: ['User interviews', 'Personas & journeys', 'Usability testing'], sort: 1 },
  { title: 'UI Design', description: 'Clean, accessible interfaces with a clear visual voice.', items: ['Wireframes', 'High-fidelity UI', 'Design systems'], sort: 2 },
  { title: 'Prototyping', description: 'Clickable, animated prototypes to test ideas before they’re built.', items: ['Figma prototypes', 'Micro-interactions', 'Motion specs'], sort: 3 },
  { title: 'Front-end', description: 'I build what I design: responsive React sites and web apps.', items: ['React', 'Responsive CSS', 'Supabase'], sort: 4 },
  { title: 'Branding', description: 'Identity systems that hold up from favicon to billboard.', items: ['Logos', 'Patterns', 'Guidelines'], sort: 5 },
]

// level is optional: only skills with a level written on your CV show one
export const skills = [
  { name: 'Figma', group_name: 'Design', level: null, sort: 1 },
  { name: 'Adobe Photoshop', group_name: 'Design', level: null, sort: 2 },
  { name: 'Adobe Illustrator', group_name: 'Design', level: null, sort: 3 },
  { name: 'Logo design', group_name: 'Design', level: null, sort: 4 },
  { name: 'Canva', group_name: 'Design', level: null, sort: 5 },
  { name: 'User experience (UX)', group_name: 'UX & UI', level: null, sort: 6 },
  { name: 'User interface design', group_name: 'UX & UI', level: null, sort: 7 },
  { name: 'Web design', group_name: 'UX & UI', level: null, sort: 8 },
  { name: 'User research', group_name: 'UX & UI', level: null, sort: 9 },
  { name: 'HTML & CSS', group_name: 'Front-end', level: null, sort: 10 },
  { name: 'JavaScript', group_name: 'Front-end', level: null, sort: 11 },
  { name: 'React', group_name: 'Front-end', level: null, sort: 12 },
  { name: 'Microsoft PowerPoint & Word', group_name: 'Tools & languages', level: 'Very good', sort: 13 },
  { name: 'Microsoft Excel', group_name: 'Tools & languages', level: 'Good', sort: 14 },
  { name: 'AI tools', group_name: 'Tools & languages', level: null, sort: 15 },
  { name: 'Arabic', group_name: 'Tools & languages', level: 'Native', sort: 16 },
  { name: 'English', group_name: 'Tools & languages', level: 'B1+', sort: 17 },
]

export const experience = [
  {
    role: 'Head of Marketing', company: 'Google Developer Group (GDG) · EUI', start_date: 'Sep 2025', end_date: 'Now',
    description: 'I lead the marketing department: branding, campaigns and outreach for technical events and workshops. I design posts and promo visuals in GDG branding, and build partnerships that grow the community.',
    sort: 1,
  },
  {
    role: 'Head of Human Resources', company: 'Mersah Club · EUI', start_date: 'Dec 2025', end_date: 'Now',
    description: 'I run recruitment, onboarding and member engagement: screening and interviewing candidates, organising team-building activities, and resolving internal issues professionally.',
    sort: 2,
  },
  {
    role: 'Designer, Media Department', company: 'Knowledge Seekers Club · EUI', start_date: 'Sep 2024', end_date: 'Now',
    description: 'I design social media posts, event banners and promotional material in Photoshop, Illustrator and Canva to boost event reach and engagement.',
    sort: 3,
  },
]

// kind: 'education' | 'certificate' | 'award'. image_url shows the certificate itself.
export const education = [
  { kind: 'education', title: 'B.Sc. Digital Arts & Design: UI/UX', place: 'Egypt University of Informatics (EUI)', year: '2023 to May 2027 (expected)', description: 'Faculty of Digital Arts & Design, UI/UX Design department. Grade: Very Good.', image_url: null, sort: 1 },
  { kind: 'certificate', title: 'UX Design Introduction Job Simulation', place: 'Lloyds Banking Group · Forage', year: 'Apr 2026', description: 'Competitive analysis, customer research, user research and survey design.', image_url: '/certificates/lloyds-ux-job-simulation.webp', sort: 2 },
  { kind: 'certificate', title: 'Digital Marketing', place: 'HubSpot Academy', year: 'Jan 2026', description: 'Inbound marketing: SEO-friendly content, social media strategy, video, advertising and measuring results.', image_url: '/certificates/hubspot-digital-marketing.webp', sort: 3 },
  { kind: 'certificate', title: 'Learn HTML & CSS', place: 'Information Technology Institute (ITI) · Mahara-Tech', year: 'Nov 2025', description: 'Front-end fundamentals course (7h 42m).', image_url: '/certificates/iti-html-css.webp', sort: 4 },
  { kind: 'certificate', title: 'SprintUp: UI/UX Design', place: 'Sprints', year: 'Aug 2025', description: 'UI/UX design programme.', image_url: '/certificates/sprints-ui-ux.webp', sort: 5 },
  { kind: 'certificate', title: 'Assistive Technologies Summer Programme: Mixed Reality Track', place: 'National Academy for IT for Persons with Disabilities (NAID) · MCIT', year: 'Jun to Aug 2026', description: '64-hour summer programme on assistive technologies, mixed reality track.', image_url: '/certificates/naid-mixed-reality.webp', sort: 6 },
  { kind: 'award', title: 'Digitopia 2025: Games & Digital Arts', place: 'Ministry of Communications & IT (MCIT)', year: '2025', description: 'Took part in the national competition and completed its second phase.', image_url: '/certificates/digitopia-2025.webp', sort: 7 },
  { kind: 'award', title: 'Certificate of Appreciation: “Ctrl+Z Heritage” exhibition', place: 'Faculty of Digital Arts & Design, EUI', year: '2025', description: 'For outstanding participation in the faculty exhibition.', image_url: '/certificates/ctrl-z-heritage.webp', sort: 8 },
]

export const processSteps = [
  { step: 1, title: 'Listen', description: 'Understand the people, the goal and the constraints before drawing anything.' },
  { step: 2, title: 'Map', description: 'Flows, journeys and information architecture: the skeleton of the product.' },
  { step: 3, title: 'Sketch', description: 'Fast, ugly, many. Wireframes until the structure feels obvious.' },
  { step: 4, title: 'Polish', description: 'Type, colour, motion and the details that make it feel finished.' },
  { step: 5, title: 'Build & test', description: 'Prototype or code it, put it in front of people, and improve.' },
]
