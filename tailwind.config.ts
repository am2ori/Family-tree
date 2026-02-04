import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        // System fonts with good Arabic support
        sans: [
          // Arabic-friendly system fonts
          '-apple-system',
          'BlinkMacSystemFont',
          // Windows Arabic fonts
          '"Segoe UI"',
          'Tahoma',
          '"Microsoft Sans Serif"',
          // Android Arabic fonts
          '"Roboto"',
          // Linux Arabic fonts
          'Ubuntu',
          // Fallbacks
          'Cantarell',
          '"Noto Sans"',
          '"Helvetica Neue"',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
}

export default config