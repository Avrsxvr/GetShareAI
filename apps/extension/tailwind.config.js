/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'brand-blue': '#002366',
                'brand-white': '#FFFFFF',
                'brand-slate': '#F8FAFC'
            },
            animation: {
                'shimmer': 'shimmer 2s linear infinite'
            },
            keyframes: {
                shimmer: {
                    'from': { backgroundPosition: '200% 0' },
                    'to': { backgroundPosition: '-200% 0' }
                }
            }
        },
    },
    plugins: [],
}
