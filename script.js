// Dark Mode Toggle Functionality
(function() {
    'use strict';

    // DOM Elements
    const darkModeToggle = document.getElementById('darkModeToggle');
    const html = document.documentElement;
    
    // Constants
    const THEME_KEY = 'theme';
    const LIGHT_THEME = 'light';
    const DARK_THEME = 'dark';

    /**
     * Get the saved theme from localStorage or detect system preference
     * @returns {string} The theme to apply ('light' or 'dark')
     */
    function getSavedTheme() {
        const savedTheme = localStorage.getItem(THEME_KEY);
        
        if (savedTheme) {
            return savedTheme;
        }
        
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return DARK_THEME;
        }
        
        return LIGHT_THEME;
    }

    /**
     * Apply the theme to the document
     * @param {string} theme - The theme to apply ('light' or 'dark')
     */
    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);
        
        // Update ARIA label for accessibility
        const isDark = theme === DARK_THEME;
        darkModeToggle.setAttribute('aria-label', 
            isDark ? 'Switch to light mode' : 'Switch to dark mode'
        );
    }

    /**
     * Toggle between light and dark themes
     */
    function toggleTheme() {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
        applyTheme(newTheme);
    }

    /**
     * Initialize the theme on page load
     */
    function initTheme() {
        const theme = getSavedTheme();
        applyTheme(theme);
    }

    /**
     * Listen for system theme changes
     */
    function watchSystemTheme() {
        if (window.matchMedia) {
            const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
            
            // Modern browsers
            if (darkModeQuery.addEventListener) {
                darkModeQuery.addEventListener('change', (e) => {
                    // Only auto-switch if user hasn't manually set a preference
                    if (!localStorage.getItem(THEME_KEY)) {
                        applyTheme(e.matches ? DARK_THEME : LIGHT_THEME);
                    }
                });
            } 
            // Older browsers
            else if (darkModeQuery.addListener) {
                darkModeQuery.addListener((e) => {
                    if (!localStorage.getItem(THEME_KEY)) {
                        applyTheme(e.matches ? DARK_THEME : LIGHT_THEME);
                    }
                });
            }
        }
    }

    /**
     * Add keyboard support for the toggle button
     */
    function addKeyboardSupport() {
        darkModeToggle.addEventListener('keydown', (e) => {
            // Toggle on Enter or Space
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleTheme();
            }
        });
    }

    /**
     * Initialize all functionality
     */
    function init() {
        // Apply saved or system theme immediately
        initTheme();
        
        // Add event listeners
        darkModeToggle.addEventListener('click', toggleTheme);
        addKeyboardSupport();
        
        // Watch for system theme changes
        watchSystemTheme();
        
        // Add smooth transition after initial load
        setTimeout(() => {
            document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
        }, 100);
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose toggle function globally for potential external use
    window.toggleDarkMode = toggleTheme;

})();
