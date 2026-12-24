/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{html,js,ts,jsx,tsx}'],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: { sans: ['var(--font-sans)'] },
      // Bundled fonts stop at 700
      fontWeight: { extrabold: '700' },
      // Running text was 14.9px and notes 12.75px; both were hard to read
      fontSize: {
        xs: ['13.5px', { lineHeight: '1.45' }],
        sm: ['16px', { lineHeight: '1.55' }],
      },
      colors: {
        ios: {
          blue: 'var(--accents-blue)',
          green: 'var(--accents-green)',
          orange: 'var(--accents-orange)',
          pink: 'var(--accents-pink)',
          purple: 'var(--accents-purple)',
          indigo: 'var(--accents-indigo)',
          red: 'var(--accents-red)',
          teal: 'var(--accents-teal)',
          label: 'var(--labels-primary)',
          label2: 'var(--labels-secondary)',
          label3: 'var(--labels-tertiary)',
          sep: 'var(--separators-non-opaque)',
          fill: 'var(--fills-tertiary)',
          fill4: 'var(--fills-quaternary)',
          grouped: 'var(--backgrounds-grouped-primary)',
          card: 'var(--backgrounds-card)',
        },
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        card: 'var(--r-card)',
        sheet: 'var(--r-sheet)',
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}
