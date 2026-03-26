import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        crate: {
          yellow: '#FBBF24',
          blue: '#3B82F6',
        },
        surface: {
          DEFAULT: '#0f0f0f',
          elevated: '#1a1a1a',
          hover: '#252525',
        }
      },
    },
  },
  plugins: [],
}
export default config
