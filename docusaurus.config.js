// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import { themes as prismThemes } from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Pyx Knowledge Base',  // Your project title
  tagline: 'Technical Documents and Articles',
  favicon: 'img/pyx-favicon.svg',

  // Set the production url of your site here
  url: 'https://kb.pyx.io',  // Your actual site URL
  // Set the /<baseUrl>/ pathname under which your site is served
  baseUrl: '/',  // Set the base URL for your docs

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'pyx', // Usually your GitHub org/user name.
  projectName: 'pyxdocu', // Usually your repo name.

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn', // TODO: migrate to markdown.hooks.onBrokenMarkdownLinks when upgrading to Docusaurus 3.9+
  onBrokenAnchors: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  themes: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
      },
    ],
  ],

  plugins: [
    // Builds /llms.txt and /docs-index.json, a map of every page for software agents.
    './plugins/llms-index.js',
    [
      '@docusaurus/plugin-google-gtag',
      {
        trackingID: 'G-755PEE1175', // Replace with your Measurement ID
        anonymizeIP: true,       // Optional: Anonymizes the user's IP address
      },
    ],
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          editUrl: 'https://github.com/pyx-industries/pyx-resources/edit/main/',
          lastVersion: '0.7',
          versions: {
            '0.6': {
              label: '0.6 (legacy)',
              path: '0.6',
              banner: 'unmaintained',
            },
            '0.7': {
              label: '0.7',
              banner: 'none',
            },
            current: {
              label: 'Next (1.0, work in progress)',
              path: 'next',
              banner: 'unreleased',
            },
          },
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/Pyx-stacked-rgb-rev.jpg',
      metadata: [
        { name: 'keywords', content: 'UNTP, UNCEFACT, UN/CEFACT, Trust Architect, Interoperability, Sustainability, Verifiable Credentials,  Decentralized Identifiers, Sustainable Development Goals, Critical Raw Materials, ESG, SDG, Environment Social Governance, Sustainability, Supply Chain, VC, DID' }, // Keywords for SEO
        { name: 'description', content: 'PYX Knowledge Base for technical documents and articles on UNTP and Trust Architecture' }, // Description for SEO
      ],
      announcementBar: {
        id: 'idr-announcement', // A unique ID for this announcement
        content:
          '📢 Check out how to Launch your own UNTP Reference Implementation - <a href="/docs/Development/launch-ri" target="_blank">launch-reference-implementation</a>.',
        backgroundColor: '#EFD765',
        textColor: '#000000',
        isCloseable: true,
      },
      
      navbar: {
        title: 'PYX Knowledge Base',
        logo: {
          alt: 'PYX Logo',
          src: 'img/pyx-logo.svg',
        },
        items: [
          {
            type: 'docsVersionDropdown',
            position: 'right',
          },
          {
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'right',
            label: 'Tech Docs',
          },
          {
            href: 'https://chat.pyx.io/',  // New external URL link
            label: 'Chat',        // Label for the new link
            position: 'right',             // Position it on the right
          },
          {
            href: 'https://forum.community.pyx.io/',  // New external URL link
            label: 'Forum',        // Label for the new link
            position: 'right',             // Position it on the right
          },
          {
            href: 'https://pulse.pyx.io/',  // New external URL link
            label: 'Blog',        // Label for the new link
            position: 'right',             // Position it on the right
          },
          {
            href: 'https://github.com/uncefact/spec-untp',
            label: 'GitHub',
            position: 'right',
          },
          {
            href: 'https://www.pyx.io/',
            label: 'Pyx Home',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Pyx Global',
            items: [
              {
                label: 'Pyx Team',
                href: 'https://www.pyx.io/about.html',
              },
              {
                label: 'Site Feedback',
                href: 'https://pulse.pyx.io/sitefeedback.html',
              },
            ],
          },
          {
            title: 'Solutions',
            items: [
              {
                label: 'Business',
                href: 'https://www.pyx.io/howwehelp.html#business-text',
              },
              {
                label: 'Industry Associations',
                href: 'https://www.pyx.io/howwehelp.html#associations-text',
              },
              {
                label: 'Regulators',
                href: 'https://www.pyx.io/howwehelp.html#regulator-text',
              },
              {
                label: 'Tech Docs',
                to: '/docs/Intro',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'Pyx Pulse Blog',
                href: 'https://pulse.pyx.io/',
              },
              {
                label: 'Pyx Forum',
                href: 'https://forum.community.pyx.io/',
              },
              {
                label: 'Pyx Zulip Chat',
                href: 'https://chat.pyx.io/',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} PYX Knowledge Base.`,
      },
            prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
      colorMode: {
        defaultMode: 'light',  // Set the default mode to light
        disableSwitch: true, // Allow the user to switch between dark and light modes
        respectPrefersColorScheme: false, // Don't respect the system preferences, always start in dark mode
      },
    }),

  // Add Google Fonts stylesheets here
  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap',
      type: 'text/css',
    },
  ],
};

export default config;
