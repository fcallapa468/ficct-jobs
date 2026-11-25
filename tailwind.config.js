import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{js,jsx,ts,tsx,vue}',
    ],
    darkMode: 'class',

    theme: {
        extend: {
            fontFamily: {
                sans: ['Montserrat', ...defaultTheme.fontFamily.sans],
                cursive: ['Pacifico', 'cursive'],
            },
            colors: {
                // Paleta primaria dinámica (cambia según el tema Adultos / Jóvenes / Niños)
                blue: {
                    50: 'var(--color-blue-50)',
                    100: 'var(--color-blue-100)',
                    200: 'var(--color-blue-200)',
                    300: 'var(--color-blue-300)',
                    400: 'var(--color-blue-400)',
                    500: 'var(--color-blue-500)',
                    600: 'var(--color-blue-600)',
                    700: 'var(--color-blue-700)',
                    800: 'var(--color-blue-800)',
                    900: 'var(--color-blue-900)',
                    950: 'var(--color-blue-950)',
                },
                brand: {
                    DEFAULT: 'var(--color-blue-600)',
                    hover: 'var(--color-blue-700)',
                    light: 'var(--color-blue-100)',
                    accent: 'var(--color-theme-accent)',
                },
                'theme-bg': 'var(--color-theme-bg)',
                'theme-text': 'var(--color-theme-text)',
                'theme-card': 'var(--color-theme-card)',
                'theme-border': 'var(--color-theme-border)',
                'theme-accent': 'var(--color-theme-accent)',
                // Compatibilidad hacia atrás
                'esquina-green': 'var(--color-blue-600)',
                'esquina-brand': 'var(--color-blue-600)',
                'esquina-brand-hover': 'var(--color-blue-700)',
                'esquina-accent': 'var(--color-theme-accent)',
                'esquina-light': 'var(--color-blue-50)',
                'esquina-yellow': 'var(--color-theme-accent)',
                'esquina-wood': 'var(--color-blue-800)',
            }
        },
    },

    plugins: [forms],
};
