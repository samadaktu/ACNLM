/*
  DESIGN NOTE: This website must NOT have a generic, AI-generated looking layout.
  No default hero + three-feature-cards template. No purple/blue gradient blobs.
  No glassmorphism, no neon, no oversaturated colours, no emoji used as icons.
  Every screen must follow the library design language defined in this file:
  paper tones, ink typography, catalogue-card motifs and restrained colour.
  If a component looks like a default UI-kit component, redesign it.
*/

import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: 'var(--paper)',
          raised: 'var(--paper-raised)',
          sunk: 'var(--paper-sunk)',
          highlight: 'var(--paper-highlight)',
        },
        ink: {
          DEFAULT: 'var(--ink)',
          soft: 'var(--ink-soft)',
          faint: 'var(--ink-faint)',
        },
        rule: {
          DEFAULT: 'var(--rule)',
          subtle: 'var(--rule-subtle)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          faint: 'var(--accent-faint)',
        },
        moss: {
          DEFAULT: 'var(--status-moss)',
          bg: 'var(--status-moss-bg)',
          border: 'var(--status-moss-border)',
        },
        slateStatus: {
          DEFAULT: 'var(--status-slate)',
          bg: 'var(--status-slate-bg)',
          border: 'var(--status-slate-border)',
        },
        ochre: {
          DEFAULT: 'var(--status-ochre)',
          bg: 'var(--status-ochre-bg)',
          border: 'var(--status-ochre-border)',
        },
        brick: {
          DEFAULT: 'var(--status-brick)',
          bg: 'var(--status-brick-bg)',
          border: 'var(--status-brick-border)',
        },
        tealStatus: {
          DEFAULT: 'var(--status-teal)',
          bg: 'var(--status-teal-bg)',
          border: 'var(--status-teal-border)',
        },
        plum: {
          DEFAULT: 'var(--status-plum)',
          bg: 'var(--status-plum-bg)',
          border: 'var(--status-plum-border)',
        },
      },
      fontFamily: {
        serif: ['Fraunces', 'Newsreader', 'Georgia', 'serif'],
        sans: ['Instrument Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'IBM Plex Mono', 'monospace'],
      },
      borderRadius: {
        xs: '2px',
        sm: '4px',
        DEFAULT: '4px',
        md: '6px',
        lg: '8px',
      },
      boxShadow: {
        paper: 'var(--shadow-paper)',
        card: 'var(--shadow-card)',
        popover: 'var(--shadow-popover)',
        none: 'none',
      },
      gridTemplateColumns: {
        'catalog-cards': 'repeat(auto-fill, minmax(290px, 1fr))',
        'shelf-row': 'repeat(auto-fill, minmax(36px, 1fr))',
      },
    },
  },
  plugins: [],
};

export default config;
