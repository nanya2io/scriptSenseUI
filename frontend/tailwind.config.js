/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class', // Enables toggle-based dark mode
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
            },
            colors: {
                skin: {
                    page: 'var(--bg-page)',
                    card: 'var(--bg-card)',
                    border: 'var(--border-light)',
                    text: 'var(--text-main)',
                    muted: 'var(--text-muted)',
                    accent: 'var(--accent-color)',
                    glow: 'var(--accent-glow)',
                    pill: 'var(--pill-bg)',
                    'pill-active': 'var(--pill-active)',
                    'accent-dark': 'var(--accent-dark)',
                },
                // Retaining primary accents for actions
                primary: {
                    50: '#fff0ed',
                    100: '#ffdcd4',
                    200: '#ffbfae',
                    300: '#ff9a80',
                    400: '#ff7754',
                    500: '#ff5a36',
                    600: '#e64620',
                    700: '#bf3514',
                    800: '#992d15',
                    900: '#7e2916',
                },
            },
            borderRadius: {
                '4xl': '2rem',
                '5xl': '2.5rem',
                '6xl': '3.5rem',
                'mac': '1rem', // Refined Mac window radius
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'glass-light': 'linear-gradient(135deg, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.3))',
                'glass-dark': 'linear-gradient(135deg, rgba(40, 40, 42, 0.7), rgba(40, 40, 42, 0.3))',
            },
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}
