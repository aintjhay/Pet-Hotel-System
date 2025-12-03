// Theme Toggle Functionality
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle?.querySelector('i');
    
    if (!themeToggle || !themeIcon) return;
    
    function setTheme(theme) {
        document.body.className = theme;
        localStorage.setItem('theme', theme);
        updateThemeIcon(theme);
    }
    
    function updateThemeIcon(theme) {
        if (theme === 'dark-mode') {
            themeIcon.className = 'fas fa-moon';
            themeIcon.title = 'Switch to Light Mode';
        } else {
            themeIcon.className = 'fas fa-sun';
            themeIcon.title = 'Switch to Dark Mode';
        }
    }
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-mode') ? 'dark-mode' : 'light-mode';
        const newTheme = currentTheme === 'dark-mode' ? 'light-mode' : 'dark-mode';
        setTheme(newTheme);
        
        // Dispatch custom event for calendar theme updates
        window.dispatchEvent(new CustomEvent('themeChanged', { detail: newTheme }));
    });
    
    // Initialize theme from localStorage or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark-mode';
    setTheme(savedTheme);
});