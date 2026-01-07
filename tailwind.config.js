/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // New Natural Green Palette
                background: '#0d1117',
                foreground: '#e6edf3',
                card: 'rgba(22, 27, 34, 0.85)',
                primary: {
                    DEFAULT: '#77A975',
                    light: '#8fbd8d',
                    dark: '#5f8a5d',
                    foreground: '#ffffff',
                },
                secondary: {
                    DEFAULT: '#161b22',
                    light: '#21262d',
                },
                accent: {
                    DEFAULT: '#75A9A7',
                    light: '#8fc0be',
                },
                muted: {
                    DEFAULT: '#8b949e',
                    foreground: '#c9d1d9',
                },
                border: 'rgba(119, 169, 117, 0.25)',
                success: '#77A975',
                warning: '#d29922',
                error: '#f85149',
                info: '#75A9A7',
            },
            borderRadius: {
                lg: '12px',
                md: '8px',
            },
            fontFamily: {
                sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.4s ease forwards',
                'slide-in': 'slideIn 0.3s ease forwards',
                'pulse-glow': 'pulse-glow 2.5s ease-in-out infinite',
            },
            boxShadow: {
                'glow': '0 4px 20px rgba(119, 169, 117, 0.35)',
                'glow-lg': '0 8px 30px rgba(119, 169, 117, 0.5)',
            },
        },
    },
    plugins: [],
}
