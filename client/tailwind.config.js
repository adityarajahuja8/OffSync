/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    safelist: [
        'badge-pending',
        'badge-approved',
        'badge-rejected',
        'badge-role-admin',
        'badge-role-manager',
        'badge-role-employee',
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                zenith: {
                    50: '#eef7ff',
                    100: '#d9edff',
                    200: '#bce0ff',
                    300: '#8ecdff',
                    400: '#59b0ff',
                    500: '#3390ff',
                    600: '#1b6ff5',
                    700: '#145ae1',
                    800: '#1749b6',
                    900: '#19408f',
                    950: '#142857',
                },
                navy: {
                    750: '#0f1729',
                    800: '#0c1220',
                    850: '#0a0f1a',
                    900: '#080d15',
                    950: '#050810',
                },
                surface: {
                    DEFAULT: '#111827',
                    light: '#1f2937',
                    lighter: '#374151',
                    border: '#1e293b',
                },
                accent: {
                    teal: '#14b8a6',
                    cyan: '#06b6d4',
                    amber: '#f59e0b',
                    rose: '#f43f5e',
                    emerald: '#10b981',
                    violet: '#8b5cf6',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            },
            boxShadow: {
                glow: '0 0 20px rgba(51, 144, 255, 0.15)',
                'glow-teal': '0 0 20px rgba(20, 184, 166, 0.15)',
                'card': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)',
                'card-hover': '0 10px 25px -3px rgba(0, 0, 0, 0.4), 0 4px 10px -4px rgba(0, 0, 0, 0.3)',
                'card-light': '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
                'card-light-hover': '0 4px 12px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-up': 'slideUp 0.5s ease-out',
                'slide-in-right': 'slideInRight 0.3s ease-out',
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'shimmer': 'shimmer 2s infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(20px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideInRight: {
                    '0%': { opacity: '0', transform: 'translateX(20px)' },
                    '100%': { opacity: '1', transform: 'translateX(0)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
            },
        },
    },
    plugins: [],
};
