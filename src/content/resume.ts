// Resume content, migrated from ryck.dev/resume

export const resume = {
  title: "Senior Software Engineer / Manager",
  location: "London, UK",
  email: "info@ryck.dev",
  pdfUrl:
    "https://docs.google.com/document/d/1ssO3Fj086DYUb9aeWsSLcszMXl52eAW9SRL3lvBdk0c/export?format=pdf&tab=t.0",
  about: [
    "I'm a Senior Software Engineer who has spent more than 20 years building for the web, with a strong focus on the front end: React, TypeScript and CSS. I care about the quality of what I ship: interfaces that are fast, accessible and easy to use, and that still feel right in the small details, like a well-timed transition, a clear focus state or a helpful empty state.",
    "I use AI tools every day to move faster, but carefully. I treat what they produce as a first draft: I read, test and check every change before it goes anywhere, because I'm the one responsible for the result.",
    "I've also led teams as a Lead Developer and Engineering Manager, taking a product at 10x Banking from greenfield to a core part of the platform. Most recently I led a page-by-page rewrite of a production app onto a modern React 19 stack with no regressions. I do my best work where design, engineering and users meet.",
  ],
}

export type Role = {
  title: string
  company: string
  url?: string
  /** Company logo in /images/companies, shown beside its name */
  logo?: string
  /** Where the job was, as a country code like "es", if not the UK */
  country?: string
  /** What the company is called today, if it has changed since */
  now?: string
  /** The company has since closed down */
  closed?: boolean
  /** "YYYY-MM", or "YYYY-MM-DD" where the day matters (the current role) */
  start: string
  /** "YYYY-MM", or undefined for the current role */
  end?: string
  highlights: Array<string>
  tags?: Array<string>
}

