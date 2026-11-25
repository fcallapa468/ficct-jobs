import { ref } from 'vue';

const theme = ref('light'); // 'light' o 'dark'
const audience = ref('adult'); // 'child', 'teen', 'adult'
const fontSize = ref('normal'); // 'small', 'normal', 'large', 'xlarge'

export function useTheme() {
    
    const initTheme = () => {
        // Cargar desde localStorage
        let savedTheme = localStorage.getItem('app_theme');
        
        // Si no hay tema guardado, autodetectar preferencia del sistema
        if (!savedTheme) {
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                savedTheme = 'dark';
            } else {
                savedTheme = 'light';
            }
        }
        
        const savedAudience = localStorage.getItem('app_audience');
        const savedFontSize = localStorage.getItem('app_fontsize');
        
        theme.value = savedTheme;
        if (savedAudience) setAudience(savedAudience);
        if (savedFontSize) fontSize.value = savedFontSize;

        applyTheme(theme.value);
        applyFontSize(fontSize.value);
    };

    const applyTheme = (currentTheme) => {
        if (currentTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    const applyFontSize = (size) => {
        const html = document.documentElement;
        html.style.fontSize = size + 'px';
    };

    const toggleTheme = () => {
        theme.value = theme.value === 'light' ? 'dark' : 'light';
        localStorage.setItem('app_theme', theme.value);
        applyTheme(theme.value);
    };

    const toggleAudience = () => {
        if (audience.value === 'adult') setAudience('child');
        else if (audience.value === 'child') setAudience('teen');
        else setAudience('adult');
    };

    const setAudience = (newAudience) => {
        audience.value = newAudience;
        localStorage.setItem('app_audience', audience.value);
        
        if (newAudience === 'adult') {
            document.documentElement.removeAttribute('data-theme');
        } else if (newAudience === 'teen') {
            document.documentElement.setAttribute('data-theme', 'teen');
        } else if (newAudience === 'child') {
            document.documentElement.setAttribute('data-theme', 'child');
        }
    };

    const setTheme = (newTheme) => {
        theme.value = newTheme;
    };

    const setFontSize = (newSize) => {
        fontSize.value = newSize;
        localStorage.setItem('app_fontsize', fontSize.value);
        applyFontSize(fontSize.value);
    };

    return {
        theme,
        audience,
        fontSize,
        initTheme,
        toggleTheme,
        toggleAudience,
        setAudience,
        setTheme,
        setFontSize
    };
}
