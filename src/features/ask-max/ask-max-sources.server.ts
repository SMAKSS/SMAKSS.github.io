/**
 * Curated summaries of Max's public material and their canonical citation links.
 */
export const ASK_MAX_SOURCES = [
  {
    id: 'profile',
    title: 'Max Kazemi · Professional profile',
    url: 'https://smakss.com/professional-profile.json',
    summary: [
      'Max builds web products from discovery to operation. He works with React, TypeScript, accessibility, performance, Node.js APIs, SQL, integrations and SDKs. Working knowledge of Python, Rust and Go. He learned Go in a week and shipped backend changes the next to unblock a mobile release. Worked with Docker and automated Kubernetes deployments. Cluster ownership is undocumented. He migrated a fintech support portal in a month and cut partner onboarding from about eight weeks to two with configurable workflows. At a Shopify SaaS he co-founded, merchant feedback shaped volume discounts and bundle builders. He built a discount SDK for storefront and admin using Liquid and Web Components, plus a widget editor with live previews and undo/redo. Led frontend modernisation. Contributes via npm, writing and Stack Overflow.',
      'Max built agents for docs, static checks and end-to-end tests that multiple teams adopted. He introduced shared component and state patterns adopted by six engineers in two teams, supported by design reviews, docs and migration guidance. He set AI code review, test and CI standards for his team and led an AI workshop for 45 engineers. He led a 12-person cross-functional team and mentored two engineers. He worked with support and operations on React portals for 35 partner integrations.',
    ].join('\n'),
  },
  {
    id: 'scroll-project',
    title: 'React Scroll Direction · GitHub',
    url: 'https://github.com/SMAKSS/react-scroll-direction',
    summary:
      'An open-source React hook that detects scroll direction in the window or a chosen element.',
  },
  {
    id: 'numbers-project',
    title: 'Convert Numbers · GitHub',
    url: 'https://github.com/SMAKSS/convert-numbers',
    summary: 'A JavaScript package that converts English, Persian and Arabic digits.',
  },
  {
    id: 'scroll-article',
    title: 'Detecting Scroll Direction in React · HackerNoon',
    url: 'https://hackernoon.com/detecting-scroll-direction-in-react-a-stackoverflow-answer-turned-npm-package',
    summary:
      'How a Stack Overflow answer became a React hook on npm, with trade-offs in event frequency, state and performance.',
  },
  {
    id: 'vite-article',
    title: 'Navigating the Transition from CRA to Vite · HackerNoon',
    url: 'https://hackernoon.com/navigating-the-transition-from-cra-to-vite-a-developers-journey',
    summary:
      'Moving a Create React App app and npm library to Vite, including React config, env vars, assets and library CSS.',
  },
  {
    id: 'shopify-article',
    title: 'The Story of Our Built for Shopify Badge · HackerNoon',
    url: 'https://hackernoon.com/overcoming-technical-hurdles-for-shopify-excellence-the-story-of-our-built-for-shopify-badge',
    summary:
      'How the team earned Built for Shopify status and improved storefront performance, including Largest Contentful Paint.',
  },
] as const;
