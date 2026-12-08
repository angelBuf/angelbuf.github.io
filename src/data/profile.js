// Facts about Angie used on Home and /about. Sources: her CV and fact sheet; Angie should check the wording.
export const EMAIL = 'buftyakangel@gmail.com'
export const TOOLS = ['Illustrator', 'Photoshop', 'InDesign', 'Figma', 'Canva', 'CapCut', 'Procreate']
export const LANGUAGES = 'Ukrainian & Russian (native), Polish (C1), English (B2)'

export const LINKS = [
  { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'Behance', value: 'behance.net/angiebuftia', href: 'https://www.behance.net/angiebuftia' },
  { label: 'LinkedIn', value: 'in/anhelina-buftiak', href: 'https://www.linkedin.com/in/anhelina-buftiak' },
]

// shortcut: no portrait yet, so /about shows a monogram bubble. Drop her photo in public/about/ and set the path here.
export const PORTRAIT = null

export const TIMELINE = [
  { when: '2023 — now', what: 'Freelance graphic & brand designer', where: '30+ projects for 5+ clients: identities, packaging, posters, social media, decks' },
  { when: '2024 — 2027', what: 'BA Graphic Design', where: 'Vistula University, Warsaw (currently in year III)' },
  { when: 'Feb — Jun 2026', what: 'Graphic, web & social media designer', where: 'IdeaSculpt Studio (remote, part-time)' },
  { when: 'Mar 2025 — Jan 2026', what: 'Junior social media specialist', where: 'Arche Hotel (part-time)' },
]

export const PROCESS = [
  { n: '01', title: 'Brief', text: 'We talk through the goal, the audience and the deadline. I ask questions until the task is clear.' },
  { n: '02', title: 'Concept', text: 'I bring sketches and moodboards, and we agree one direction before any final design.' },
  { n: '03', title: 'Design', text: 'Logo, colours, type and layouts built as a system, so every piece looks like the same brand.' },
  { n: '04', title: 'Delivery', text: 'Print- and web-ready files, plus simple usage guidelines. Revisions are handled by me, not passed on.' },
]

// Projects whose cover photos make the "From the studio" grid.
export const STUDIO = ['business-cards', 'noya', 'ramyeah', 'angel-bakery', 'swaga', 'golden']
