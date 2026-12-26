// Facts about Angie used on Home and /about. Sources: her CV and fact sheet; Angie should check the wording.
export const EMAIL = 'buftyakangel@gmail.com'
export const LANGUAGES = 'Ukrainian & Russian (native), Polish (C1), English (B2)'

export const LINKS = [
  { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'Behance', value: 'behance.net/angiebuftia', href: 'https://www.behance.net/angiebuftia' },
  { label: 'LinkedIn', value: 'in/anhelina-buftiak', href: 'https://www.linkedin.com/in/anhelina-buftiak' },
  { label: 'Instagram', value: '@ang.iedesign', href: 'https://www.instagram.com/ang.iedesign/' },
]

// shortcut: no portrait yet, so /about shows a monogram bubble. Drop her photo in public/about/ and set the path here.
export const PORTRAIT = null

export const CV = `${import.meta.env.BASE_URL}Anhelina_Buftiak_CV.pdf`

export const EXPERIENCE = [
  {
    when: 'Jan 2023 to now',
    what: 'Freelance graphic & brand designer',
    where: 'Self-employed, 30+ projects for 5+ clients',
    points: [
      'Build brand identities (logo, palette, typography, usage rules) for clients who had no clear look of their own.',
      'Design social media sets, story templates and carousels as one system, so every new post already fits the brand.',
      'Turn text-heavy material into presentation decks, including a series for a finance course under NDA.',
      'Run each project myself, from the brief through revisions to print- and web-ready files.',
    ],
  },
  {
    when: 'Feb to Jun 2026',
    what: 'Graphic, web & social media designer',
    where: 'IdeaSculpt Studio, a B2B studio for custom 3D paper products. Remote, part-time',
    points: [
      'Created and ran the LinkedIn and Instagram content: idea, layout, copy and publishing.',
      'Used comparisons, process graphics and seasonal posts to explain an unusual product quickly.',
      'Designed website pages and promo materials, keeping one look across web and social.',
    ],
  },
  {
    when: 'Mar 2025 to Jan 2026',
    what: 'Junior social media specialist',
    where: 'Arche Hotel Krakowska, Warsaw. Part-time',
    points: ["Designed graphics, stories and banners for the hotel's channels.", 'Created photo and video content on site.', 'Answered guest comments and messages.'],
  },
]

export const EDUCATION = [
  {
    when: 'Sep 2024 to Jun 2027 (expected)',
    what: 'BA Graphic Design, third year',
    where: 'Vistula University, Warsaw',
    points: [
      'Typography and editorial layout: type specimens, a 28-page magazine, posters.',
      'Brand creation, from pencil sketches to a finished logo and campaign.',
      'Motion and short video.',
    ],
  },
]

export const PROCESS = [
  { n: '01', title: 'Brief', text: 'We talk through the goal, the audience and the deadline. I ask questions until the task is clear.' },
  { n: '02', title: 'Concept', text: 'I bring sketches and moodboards, and we agree one direction before any final design.' },
  { n: '03', title: 'Design', text: 'Logo, colours, type and layouts built as a system, so every piece looks like the same brand.' },
  { n: '04', title: 'Delivery', text: 'Print- and web-ready files, plus simple usage guidelines. Revisions are handled by me, not passed on.' },
]