// Newest first
export const experience: Array<Role> = [
  {
    title: "Senior Engineer",
    company: "Engine by Starling",
    logo: "/images/companies/engine-by-starling.svg",
    url: "https://enginebystarling.com",
    start: "2025-12-08",
    highlights: [
      "Led/contributed to a ground-up rewrite of a core internal web platform, replacing a legacy React 18 application with a modern React 19 stack (TanStack Router/Form/Table, Tailwind CSS v4, Base UI/shadcn), improving performance, accessibility, and developer velocity.",
      'Drove an incremental, page-by-page migration strategy to move an entire production application to the new stack while maintaining full feature parity, minimizing risk and avoiding a disruptive "big bang" cutover.',
      "Delivered feature parity with the legacy system across complex domains (data tables, forms, permissions, internationalisation), ensuring zero regressions for end users during the transition.",
      "Took the new platform from greenfield to production, establishing architecture, coding standards, and reusable component/design systems adopted across the team.",
      "Built and standardized a component library and data-table framework (built on TanStack Table) with consistent patterns for filtering, sorting, pagination, and bulk actions, reducing duplicate implementation effort across features.",
      "Established testing and quality infrastructure (unit, browser, Storybook interaction, and E2E tests) with CI-integrated validation gates to safeguard the migration.",
      "Authored internal engineering guidelines and agent-facing documentation to keep architecture, conventions, and workflows consistent as the team and codebase scaled.",
    ],
    tags: [
      "React 19",
      "TanStack",
      "RTK Query",
      "OpenAPI",
      "Tailwind CSS v4",
      "shadcn/ui",
      "Storybook",
      "TeamCity",
    ],
  },
  {
    title: "Engineering Manager",
    company: "10x Banking",
    logo: "/images/companies/10x-banking.png",
    url: "https://10xbanking.com",
    start: "2019-07",
    end: "2025-07",
    highlights: [
      "Started and grew a new project from a greenfield project into a mission-critical product part of the basic 10x platform proposal.",
      "Progressed from Senior Developer → Lead Developer → Engineering Manager, ultimately leading architecture, delivery, and multi-squad team growth.",
      "Modernized the frontend stack through several large-scale migrations (build tools, state management, UI libraries, forms) to ensure scalability and maintainability.",
      "Defined and maintained REST and GraphQL API contracts, enabling reliable integrations across banking services.",
      "Implemented CI/CD with Jenkins, served as Release Manager, and introduced enterprise-grade features such as SSO, i18n, and WCAG 2.1 accessibility compliance.",
      "Delivered high-performance data handling for very large datasets (like insights or transactions), ensuring speed and responsiveness at scale.",
      "Fostered a quality-driven culture, achieving full unit test coverage and modernizing end-to-end testing with Cypress.",
    ],
    tags: ["React", "TypeScript", "GraphQL", "Jenkins", "Cypress"],
  },
  {
    title: "Senior Software Engineer",
    company: "10x Banking",
    logo: "/images/companies/10x-banking.png",
    url: "https://10xbanking.com",
    start: "2018-07",
    end: "2019-06",
    highlights: [
      "Developed a high-performance banking mobile app in React Native using TypeScript, Redux, and React Navigation.",
      "Implemented core 10x platform features: onboarding, KYX, crypto transactions, and OTP authentication, reducing onboarding friction.",
    ],
    tags: ["React Native", "TypeScript", "Redux"],
  },
  {
    title: "Senior Drupal Developer → Lead Developer",
    company: "Bookatable by Michelin",
    // Bookatable merged into TheFork, where its old domains now redirect
    now: "TheFork",
    logo: "/images/companies/thefork.png",
    url: "https://www.thefork.co.uk/",
    start: "2016-11",
    end: "2018-05",
    highlights: [
      "Maintained and enhanced Michelin's restaurant sites built in Drupal 7, including restaurants.michelin.fr, bookatable.com/de, guia.michelin.es, guida.michelin.it.",
      "Handled data ingestion and migration in support of printed guide releases.",
      "Promoted to Lead Developer, forming a new team to build consumer-facing websites in Drupal 8, backed by a Node.js service layer communicating via AWS SNS.",
    ],
    tags: ["Drupal", "Node.js", "AWS"],
  },
  {
    title: "Senior Drupal Themer",
    company: "PwC",
    logo: "/images/companies/pwc.png",
    url: "https://www.pwc.co.uk/",
    start: "2016-08",
    end: "2016-10",
    highlights: [
      "Implemented responsive, accessible front-end designs for a council management portal for the UK Government using SCSS, JavaScript, Drupal Behaviors, and Gulp.",
      "Contributed to custom Drupal module development and provided backend support, ensuring smooth integration and performance across the platform.",
    ],
  },
  {
    title: "Senior Drupal Engineer",
    company: "BBC Worldwide",
    logo: "/images/companies/bbc.png",
    url: "http://www.bbcworldwide.com/",
    start: "2012-11",
    end: "2016-07",
    highlights: [
      "Led theming for BBC Good Food, collaborating with design teams to create responsive, accessible front-end code and implementing custom modules, user roles, content workflows, and newsletter integration.",
      "Optimized performance for high-traffic sites using Akamai and Varnish caching solutions to handle scale effectively.",
      "Served as primary liaison between design agencies and development teams for BBC Store, ensuring accurate implementation of design specifications.",
      "Integrated third-party services including APIGEE (API gateway) and Vindicia (payment and subscription services) for BBC Store.",
    ],
  },
  {
    title: "Drupal Themer",
    company: "NBC Universal",
    logo: "/images/companies/nbc-universal.png",
    url: "http://www.nbcuniversal.com/",
    start: "2012-02",
    end: "2012-11",
    highlights: [
      "Oversaw theming strategy for a large-scale, multilingual platform spanning 18+ websites in 10+ languages.",
      "Led feature development, collaborated with design agencies (ClearLeft, DesignBuzz), and participated in UX reviews.",
      "Ensured consistency, scalability, and accessibility as part of a major platform overhaul.",
    ],
  },
  {
    title: "Front End Developer",
    company: "theOTHERmedia",
    logo: "/images/companies/theothermedia.png",
    url: "http://www.othermedia.com/",
    start: "2011-09",
    end: "2012-02",
    highlights: [
      "Maintained and extended both new and legacy front-end codebases, ensuring design consistency and performance across browsers and devices.",
      "Developed interactive prototypes and implemented new features based on evolving UI/UX requirements.",
      "Created mockups and layout designs, collaborating with designers and stakeholders to translate ideas into production-ready code.",
    ],
  },
  {
    title: "Front End Developer",
    company: "defaqto",
    logo: "/images/companies/defaqto.png",
    url: "http://www.defaqto.com/",
    start: "2010-10",
    end: "2011-09",
    highlights: [
      "Developed and maintained the public-facing Defaqto website, ensuring performance, responsiveness, and accessibility.",
      "Created and customized Drupal modules to implement new functionality tailored to business needs.",
      "Designed and prototyped new layouts and UI components, collaborating with stakeholders to align with brand and user experience goals.",
      "Supported the entire deployment lifecycle, including development, testing, and production rollout.",
    ],
  },
  // In Vigo, Spain, from the 2010 résumé and portfolio on ryck.me
  {
    title: "Web Developer",
    company: "ASIRED",
    // Its site has been a suspended hosting page for years
    closed: true,
    country: "es",
    logo: "/images/companies/asired.png",
    start: "2008-10",
    end: "2010-08",
    highlights: [
      "Designed and built websites for clients, mostly in Drupal: custom themes, custom modules and multilingual sites.",
      "Also built sites in WordPress and CodeIgniter, sometimes from the logo up.",
      "Ran the company's servers as its System Administrator.",
    ],
    tags: ["Drupal", "PHP", "WordPress", "SEO", "jQuery"],
  },
  {
    title: "Web Developer",
    company: "EDISA",
    country: "es",
    logo: "/images/companies/edisa.png",
    url: "https://www.edisa.com/",
    start: "2007-02",
    end: "2008-10",
    highlights: [
      "Designed and built websites for clients, mostly in Drupal, from the design to the theme and custom modules.",
    ],
    tags: ["Drupal", "PHP"],
  },
]

