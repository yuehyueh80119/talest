// Tailwind v4 reads this file only because src/index.css loads it with @config.
// Brand rules: see Claude.md.

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Surfaces
        'bg-primary': '#0B1320', // Deep Midnight Navy - main background
        'bg-secondary': '#131E32', // Card & section surface

        // Fire: primary CTA, highlights (gradient #F97316 → #EA580C)
        'accent-fire': {
          DEFAULT: '#F97316',
          deep: '#EA580C',
        },

        // Ice: secondary accents, stats, borders (gradient #38BDF8 → #0284C7)
        'accent-ice': {
          DEFAULT: '#38BDF8',
          deep: '#0284C7',
        },

        // Text
        'text-main': '#F8FAFC',
        'text-muted': '#94A3B8',

        // Card-frame metals and rules-box paper (dark-fantasy TCG look)
        frame: {
          DEFAULT: '#B9BDC7', // brushed silver
          light: '#E4E6EB',
          dark: '#4B505C', // pewter
        },
        gilt: '#C9A86A', // thin gold trim
        parchment: {
          DEFAULT: '#ECE7DC',
          ink: '#22212A',
        },
      },
      fontFamily: {
        // Cinzel for headings and card names (fantasy-archive feel). Latin-only fonts: the
        // site is in English, and the Chinese Noto fonts made the font stylesheet ~175 KB.
        serif: ['Cinzel', 'serif'],
        // Oxanium for numbers and stats
        display: ['Oxanium', 'Noto Sans', 'sans-serif'],
        sans: ['Noto Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
}
