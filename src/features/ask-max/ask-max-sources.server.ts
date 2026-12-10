/**
 * Curated summaries of Max's public material and their canonical citation links.
 */
export const ASK_MAX_SOURCES = [
  {
    id: 'profile',
    title: 'Max Kazemi · Professional profile',
    url: 'https://smakss.com/professional-profile.json',
    summary:
      'Max Kazemi (SMAKSS) builds web platforms, SaaS and internal tools. His work includes React and TypeScript frontend architecture, accessibility, performance, reusable component systems and SDKs, Node.js APIs, and multi-tenant integrations. He built a configurable onboarding service that reduced fintech partner onboarding from about eight weeks to two, and React settings and support portals for 35 integrations. He co-founded a Shopify SaaS product and built a widget editor with live previews and undo/redo, and used Web Components and Shadow DOM to isolate storefront widgets. He led frontend modernisation and engineers, mentors developers, and contributes through npm, technical writing and Stack Overflow.',
  },
  {
    id: 'scroll-project',
    title: 'React Scroll Direction · GitHub',
    url: 'https://github.com/SMAKSS/react-scroll-direction',
    summary:
      '@smakss/react-scroll-direction is an open-source React hook for detecting scroll direction. It supports tracking the window or a specified scrollable element.',
  },
  {
    id: 'numbers-project',
    title: 'Convert Numbers · GitHub',
    url: 'https://github.com/SMAKSS/convert-numbers',
    summary:
      '@smakss/convert-numbers is a JavaScript package for converting between English, Persian and Arabic digits.',
  },
  {
    id: 'scroll-article',
    title: 'Detecting Scroll Direction in React · HackerNoon',
    url: 'https://hackernoon.com/detecting-scroll-direction-in-react-a-stackoverflow-answer-turned-npm-package',
    summary:
      'Max describes turning a Stack Overflow answer into his React Scroll Direction npm package. He covers scroll event frequency, React state and performance considerations, and why he extracted the hook.',
  },
  {
    id: 'vite-article',
    title: 'Navigating the Transition from CRA to Vite · HackerNoon',
    url: 'https://hackernoon.com/navigating-the-transition-from-cra-to-vite-a-developers-journey',
    summary:
      'Max describes moving a Create React App application and an npm module to Vite. He covers React configuration, environment variables, build and asset settings, and CSS bundling in library mode.',
  },
  {
    id: 'shopify-article',
    title: 'The Story of Our Built for Shopify Badge · HackerNoon',
    url: 'https://hackernoon.com/overcoming-technical-hurdles-for-shopify-excellence-the-story-of-our-built-for-shopify-badge',
    summary:
      'Max describes the work his team did to earn a Built for Shopify badge and improve storefront performance, including Largest Contentful Paint (LCP).',
  },
] as const;