// Skill groups (items as listed on ryck.dev, plus current tools)
export const skills: Array<{
  name: string
  items: Array<string>
  /** Spans both columns of the skills grid */
  wide?: boolean
}> = [
  {
    name: "Languages & web platform",
    items: [
      "TypeScript",
      "ES6+/7",
      "HTML5",
      "CSS3",
      "Semantic HTML",
      "Accessibility (ARIA / WCAG)",
      "i18n",
      "Responsive Web Design",
      "Progressive Web Design",
      "PWA",
    ],
  },
  {
    name: "React & frameworks",
    items: [
      "React 19",
      "TanStack Start",
      "TanStack Router",
      "TanStack Table",
      "TanStack Form",
      "NextJS",
      "React Router",
      "React Native",
      "MDX",
    ],
  },
  {
    name: "UI & styling",
    items: [
      "Base UI",
      "shadcn/ui",
      "TailwindCSS",
      "SASS",
      "SCSS",
      "PostCSS",
      "Emotion",
      "Styled Components",
      "Framer Motion",
      "Flexbox",
      "CSS Grid",
      "CSS Animations",
      "BEM",
      "OOCSS",
      "SMACSS",
    ],
  },
  {
    name: "State & data",
    items: [
      "TanStack Query",
      "Redux",
      "Redux Toolkit",
      "Zustand",
      "GraphQL",
      "REST APIs",
    ],
  },
  {
    name: "Testing & quality",
    items: [
      "Unit Testing",
      "E2E Testing",
      "Jest",
      "React Testing Library",
      "Cypress",
      "Storybook",
    ],
  },
  {
    name: "Back-end",
    items: [
      "NodeJS",
      "Express",
      "PHP",
      "Drupal",
      "WordPress",
      "MySQL",
      "OAuth2 / OIDC",
      "Docker",
      "Linux",
    ],
  },
  {
    name: "Tooling",
    items: [
      "Vite",
      "Webpack",
      "Oxc (oxlint / oxfmt)",
      "ESLint",
      "Biome",
      "Prettier",
      "Husky",
      "Git",
      "GitFlow",
      "NPM",
      "YARN",
      "PNPM",
      "Bun",
    ],
  },
  {
    name: "CI/CD & hosting",
    items: ["GitHub Actions", "Jenkins", "Vercel", "Netlify", "AWS", "Heroku"],
  },
  { name: "Design", items: ["Figma", "Sketch"] },
  { name: "AI", items: ["Claude", "Copilot", "Agent Skills", "MCP"] },
  {
    name: "Leadership",
    wide: true,
    items: [
      "Engineering management",
      "Team leadership",
      "Release management",
      "Hiring",
      "Design systems",
      "Incremental migrations",
    ],
  },
]
