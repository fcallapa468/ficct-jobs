import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Bolsa de Trabajos';

const el = document.getElementById('app');
const initialPage = el?.dataset?.page ? JSON.parse(el.dataset.page) : undefined;

createInertiaApp({
    title: (title) => title ? (title.includes(appName) ? title : `${title} - ${appName}`) : appName,
    page: initialPage,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(<App {...props} />);
    },
    progress: {
        color: '#2563eb',
    },
});
