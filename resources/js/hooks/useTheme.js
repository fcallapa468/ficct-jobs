import { useState, useEffect } from 'react';

export function useTheme() {
    const [theme, setTheme] = useState('light');
    const [audience, setAudienceState] = useState('adult');
    const [fontSize, setFontSizeState] = useState(16);
    const [highContrast, setHighContrastState] = useState(false);

    useEffect(() => {
        const savedTheme = localStorage.getItem('app_theme') || 'light';
        const savedAudience = localStorage.getItem('app_audience') || 'adult';
        const savedFontSize = parseInt(localStorage.getItem('app_fontSize')) || 16;
        const savedHighContrast = localStorage.getItem('app_highContrast') === 'true';

        setTheme(savedTheme);
        setAudienceState(savedAudience);
        setFontSizeState(savedFontSize);
        setHighContrastState(savedHighContrast);

        applyTheme(savedTheme, savedAudience, savedFontSize, savedHighContrast);
    }, []);

    const applyTheme = (t, a, fs, hc) => {
        const root = document.documentElement;

        // Dark / Light
        if (t === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }

        // Audience: adult, teen, child
        root.setAttribute('data-theme', a || 'adult');

        // Font scaling
        root.style.fontSize = `${fs}px`;

        // High contrast
        if (hc) {
            root.classList.add('high-contrast');
        } else {
            root.classList.remove('high-contrast');
        }
    };

    const toggleTheme = () => {
        const nextTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(nextTheme);
        localStorage.setItem('app_theme', nextTheme);
        applyTheme(nextTheme, audience, fontSize, highContrast);
    };

    const setAudience = (newAudience) => {
        setAudienceState(newAudience);
        localStorage.setItem('app_audience', newAudience);
        applyTheme(theme, newAudience, fontSize, highContrast);
    };

    const setFontSize = (newSize) => {
        const clamped = Math.min(24, Math.max(12, newSize));
        setFontSizeState(clamped);
        localStorage.setItem('app_fontSize', clamped);
        applyTheme(theme, audience, clamped, highContrast);
    };

    const toggleHighContrast = () => {
        const next = !highContrast;
        setHighContrastState(next);
        localStorage.setItem('app_highContrast', next);
        applyTheme(theme, audience, fontSize, next);
    };

    return {
        theme,
        audience,
        fontSize,
        highContrast,
        toggleTheme,
        setAudience,
        setFontSize,
        toggleHighContrast,
    };
}
