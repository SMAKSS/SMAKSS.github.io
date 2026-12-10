/**
 * Curated summaries of Max's public material and their canonical citation links.
 */
export const ASK_MAX_SOURCES = [
  {
    id: 'profile',
    title: 'Max Kazemi · Professional profile',
    url: 'https://smakss.com/professional-profile.json',
    summary:
      'Max delivers web products from discovery and prototyping to rollout and operation. He works with React, TypeScript, accessibility, performance, Node.js APIs, SQL, integrations and SDKs. He has working knowledge of Python, Rust and Go. He learned Go in a week and shipped backend changes the next to unblock a mobile release. He migrated a fintech support portal in a month, built React portals covering 35 integrations, and cut onboarding from about eight weeks to two with configurable partner workflows. He co-founded a Shopify SaaS product where merchant feedback shaped volume discounts and bundle builders. He built a discount SDK for storefronts and admin previews with Liquid adapters and Web Components and a widget editor with live preview and undo/redo. Six engineers across two teams adopted component and state patterns he introduced. He led frontend modernisation, mentors engineers, and contributes through npm, technical writing and Stack Overflow.',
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
